import { useRef, useState, useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getAccountId, getAuthSessionRevision } from "@/lib/auth";
import { track } from "@/lib/analytics";
import {
  updateNotificationSettings,
  type NotificationSettings,
} from "@/lib/mypageApi";
import {
  mypageQueryKeys,
  useNotificationSettingsQuery,
} from "@/lib/mypageQueries";
import {
  checkIosNotificationPermission,
  getIosNotificationPermission,
  subscribeIosNotificationPermission,
  isIosPushSupported,
  requestIosPushPermission,
} from "@/lib/push/iosPush";
import NotificationPermissionPrompt from "@/components/notifications/NotificationPermissionPrompt";
import Modal from "@/components/common/Modal";
import IosPushPermissionCard from "./IosPushPermissionCard";
import SettingToggle from "./SettingToggle";

type Key = keyof NotificationSettings;
const ROWS: { key: Key; label: string }[] = [
  { key: "newsUpdate", label: "뉴스·브리핑 알림" },
  { key: "dailyQuiz", label: "일일 퀴즈 알림" },
  { key: "investResult", label: "투자 결과 알림" },
  { key: "rankingChange", label: "랭킹 변동 알림" },
];

export default function NotificationPreferences() {
  const client = useQueryClient();
  const query = useNotificationSettingsQuery();
  const settings = query.data;
  const permission = useSyncExternalStore(
    subscribeIosNotificationPermission,
    getIosNotificationPermission,
  );
  const [promptKey, setPromptKey] = useState<Key | null>(null);
  const [denied, setDenied] = useState(false);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const [error, setError] = useState("");
  const session = `${getAccountId()}:${getAuthSessionRevision()}`;
  const isCurrent = () =>
    session === `${getAccountId()}:${getAuthSessionRevision()}`;
  const persist = async (key: Key, enabled: boolean) => {
    if (!settings || !isCurrent()) throw new Error("Session changed");
    await client.cancelQueries({ queryKey: mypageQueryKeys.notifications() });
    if (!isCurrent()) throw new Error("Session changed");
    const latest =
      client.getQueryData<NotificationSettings>(
        mypageQueryKeys.notifications(),
      ) ?? settings;
    const saved = await updateNotificationSettings({
      ...latest,
      [key]: enabled,
    });
    if (!isCurrent()) throw new Error("Session changed");
    client.setQueryData(mypageQueryKeys.notifications(), saved);
    track("notification_setting_change", { setting: key, enabled });
  };
  const toggle = async (key: Key) => {
    if (!settings || inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    try {
      const current = isIosPushSupported()
        ? await checkIosNotificationPermission()
        : "granted";
      if (!isCurrent()) return;
      if (current === "denied") {
        setDenied(true);
        return;
      }
      if (current === "prompt") {
        setPromptKey(key);
        return;
      }
      if (current !== "granted") throw new Error("Permission check failed");
      await persist(key, !settings[key]);
    } catch {
      if (isCurrent())
        setError("알림 설정을 변경하지 못했어요. 다시 시도해주세요.");
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };
  return (
    <>
      <IosPushPermissionCard />
      {query.isError && (
        <div role="alert" className="text-body-14-md py-3 text-neutral-600">
          알림 설정을 불러오지 못했어요.
          <button
            type="button"
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
            className="text-primary ml-2 min-h-11"
          >
            다시 시도
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="text-body-14-md text-positive py-3">
          {error}
        </p>
      )}
      {ROWS.map(({ key, label }) => (
        <div
          key={key}
          className="flex min-h-14 items-center justify-between gap-3 border-b border-neutral-50 last:border-b-0"
        >
          <span className="text-body-14-md min-w-0 flex-1 break-keep text-neutral-900">
            {label}
          </span>
          <SettingToggle
            label={label}
            checked={
              Boolean(settings?.[key]) &&
              (!isIosPushSupported() || permission === "granted")
            }
            disabled={!settings || query.isFetching || busy}
            onToggle={() => void toggle(key)}
          />
        </div>
      ))}
      {promptKey && (
        <NotificationPermissionPrompt
          onClose={() => setPromptKey(null)}
          onAllow={async () => {
            const current = await requestIosPushPermission();
            if (!isCurrent()) throw new Error("Session changed");
            if (current === "denied") {
              setDenied(true);
              return;
            }
            if (current !== "granted")
              throw new Error("Permission request failed");
            await persist(promptKey, true);
          }}
        />
      )}
      <Modal
        isOpen={denied}
        onClose={() => setDenied(false)}
        ariaLabel="알림이 꺼져 있어요"
      >
        <h2 className="text-heading-20-bd text-neutral-900">
          알림이 꺼져 있어요.
        </h2>
        <p className="text-body-14-md mt-3 break-keep text-neutral-600">
          기기 설정에서 허용해 주세요.
          <br />
          iPhone 설정 → 알림 → 머핀
        </p>
        <button
          type="button"
          onClick={() => setDenied(false)}
          className="text-body-16-bd-tighter bg-primary mt-6 min-h-12 w-full rounded-xl text-white"
        >
          확인
        </button>
      </Modal>
    </>
  );
}
