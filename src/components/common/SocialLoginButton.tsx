import type { ButtonHTMLAttributes } from "react";
import appleIcon from "@/assets/social-apple.svg";
import googleIcon from "@/assets/social-google.svg";
import kakaoIcon from "@/assets/social-kakao.svg";

export type SocialProvider = "kakao" | "apple" | "google";

interface SocialLoginButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "type" | "children"
> {
  provider: SocialProvider;
  label: string;
}

// 브랜드 색상과 아이콘 간격은 Figma의 기존 로그인 버튼 규격을 따른다.
const PROVIDER_CLASS: Record<SocialProvider, string> = {
  kakao: "gap-2 bg-[#fee500] text-neutral-1000",
  apple: "gap-[9px] bg-[#050708] text-neutral-0",
  google: "gap-[10px] border border-neutral-100 bg-neutral-0 text-[#1f1f1f]",
};

const PROVIDER_ICON = {
  kakao: { src: kakaoIcon, width: 18, height: 18 },
  apple: { src: appleIcon, width: 15, height: 18.75 },
  google: { src: googleIcon, width: 18, height: 18 },
} satisfies Record<
  SocialProvider,
  { src: string; width: number; height: number }
>;

// Figma 회원가입·로그인 시트: h48 · 둥근 모서리 · Body/16_md_tighter
export default function SocialLoginButton({
  provider,
  label,
  className = "",
  ...buttonProps
}: SocialLoginButtonProps) {
  const icon = PROVIDER_ICON[provider];

  return (
    <button
      type="button"
      {...buttonProps}
      className={`text-body-16-md-tighter flex h-12 w-full shrink-0 items-center justify-center rounded-[30px] ${PROVIDER_CLASS[provider]} ${className}`}
    >
      <img
        src={icon.src}
        width={icon.width}
        height={icon.height}
        className="shrink-0"
        alt=""
        aria-hidden="true"
      />
      {label}
    </button>
  );
}
