import { useEffect, useRef, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import type { TopBarOutletContext } from "@/layouts/TopBarLayout";
import { track } from "@/lib/analytics";
import { ApiError } from "@/lib/api";
import { clearAccessToken, getAuthProvider } from "@/lib/auth";
import { withdraw } from "@/lib/authApi";
import { logoutSession } from "@/lib/logoutSession";
import { clearNotificationDestination } from "@/lib/notificationNavigation";
import {
  getAppleWithdrawalCode,
  isNativeApp,
  SocialLoginCancelledError,
} from "@/lib/socialLogin";
import ErrorModal from "@/components/common/ErrorModal";
import { getErrorMessage, type ErrorMessageInfo } from "@/lib/errorMessages";
import {
  updateNotificationSettings,
  type NotificationSettings,
} from "@/lib/mypageApi";
import {
  mypageQueryKeys,
  useNotificationSettingsQuery,
} from "@/lib/mypageQueries";
import chevronRightIcon from "@/assets/icon-24px/chevron-right-thin.svg";

import PrivacyPolicyModal from "@/pages/legal/PrivacyPolicyModal";

import SettingToggle from "./components/SettingToggle";
import IosPushPermissionCard from "./components/IosPushPermissionCard";
import ConfirmModal from "./components/ConfirmModal";
import { APP_VERSION, CUSTOMER_INQUIRY_URL } from "./myData";

type NotificationKey = keyof NotificationSettings;

const NOTIFICATION_ROWS: { key: NotificationKey; label: string }[] = [
  { key: "newsUpdate", label: "뉴스·브리핑 알림" },
  { key: "dailyQuiz", label: "일일 퀴즈 알림" },
  { key: "investResult", label: "투자 결과 알림" },
  { key: "rankingChange", label: "랭킹 변동 알림" },
];

interface SectionProps {
  title: string;
  children: React.ReactNode;
}

function Section({ title, children }: SectionProps) {
  return (
    <section className="flex flex-col gap-2">
      <p className="text-body-16-bd-tighter text-neutral-900">{title}</p>
      <div className="flex flex-col rounded-[16px] border border-neutral-100 bg-white px-4">
        {children}
      </div>
    </section>
  );
}

interface LinkRowProps {
  label: string;
  danger?: boolean;
  onClick?: () => void;
}

function LinkRow({ label, danger = false, onClick }: LinkRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-[56px] w-full items-center justify-between border-b border-neutral-50 last:border-b-0"
    >
      <span
        className={`text-body-14-md ${danger ? "text-positive" : "text-neutral-900"}`}
      >
        {label}
      </span>
      <img
        src={chevronRightIcon}
        alt=""
        aria-hidden="true"
        className="h-6 w-6"
        draggable={false}
      />
    </button>
  );
}

