import type { CharacterVariant } from "./character";

import plainQuiz from "@/assets/videos/plain-quiz.mp4";
import sprinkleQuiz from "@/assets/videos/sprinkle-quiz.mp4";
import creamQuiz from "@/assets/videos/cream-quiz.mp4";
import butterQuiz from "@/assets/videos/butter-quiz.mp4";

import onboardingStart from "@/assets/videos/onboarding-start.mp4";
import plainOnboarding from "@/assets/videos/plain-onboarding.mp4";
import sprinkleOnboarding from "@/assets/videos/sprinkle-onboarding.mp4";
import butterOnboarding from "@/assets/videos/butter-onboarding.mp4";

// 영상 첫 장면. 저전력 모드 등으로 자동재생이 막혀도 머핀이 정지 화면으로 보이게 한다 (#361)
import plainQuizPoster from "@/assets/videos/posters/plain-quiz.webp";
import sprinkleQuizPoster from "@/assets/videos/posters/sprinkle-quiz.webp";
import creamQuizPoster from "@/assets/videos/posters/cream-quiz.webp";
import butterQuizPoster from "@/assets/videos/posters/butter-quiz.webp";
import onboardingStartPoster from "@/assets/videos/posters/onboarding-start.webp";
import plainOnboardingPoster from "@/assets/videos/posters/plain-onboarding.webp";
import sprinkleOnboardingPoster from "@/assets/videos/posters/sprinkle-onboarding.webp";
import butterOnboardingPoster from "@/assets/videos/posters/butter-onboarding.webp";

// 온보딩 시작(welcome) 화면: 캐릭터가 정해지기 전이라 캐릭터 무관 단일 영상
export const ONBOARDING_START_VIDEO = onboardingStart;

// 퀴즈 시작 화면: 캐릭터 4종(생크림 포함)
export const QUIZ_CHARACTER_VIDEOS: Record<CharacterVariant, string> = {
  plain: plainQuiz,
  sprinkle: sprinkleQuiz,
  cream: creamQuiz,
  butter: butterQuiz,
};

// 온보딩: 온보딩에서 정해지는 3종(생크림은 온보딩 결과에 없음)
export const ONBOARDING_CHARACTER_VIDEOS: Record<
  "plain" | "sprinkle" | "butter",
  string
> = {
  plain: plainOnboarding,
  sprinkle: sprinkleOnboarding,
  butter: butterOnboarding,
};

// 영상 주소 → 첫 장면 이미지. MuffinVideo가 poster로 쓴다 (#361)
// 영상을 바꾸면 첫 프레임도 다시 뽑는다:
// ffmpeg -i 영상.mp4 -frames:v 1 -c:v libwebp -quality 82 posters/영상.webp
export const VIDEO_POSTERS: Record<string, string> = {
  [plainQuiz]: plainQuizPoster,
  [sprinkleQuiz]: sprinkleQuizPoster,
  [creamQuiz]: creamQuizPoster,
  [butterQuiz]: butterQuizPoster,
  [onboardingStart]: onboardingStartPoster,
  [plainOnboarding]: plainOnboardingPoster,
  [sprinkleOnboarding]: sprinkleOnboardingPoster,
  [butterOnboarding]: butterOnboardingPoster,
};
