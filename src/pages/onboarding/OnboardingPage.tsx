import { Fragment, useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { resolvePostLoginDestination } from "@/lib/notificationNavigation";
import { getAccountId, getAuthSessionRevision } from "@/lib/auth";
import {
  isIosPushSupported,
  requestIosPushPermission,
} from "@/lib/push/iosPush";
import { completeInitialNotificationConsent } from "@/lib/push/notificationConsent";
import NotificationPermissionPrompt from "@/components/notifications/NotificationPermissionPrompt";

import Indicator from "@/components/common/Indicator";
import MuffinVideo from "@/components/common/MuffinVideo";
import { saveCharacter } from "@/lib/character";
import {
  ONBOARDING_CHARACTER_VIDEOS,
  ONBOARDING_START_VIDEO,
} from "@/lib/characterVideos";
import { clearAccessToken } from "@/lib/auth";
import {
  completeOnboarding,
  logout,
  saveOnboardingCharacter,
} from "@/lib/authApi";
import { setAnalyticsUserProperties, track } from "@/lib/analytics";
import { ApiError } from "@/lib/api";
import {
  getMyHome,
  updateNickname,
  updateNotificationSettings,
} from "@/lib/mypageApi";
import { NICKNAME_INVALID_TEXT } from "@/lib/nickname";
import chevronLeftIcon from "@/assets/icon-28px/chevron-left.svg";

import {
  ONBOARDING_QUESTIONS,
  ONBOARDING_RESULTS,
  resolveOnboardingResult,
} from "./onboardingData";
import AgeCheckStep from "./steps/AgeCheckStep";
import NicknameStep from "./steps/NicknameStep";
import MessageStep from "./steps/MessageStep";
import QuestionStep from "./steps/QuestionStep";
import FeatureStep from "./steps/FeatureStep";
import StartFundCard from "./steps/StartFundCard";

// 온보딩 스텝 순서 (question-N 은 ONBOARDING_QUESTIONS 인덱스)
const STEPS = [
  "age",
  "nickname",
  "welcome",
  "question-0",
  "question-1",
  "question-2",
  "result",
  "feature",
  "complete",
] as const;

type Step = (typeof STEPS)[number];

// 진행바(6칸)를 노출하는 스텝과 현재 위치
const PROGRESS: Partial<Record<Step, number>> = {
  "question-0": 1,
  "question-1": 2,
  "question-2": 3,
  result: 4,
  feature: 5,
  complete: 6,
};
const PROGRESS_TOTAL = 6;

// titleTemplate({name}/{char}/\n) → JSX. \n은 <br/>, {char}는 primary 강조.
function renderResultTitle(
  template: string,
  name: string,
  characterName: string,
): ReactNode {
  const lines = template.replace(/{name}/g, name).split("\n");
  return lines.map((line, lineIndex) => {
    const [before, after] = line.split("{char}");
    return (
      <Fragment key={lineIndex}>
        {lineIndex > 0 && <br />}
        {before}
        {after !== undefined && (
          <>
            <span className="text-primary">{characterName}</span>
            {after}
          </>
        )}
      </Fragment>
    );
  });
}

function OnboardingPage() {
  const navigate = useNavigate();
  const [stepIndex, setStepIndex] = useState(0);
  // 만 14세 미만이면 안내 화면만 보여주고 [확인]에서 가입을 멈춘다
  const [isUnderage, setIsUnderage] = useState(false);
  const [nickname, setNickname] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [notificationConsent, setNotificationConsent] = useState<{
    accountId: string;
    revision: number;
  } | null>(null);
  const finishOnboarding = () =>
    navigate(resolvePostLoginDestination("/home"), { replace: true });
  // 닉네임은 닉네임 화면의 [완료]에서 바로 저장한다. 실패하면 그 화면에 머문다 (#334 리뷰)
  const [savedNickname, setSavedNickname] = useState<string>();
  const [isSavingNickname, setIsSavingNickname] = useState(false);
  const [nicknameSaveError, setNicknameSaveError] = useState<string>();

  const step = STEPS[stepIndex];

  // 온보딩 어느 단계에서 이탈하는지 본다 (#337)
  useEffect(() => {
    track("onboarding_step", { step });
  }, [step]);
  const displayName = nickname.trim() || "회원";
  const progress = PROGRESS[step];

  const goNext = async () => {
    if (stepIndex < STEPS.length - 1) {
      setStepIndex((i) => i + 1);
      return;
    }
    if (isSubmitting) return;
    const sessionAccount = getAccountId();
    const sessionRevision = getAuthSessionRevision();
    const assertSession = () => {
      if (
        sessionAccount !== getAccountId() ||
        sessionRevision !== getAuthSessionRevision()
      )
        throw new Error("Onboarding session changed");
    };

    // 설문으로 정해진 캐릭터를 로컬에 먼저 저장(홈·마이·퀴즈 즉시 공유)
    const muffin = resolveOnboardingResult(answers);
    saveCharacter(muffin);

    // 각 질문에서 선택한 보기 번호(1-based)
    const answerNumber = (questionId: string) => {
      const question = ONBOARDING_QUESTIONS.find((q) => q.id === questionId);
      return question ? question.options.indexOf(answers[questionId]) + 1 : 0;
    };

    // 백엔드는 온보딩 완료(캐릭터 저장 → 완료)를 강제한다.
    // 완료가 실제로 됐는지 mypage/home 200으로 검증한 뒤에만 홈으로 보낸다.
    // 실패하면 홈으로 보내지 않고 에러를 노출해 재시도하게 한다.
    setIsSubmitting(true);
    setSubmitError("");
    try {
      let completedNow = false;
      // 이미 캐릭터/완료가 있는 계정은 409로 실패할 수 있으나,
      // 최종 판단은 아래 getMyHome 검증에 맡기고 개별 실패는 삼킨다.
      try {
        await saveOnboardingCharacter({
          muffin,
          firstQuestion: answerNumber("news"),
          secondQuestion: answerNumber("invest"),
          thirdQuestion: answerNumber("goal"),
        });
      } catch {
        // 이미 캐릭터가 있거나 일시 오류 — 완료 검증으로 판단
      }
      assertSession();
      try {
        await completeOnboarding();
        completedNow = true;
      } catch {
        // 이미 완료됐을 수 있음 — 완료 검증으로 판단
      }
      assertSession();

      // 서버 기준 완료 검증: 온보딩 미완료면 409로 throw되고,
      // 200이어도 캐릭터가 없으면(캐릭터 저장 실패) 완료로 보지 않는다.
      const home = await getMyHome();
      assertSession();
      if (!home.character) {
        throw new Error("온보딩 캐릭터가 저장되지 않았습니다.");
      }

      track("onboarding_complete", { muffin_type: muffin });
      setAnalyticsUserProperties({ muffin_type: muffin });
      const accountId = getAccountId();
      if (completedNow && isIosPushSupported() && accountId) {
        setNotificationConsent({
          accountId,
          revision: getAuthSessionRevision(),
        });
      } else finishOnboarding();
    } catch {
      setSubmitError("온보딩 완료에 실패했어요. 잠시 후 다시 시도해주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const saveNicknameAndNext = async () => {
    const trimmed = nickname.trim();
    if (isSavingNickname) return;
    // 이미 저장한 닉네임 그대로면 다시 저장하지 않는다(서버가 '사용 중'으로 거절함)
    if (trimmed === savedNickname) {
      setStepIndex((i) => i + 1);
      return;
    }
    setIsSavingNickname(true);
    setNicknameSaveError(undefined);
    try {
      await updateNickname(trimmed);
      setSavedNickname(trimmed);
      setStepIndex((i) => i + 1);
    } catch (error) {
      const code = error instanceof ApiError ? error.code : "";
      setNicknameSaveError(
        code === "USER_409_002"
          ? "이미 사용 중인 닉네임이에요!"
          : code.includes("_400_")
            ? NICKNAME_INVALID_TEXT
            : "닉네임 저장에 실패했어요. 잠시 후 다시 시도해주세요.",
      );
    } finally {
      setIsSavingNickname(false);
    }
  };

  // 온보딩 첫 단계에서 뒤로가면 가입을 멈추고 로그인 화면으로 간다.
  // 이전 기록(로그아웃 전 마이 화면 등)으로 돌아가면 다른 계정 화면이 보인다 (#344)
  const leaveOnboarding = async () => {
    try {
      await logout();
    } catch {
      // 무시 — 로컬 세션은 아래에서 정리
    }
    clearAccessToken();
    navigate("/login", { replace: true });
  };

  const goBack = () => {
    if (isSubmitting) return; // 제출 중에는 이탈 방지
    if (stepIndex > 0) {
      setStepIndex((i) => i - 1);
    } else {
      void leaveOnboarding();
    }
  };

  const questionIndex = step.startsWith("question-")
    ? Number(step.split("-")[1])
    : -1;

  return (
    <div className="flex min-h-dvh flex-col bg-white">
      {notificationConsent && (
        <NotificationPermissionPrompt
          onClose={finishOnboarding}
          onAllow={() =>
            completeInitialNotificationConsent({
              request: requestIosPushPermission,
              save: updateNotificationSettings,
              isCurrent: () =>
                getAccountId() === notificationConsent.accountId &&
                getAuthSessionRevision() === notificationConsent.revision,
            })
          }
        />
      )}
      <header className="relative flex h-14 shrink-0 items-center px-5">
        {/* Figma: welcome 스텝만 뒤로가기 없음 */}
        {step !== "welcome" && !isUnderage && (
          <button
            type="button"
            onClick={goBack}
            disabled={isSubmitting}
            aria-label="뒤로가기"
            className="flex h-7 w-7 items-center justify-center disabled:opacity-40"
          >
            <img
              src={chevronLeftIcon}
              alt=""
              aria-hidden="true"
              className="h-7 w-7"
              draggable={false}
            />
          </button>
        )}
        {step === "age" && !isUnderage && (
          <h1 className="text-heading-18-bd pointer-events-none absolute left-1/2 -translate-x-1/2 text-neutral-900">
            연령 확인
          </h1>
        )}
        {step === "nickname" && (
          <h1 className="text-heading-18-bd pointer-events-none absolute left-1/2 -translate-x-1/2 text-neutral-900">
            닉네임 설정
          </h1>
        )}
      </header>

      {progress && (
        <div className="px-5 pt-1 pb-2">
          <Indicator total={PROGRESS_TOTAL} current={progress} />
        </div>
      )}

      {isUnderage && (
        <MessageStep
          media={
            <MuffinVideo
              src={ONBOARDING_START_VIDEO}
              className="aspect-square w-[calc(min(100vw,var(--max-width-app))*0.354)] object-contain"
            />
          }
          title="아직 머핀과 함께할 수 없어요."
          subtitle={
            <>
              머핀은 만 14세 이상부터 이용할 수 있어요.
              <br />
              조금 더 자란 뒤에 다시 만나요!
            </>
          }
          buttonLabel="확인"
          onNext={() => void leaveOnboarding()}
        />
      )}

      {step === "age" && !isUnderage && (
        <AgeCheckStep
          onPass={() => setStepIndex((i) => i + 1)}
          onUnderage={() => {
            track("onboarding_step", { step: "underage" });
            setIsUnderage(true);
          }}
        />
      )}

      {step === "nickname" && (
        <NicknameStep
          nickname={nickname}
          savedNickname={savedNickname}
          isSaving={isSavingNickname}
          saveError={nicknameSaveError}
          onChange={(value) => {
            setNickname(value);
            setNicknameSaveError(undefined);
          }}
          onNext={() => void saveNicknameAndNext()}
        />
      )}

      {step === "welcome" && (
        <MessageStep
          media={
            <MuffinVideo
              src={ONBOARDING_START_VIDEO}
              className="aspect-square w-[calc(min(100vw,var(--max-width-app))*0.354)] object-contain"
            />
          }
          title={`반가워요, ${displayName}님!`}
          subtitle={
            <>
              경제에 대한 관심도와 경험을 알아보기 위해
              <br />
              간단한 몇 가지 질문을 준비했어요.
            </>
          }
          buttonLabel="계속하기"
          onNext={goNext}
        />
      )}

      {questionIndex >= 0 &&
        (() => {
          const question = ONBOARDING_QUESTIONS[questionIndex];
          return (
            <QuestionStep
              number={questionIndex + 1}
              question={question}
              selected={answers[question.id]}
              onSelect={(option) =>
                setAnswers((prev) => ({ ...prev, [question.id]: option }))
              }
              onNext={goNext}
            />
          );
        })()}

      {step === "result" &&
        (() => {
          const resultType = resolveOnboardingResult(answers);
          const result = ONBOARDING_RESULTS[resultType];
          return (
            <MessageStep
              media={
                <MuffinVideo
                  src={ONBOARDING_CHARACTER_VIDEOS[resultType]}
                  // 키가 작은 화면(SE 등)에서 스크롤이 생기지 않게 높이 기준으로도 줄인다.
                  // 일반·큰 아이폰에서는 기존(가로 73%) 크기와 같다
                  className="aspect-square w-[min(calc(min(100vw,var(--max-width-app))*0.73),34dvh)] object-contain"
                />
              }
              title={renderResultTitle(
                result.titleTemplate,
                displayName,
                result.characterName,
              )}
              subtitle={
                <>
                  비교적 변동성이 적은 '{result.sectors[0]}' 또는
                  <br />'{result.sectors[1]}' 섹터를 추천해요.
                </>
              }
              buttonLabel="다음"
              onNext={goNext}
            >
              <div className="flex w-full items-center gap-4 rounded-[12px] border border-neutral-100 p-4">
                <span className="text-body-14-md text-neutral-700">
                  추천 섹터
                </span>
                <div className="flex items-center gap-2">
                  {result.sectors.map((sector) => (
                    <span
                      key={sector}
                      className="bg-secondary-100 text-body-14-md-tighter text-primary inline-flex min-w-[28px] items-center justify-center rounded-[4px] px-1"
                    >
                      {sector}
                    </span>
                  ))}
                </div>
              </div>
            </MessageStep>
          );
        })()}

      {step === "feature" && <FeatureStep onNext={goNext} />}

      {step === "complete" && (
        <MessageStep
          media={<StartFundCard />}
          title="시작 자금 100만원이 충전되었어요!"
          subtitle={
            <>
              이제 첫 번째 뉴스를 읽고,
              <br />
              {displayName}님의 직감을 구워볼까요?
            </>
          }
          buttonLabel={isSubmitting ? "처리 중..." : "시작하기"}
          onNext={goNext}
          disabled={isSubmitting}
        >
          {submitError && (
            <p className="text-body-14-md text-primary text-center">
              {submitError}
            </p>
          )}
        </MessageStep>
      )}
    </div>
  );
}

export default OnboardingPage;