// Figma 설정: 알림 토글 / 계정(로그아웃·회원 탈퇴 모달) / 고객지원 / 약관 / 앱 정보
function MySettingsPage() {
  const navigate = useNavigate();
  const { setTopBar, resetTopBar } = useOutletContext<TopBarOutletContext>();

  const queryClient = useQueryClient();
  const { data: notifications } = useNotificationSettingsQuery();
  const { mutate: saveNotifications } = useMutation({
    mutationFn: updateNotificationSettings,
    // 실패 시 서버 상태로 되돌리기 위해 재조회
    onError: () => {
      void queryClient.invalidateQueries({
        queryKey: mypageQueryKeys.notifications(),
      });
    },
  });
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [logoutPending, setLogoutPending] = useState(false);
  const logoutInFlight = useRef(false);
  // 회원 탈퇴는 2단계 확인 (Figma): 재가입 제한 안내 → 최종 확인 (#333)
  const [withdrawStep, setWithdrawStep] = useState<"notice" | "confirm" | null>(
    null,
  );
  const closeWithdrawModal = () => setWithdrawStep(null);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [withdrawError, setWithdrawError] = useState<ErrorMessageInfo | null>(
    null,
  );

  // 서버 해제는 짧게 시도하되 실패해도 기기 로그인 정보·조회 캐시는 정리한다.
  // 구글폼은 새 창으로 연다. 앱(iOS)에서는 Capacitor가 사파리로 넘긴다
  const openCustomerInquiry = () => {
    track("customer_inquiry_click");
    window.open(CUSTOMER_INQUIRY_URL, "_blank", "noopener,noreferrer");
  };

  const handleLogout = async () => {
    if (logoutInFlight.current) return;
    logoutInFlight.current = true;
    setLogoutPending(true);
    try {
      const result = await logoutSession();
      if (result.loggedOut) {
        track("logout");
        void queryClient.cancelQueries();
        queryClient.clear();
        navigate("/login", { replace: true });
      }
    } finally {
      logoutInFlight.current = false;
      setLogoutPending(false);
      setLogoutModalOpen(false);
    }
  };

  // 회원 탈퇴: 서버 소프트 딜리트가 성공했을 때만 로컬 토큰을 지운다.
  // (로그아웃과 달리 실패 시 계정이 남으므로 성공처럼 처리하면 안 됨)
  // 애플 계정은 애플 연결 해제를 위해 탈퇴 직전 애플 로그인을 한 번 더 받는다(앱에서만 가능).
  const handleWithdraw = async () => {
    try {
      let authorizationCode: string | undefined;
      if (getAuthProvider() === "apple" && isNativeApp()) {
        try {
          authorizationCode = await getAppleWithdrawalCode();
        } catch (error) {
          // 애플 로그인 창을 닫으면 탈퇴를 진행하지 않는다
          if (error instanceof SocialLoginCancelledError) {
            closeWithdrawModal();
            return;
          }
          throw error;
        }
      }
      await withdraw({ authorizationCode });
    } catch (error) {
      closeWithdrawModal();
      setWithdrawError(
        getErrorMessage(error instanceof ApiError ? error.code : "", {
          title: "회원 탈퇴에 실패했어요.",
          description: "잠시 후 다시 시도해주세요.",
          primaryLabel: "확인",
          // 실패 시 즉시 재시도가 아니라 안내만 하고 닫는다(재탈퇴는 사용자가 다시 진행).
          secondaryLabel: undefined,
        }),
      );
      return;
    }
    clearNotificationDestination();
    track("account_delete");
    clearAccessToken();
    navigate("/login", { replace: true });
  };

  useEffect(() => {
    setTopBar({ title: "설정", showBack: true });
    return resetTopBar;
  }, [setTopBar, resetTopBar]);

  const toggleNotification = (key: NotificationKey) => {
    if (!notifications) return;
    const next: NotificationSettings = {
      ...notifications,
      [key]: !notifications[key],
    };
    track("notification_setting_change", { setting: key, enabled: next[key] });
    // 낙관적으로 즉시 반영 후 서버 저장
    queryClient.setQueryData(mypageQueryKeys.notifications(), next);
    saveNotifications(next);
  };

  return (
    <div className="bg-neutral-0 flex flex-col gap-6 px-5 pt-2 pb-12">
      <Section title="알림 설정">
        <IosPushPermissionCard />
        {NOTIFICATION_ROWS.map(({ key, label }) => (
          <div
            key={key}
            className="flex h-[56px] items-center justify-between border-b border-neutral-50 last:border-b-0"
          >
            <span className="text-body-14-md text-neutral-900">{label}</span>
            <SettingToggle
              checked={notifications?.[key] ?? false}
              onToggle={() => toggleNotification(key)}
              label={label}
            />
          </div>
        ))}
      </Section>

      <Section title="계정 설정">
        <LinkRow label="로그아웃" onClick={() => setLogoutModalOpen(true)} />
        <LinkRow
          label="회원 탈퇴"
          danger
          onClick={() => setWithdrawStep("notice")}
        />
      </Section>

      <Section title="고객지원">
        <LinkRow label="고객 문의" onClick={openCustomerInquiry} />
      </Section>

      <Section title="약관 및 정책">
        <LinkRow label="이용약관" />
        <LinkRow
          label="개인 정보 처리 방침"
          onClick={() => setPrivacyModalOpen(true)}
        />
      </Section>

      <Section title="앱 정보">
        <div className="flex h-[56px] items-center justify-between">
          <span className="text-body-14-md text-neutral-900">버전정보</span>
          <span className="text-body-14-md text-neutral-400">
            {APP_VERSION}
          </span>
        </div>
      </Section>

      <ConfirmModal
        isOpen={logoutModalOpen}
        title="로그아웃 하시겠어요?"
        confirmLabel="확인"
        isLoading={logoutPending}
        onCancel={() => {
          if (!logoutInFlight.current) setLogoutModalOpen(false);
        }}
        onConfirm={handleLogout}
      />
      <ConfirmModal
        isOpen={withdrawStep === "notice"}
        title="잠깐, 확인해 주세요."
        description={
          "탈퇴 후 30일 동안은 재가입이 불가능하며,\n해당 기간에는 계정을 다시 만들 수 없습니다."
        }
        confirmLabel="확인"
        danger
        onCancel={closeWithdrawModal}
        onConfirm={() => setWithdrawStep("confirm")}
      />
      <ConfirmModal
        isOpen={withdrawStep === "confirm"}
        title="정말 탈퇴하시겠어요?"
        description={"탈퇴 시 계정은 영구 삭제되며\n복구할 수 없습니다."}
        confirmLabel="탈퇴하기"
        danger
        onCancel={closeWithdrawModal}
        onConfirm={handleWithdraw}
      />
      <PrivacyPolicyModal
        isOpen={privacyModalOpen}
        onClose={() => setPrivacyModalOpen(false)}
      />
      {withdrawError && (
        <ErrorModal
          isOpen
          info={withdrawError}
          onPrimaryAction={() => setWithdrawError(null)}
          onClose={() => setWithdrawError(null)}
        />
      )}
    </div>
  );
}

export default MySettingsPage;
