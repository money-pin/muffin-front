import chevronRightIcon from "@/assets/icon-24px/chevron-right.svg";
import quizImage from "@/assets/quiz-image.svg";

interface QuizBannerProps {
  onClick?: () => void;
}

// Figma Quiz Header: 주황 배경에 캐릭터 얼굴이 살짝 보이는 45px 썸네일
// + "오늘의 한 입 퀴즈" 타이틀/설명 + 우측 화살표
export default function QuizBanner({ onClick }: QuizBannerProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between rounded-[12px] border border-neutral-100 bg-white p-3"
    >
      <span className="flex items-center gap-4">
        <img
          src={quizImage}
          width={45}
          height={45}
          loading="lazy"
          decoding="async"
          alt=""
          aria-hidden="true"
          className="h-[45px] w-[45px] shrink-0"
          draggable={false}
        />
        <span className="flex flex-col items-start">
          <span className="text-body-16-bd-tighter leading-[1.6] text-neutral-900">
            오늘의 한 입 퀴즈
          </span>
          <span className="text-caption-12-md-tighter text-neutral-600">
            퀴즈를 풀고 지난 이슈를 복습해봐요.
          </span>
        </span>
      </span>
      <img
        src={chevronRightIcon}
        alt=""
        aria-hidden="true"
        className="h-6 w-6 shrink-0"
        draggable={false}
      />
    </button>
  );
}
