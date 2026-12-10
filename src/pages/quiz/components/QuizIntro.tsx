import Button from "@/components/common/Button";
import MuffinVideo from "@/components/common/MuffinVideo";
import type { CharacterVariant } from "@/lib/character";
import { QUIZ_CHARACTER_VIDEOS } from "@/lib/characterVideos";

interface QuizIntroProps {
  nickname: string;
  character: CharacterVariant;
  onStart: () => void;
  onLater: () => void;
  // 재진입(PROGRESS) 시 "남은 퀴즈 계속하기" 등으로 시작 버튼 문구를 바꾼다.
  startLabel?: string;
}

// Figma 퀴즈 인트로: 캐릭터 + 인사 문구 + 시작/나중에 버튼
// 캐릭터는 서버값(홈·마이와 일치)을 prop으로 받는다.
export default function QuizIntro({
  nickname,
  character,
  onStart,
  onLater,
  startLabel = "퀴즈 시작하기",
}: QuizIntroProps) {
  return (
    <div className="flex min-h-[calc(100dvh-var(--safe-top)-56px)] flex-col px-5 pb-[max(48px,calc(var(--safe-bottom)+16px))]">
      <div className="flex flex-1 flex-col items-center justify-center gap-10">
        <MuffinVideo
          src={QUIZ_CHARACTER_VIDEOS[character]}
          className="aspect-square w-[min(calc(min(100vw,var(--max-width-app))*0.8),36dvh)] object-contain"
        />
        <p className="text-heading-20-bd text-center break-keep whitespace-pre-line text-neutral-900">
          {/* 닉네임이 없으면 이름 없이 기본 문구만 보여준다 (#331) */}
          {nickname.trim()
            ? `${nickname.trim()}님, 오늘 구운 뉴스들로\n반죽을 만들어볼까요?`
            : "오늘 구운 뉴스들로\n반죽을 만들어볼까요?"}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <Button onClick={onStart}>{startLabel}</Button>
        <button
          type="button"
          onClick={onLater}
          className="text-body-16-bd-tighter flex h-[52px] w-full items-center justify-center rounded-[12px] bg-neutral-50 text-neutral-400"
        >
          나중에 하기
        </button>
      </div>
    </div>
  );
}
