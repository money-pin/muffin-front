import { useRef, useState } from "react";
import Modal from "@/components/common/Modal";
import { requestIosPushPermission } from "@/lib/push/iosPush";

interface Props {
  onClose: () => void;
  onAllow?: () => Promise<void>;
}

// 공통 안내 모달과 퀴즈 유도 모달의 타이포·간격·버튼 규격을 따른다.
export default function NotificationPermissionPrompt({
  onClose,
  onAllow = async () => {
    const permission = await requestIosPushPermission();
    if (
      permission === "error" ||
      permission === "prompt" ||
      permission === "checking"
    )
      throw new Error("알림 권한을 확인하지 못했어요. 다시 시도해주세요.");
  },
}: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inFlight = useRef(false);
  const allow = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    try {
      await onAllow();
      onClose();
    } catch {
      setError(
        "알림 설정을 저장하지 못했어요. 다시 시도하거나 나중에 설정해주세요.",
      );
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };
  return (
    <Modal
      isOpen
      onClose={() => {
        if (!inFlight.current) onClose();
      }}
      ariaLabel="머핀 소식을 알림으로 받아보세요"
      className="max-h-[calc(100dvh-2rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] max-w-[332px] overflow-y-auto overscroll-contain rounded-2xl px-5 pt-6 pb-5"
      contentClassName="flex flex-col gap-6 text-center"
    >
      <div className="flex flex-col gap-2 break-keep">
        <h2 className="text-heading-20-bd text-neutral-900">
          머핀 소식을 알림으로 받아보세요
        </h2>
        <p className="text-body-16-md-tighter leading-[1.6] text-neutral-400">
          새 뉴스와 퀴즈, 투자 결과를 알려드려요.
          <span className="mt-2 block">
            알림은 나중에 설정에서 변경할 수 있어요.
          </span>
        </p>
        {error && (
          <p role="alert" className="text-body-14-md text-positive">
            {error}
          </p>
        )}
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,7em),1fr))] gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={onClose}
          className="text-body-16-bd-tighter min-h-[50px] min-w-0 rounded-lg bg-neutral-50 px-3 py-3 leading-[1.6] [overflow-wrap:anywhere] break-keep text-neutral-400 disabled:opacity-60"
        >
          나중에
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => void allow()}
          className="text-body-16-bd-tighter bg-primary text-neutral-0 min-h-[50px] min-w-0 rounded-lg px-3 py-3 leading-[1.6] [overflow-wrap:anywhere] break-keep disabled:opacity-60"
        >
          {busy ? "처리 중…" : "알림 켜기"}
        </button>
      </div>
    </Modal>
  );
}
