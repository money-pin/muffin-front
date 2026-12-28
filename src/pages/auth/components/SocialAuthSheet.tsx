import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import BottomSheet from "@/components/common/BottomSheet";
import GoogleLoginButton from "@/components/common/GoogleLoginButton";
import SocialLoginButton from "@/components/common/SocialLoginButton";
import { resolvePostLoginDestination } from "@/lib/notificationNavigation";
import { track, trackAuth } from "@/lib/analytics";
import type { AuthProvider } from "@/lib/auth";
import { resolveEntryRoute } from "@/lib/mypageApi";
import {
  isNativeApp,
  loginWithAppleNative,
  loginWithGoogleNative,
  loginWithKakaoNative,
  getLoginErrorMessage,
  SocialLoginCancelledError,
} from "@/lib/socialLogin";

type SocialAuthMode = "signup" | "login";

interface SocialAuthSheetProps {
  isOpen: boolean;
  onClose: () => void;
  mode: SocialAuthMode;
  // 시트를 열 때 바로 보여줄 안내 (구글 로그인 실패 후 돌아온 경우)
  initialNotice?: string;
}

const COPY: Record<
  SocialAuthMode,
  { title: [string, string]; action: string; ariaLabel: string }
> = {
  signup: {
    title: ["회원가입을 완료하고", "나만의 머핀을 구워보세요!"],
    action: "계속하기",
    ariaLabel: "회원가입",
  },
  login: {
    title: ["매일 가볍게 즐기는", "주린이를 위한 경제 학습"],
    action: "로그인",
    ariaLabel: "로그인",
  },
};

type Notice = { tone: "info" | "error"; message: string } | null;

// 소셜 로그인 시트 (Figma 런칭 전 수정: 회원가입·로그인)
// 가입·로그인 모두 같은 API를 쓰고, 이후 분기는 resolveEntryRoute가 맡는다.
// - 처음 가입: 온보딩 미완료 → /onboarding (닉네임부터)
// - 기존 회원: /home
// - iOS 앱: 카카오·애플·구글 모두 앱 SDK로 로그인 (#266)
// - 웹: 구글만 로그인 페이지로 이동했다가 GoogleCallbackPage에서 마무리 (#291).
//   카카오·애플은 백엔드가 앱에서 발급된 토큰만 받아 앱에서만 지원한다.
export default function SocialAuthSheet({
  isOpen,
  onClose,
  mode,
  initialNotice,
}: SocialAuthSheetProps) {
  const [notice, setNotice] = useState<Notice>(
    initialNotice ? { tone: "error", message: initialNotice } : null,
  );
  const copy = COPY[mode];

  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isNative = isNativeApp();

  const runNativeLogin = async (
    provider: AuthProvider,
    login: () => Promise<void>,
  ) => {
    if (isSubmitting) return;
    setNotice(null);
    setIsSubmitting(true);
    try {
      await login();
      const entryRoute = await resolveEntryRoute();
      trackAuth(provider, entryRoute);
      navigate(resolvePostLoginDestination(entryRoute), { replace: true });
    } catch (error) {
      if (!(error instanceof SocialLoginCancelledError)) {
        setNotice({
          tone: "error",
          message: getLoginErrorMessage(
            error,
            "로그인에 실패했어요. 네트워크 상태를 확인하고 다시 시도해주세요.",
          ),
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // 어떤 로그인 버튼을 누르는지 (웹에서 앱 전용 버튼을 누른 수 포함, #337)
  const trackClick = (method: AuthProvider) =>
    track("auth_provider_click", {
      mode,
      method,
      available: isNative || method === "google",
    });

  const showAppOnly = (providerName: string) => {
    setNotice({
      tone: "info",
      message: `${providerName} 로그인은 머핀 앱에서 이용할 수 있어요.`,
    });
  };

  const handleClose = () => {
    setNotice(null);
    onClose();
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={handleClose}
      ariaLabel={copy.ariaLabel}
      showHandle={false}
    >
      <div className="mx-auto flex w-full max-w-[390px] flex-col items-center gap-4 overflow-y-auto px-[21px] pb-[max(60px,env(safe-area-inset-bottom))]">
        <h2 className="text-heading-20-bd text-center text-neutral-900">
          {copy.title[0]}
          <br />
          {copy.title[1]}
        </h2>

        <div className="flex w-full flex-col gap-2">
          <SocialLoginButton
            provider="kakao"
            label={`Kakao로 ${copy.action}`}
            disabled={isSubmitting}
            onClick={() => {
              trackClick("kakao");
              if (isNative) void runNativeLogin("kakao", loginWithKakaoNative);
              else showAppOnly("카카오");
            }}
          />
          <SocialLoginButton
            provider="apple"
            label={`Apple로 ${copy.action}`}
            disabled={isSubmitting}
            onClick={() => {
              trackClick("apple");
              if (isNative) void runNativeLogin("apple", loginWithAppleNative);
              else showAppOnly("애플");
            }}
          />
          {isNative ? (
            <SocialLoginButton
              provider="google"
              label={`Google로 ${copy.action}`}
              disabled={isSubmitting}
              onClick={() => {
                trackClick("google");
                void runNativeLogin("google", loginWithGoogleNative);
              }}
            />
          ) : (
            <GoogleLoginButton
              label={`Google로 ${copy.action}`}
              onUnavailable={(message) => setNotice({ tone: "error", message })}
              onClick={() => trackClick("google")}
            />
          )}
        </div>

        <p className="text-caption-12-md-tighter text-center text-neutral-400">
          {mode === "signup" ? "회원가입" : "로그인"} 시{" "}
          <Link
            to="/terms"
            onClick={handleClose}
            className="text-primary underline underline-offset-2"
          >
            이용약관
          </Link>{" "}
          및{" "}
          <Link
            to="/privacy"
            onClick={handleClose}
            className="text-primary underline underline-offset-2"
          >
            개인정보처리방침
          </Link>
          에 동의합니다.
        </p>

        {notice && (
          <p
            role="status"
            className={`text-caption-12-md-tighter text-center ${
              notice.tone === "error" ? "text-positive" : "text-neutral-600"
            }`}
          >
            {notice.message}
          </p>
        )}
      </div>
    </BottomSheet>
  );
}
