import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useContentBackNavigation } from "@/lib/useContentBackNavigation";
import { useSwipeBack } from "@/lib/useSwipeBack";
import BottomSheet from "@/components/common/BottomSheet";
import Badge from "@/components/common/Badge";
import ErrorModal from "@/components/common/ErrorModal";
import bookmarkFill from "@/assets/icon-24px/bookmark-fill.svg";
import bookmarkLineWhite from "@/assets/icon-24px/bookmark-line-white.svg";
import chevronLeftIcon from "@/assets/icon-28px/chevron-left.svg";
import wordSaveActiveIcon from "@/assets/icon-28px/wordsave-active.svg";
import wordSaveIcon from "@/assets/icon-28px/wordsave.svg";
import { track } from "@/lib/analytics";
import { ApiError } from "@/lib/api";
import { DEFAULT_ERROR_MESSAGE } from "@/lib/errorMessages";
import { useApiErrorModal } from "@/lib/useApiErrorModal";
import type { SectorImpactItem } from "@/lib/newsApi";
import { useTodayInvestmentQuery } from "@/pages/invest/trade/investQueries";
import { useTodayQuizQuery } from "@/pages/quiz/api/queries";
import { formatArticleDate, formatCategoryName } from "@/lib/newsFormat";
import NewsDetailPageSkeleton from "./components/NewsDetailPageSkeleton";
import NewsFlowCta from "./components/NewsFlowCta";
import SectorPredictionCard, {
  type SectorGuess,
} from "./components/SectorPredictionCard";
import ScrollToTopButton from "./components/ScrollToTopButton";
import TermBottomSheetSkeleton from "./components/TermBottomSheetSkeleton";
import Toast from "./components/Toast";
import {
  useExplanationCards,
  useNewsDetail,
  useReadNews,
  useSectorImpacts,
  useTerm,
  useToggleScrap,
  useToggleTermSave,
  useUnsaveTermById,
} from "./newsQueries";

// 섹터 예측 대상: AI 분석에서 상승·하락으로 나온 섹터 (영향 없음은 제외)
function getPredictionSectors(impacts: SectorImpactItem[]) {
  return impacts.filter((sector) => sector.impact !== "NEUTRAL");
}

// 사용자가 고른 섹터 예측은 뉴스별로 기기에 저장해 다시 들어와도 결과를 보여준다
const SECTOR_GUESS_KEY_PREFIX = "muffin:sectorGuess:";

function loadSectorGuesses(newsId: number): Record<string, SectorGuess> {
  try {
    const saved = localStorage.getItem(`${SECTOR_GUESS_KEY_PREFIX}${newsId}`);
    return saved ? (JSON.parse(saved) as Record<string, SectorGuess>) : {};
  } catch {
    return {};
  }
}

function saveSectorGuesses(
  newsId: number,
  guesses: Record<string, SectorGuess>,
) {
  try {
    localStorage.setItem(
      `${SECTOR_GUESS_KEY_PREFIX}${newsId}`,
      JSON.stringify(guesses),
    );
  } catch {
    // 저장 실패(프라이빗 모드 등)는 무시
  }
}

// 마지막 글자의 받침 유무로 "이란?"/"란?" 선택.
// 한글 음절(가~힣) 받침은 (코드 - 0xAC00) % 28 != 0 이면 존재.
function getTermSuffix(term: string) {
  const lastChar = term.at(-1);
  if (!lastChar) return "란?";

  const code = lastChar.charCodeAt(0);
  const isHangul = code >= 0xac00 && code <= 0xd7a3;
  if (!isHangul) return "란?";

  const hasFinalConsonant = (code - 0xac00) % 28 !== 0;
  return hasFinalConsonant ? "이란?" : "란?";
}

function renderMarkdownBold(content: string) {
  const parts = content.split(/(\*\*[^*]+\*\*)/g);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="font-bold text-neutral-700">
          {part.slice(2, -2)}
        </strong>
      );
    }

    return <span key={index}>{part}</span>;
  });
}

export default function NewsDetailPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fromNotification = searchParams.get("from") === "notification";
  const goBack = useContentBackNavigation();
  const { newsId } = useParams<{ newsId: string }>();
  const idNum = newsId ? Number(newsId) : NaN;
  const containerRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const hasReadRef = useRef(false);

  const [selectedTermId, setSelectedTermId] = useState<number | null>(null);
  const isTermSheetOpen = selectedTermId != null;

  // 용어 저장 완료 토스트. undoTermId를 들고 있어 "취소" 시 해당 용어를 해제한다.
  // id는 연속 저장 시 토스트를 새로 띄우기 위한 키.
  const [savedToast, setSavedToast] = useState<{
    id: number;
    undoTermId: number;
  } | null>(null);
  const toastIdRef = useRef(0);

  const {
    data: detail,
    error: detailError,
    isLoading,
    isError,
    isFetching,
    refetch: refetchDetail,
  } = useNewsDetail(idNum);
  const { data: impactData } = useSectorImpacts(idNum);
  // 뉴스마다 고른 예측. 이번 방문에 고른 값이 없으면 기기에 저장된 값을 쓴다
  const [guessesByNews, setGuessesByNews] = useState<
    Record<number, Record<string, SectorGuess>>
  >({});
  const sectorGuesses = guessesByNews[idNum] ?? loadSectorGuesses(idNum);
  // 하단 다음 단계 카드: 오늘 퀴즈 전이면 퀴즈, 퀴즈를 끝냈고 투자 전이면 모의투자 (#309)
  const { data: todayQuiz } = useTodayQuizQuery();
  const { data: todayInvestment } = useTodayInvestmentQuery();
  const {
    data: cardData,
    isError: isCardError,
    error: cardError,
  } = useExplanationCards(idNum);
  const {
    data: termData,
    isError: isTermError,
    error: termError,
  } = useTerm(selectedTermId);

  const { mutate: toggleScrap, isPending: isScrapPending } =
    useToggleScrap(idNum);
  const { mutate: toggleTermSave, isPending: isTermSavePending } =
    useToggleTermSave(selectedTermId ?? -1);
  const { mutate: undoTermSave } = useUnsaveTermById();
  const { mutate: readNews } = useReadNews(idNum);

  // 화면을 오른쪽으로 밀어서 뒤로 가기 (#402). 본문이 그려진 뒤에 켜고,
  // 용어 바텀시트가 열려 있으면 끈다
  useSwipeBack(pageRef, goBack, Boolean(detail) && !isTermSheetOpen);

  // 뉴스 상세 전체 로드 실패 시 에러 모달. 코드별 문구/액션은 공용 레이어가
  // 결정(404·403은 돌아가기/닫기, 그 외는 다시 시도). 다시 시도는 refetch 연결.
  const {
    error: detailModalError,
    showError: showDetailError,
    closeError: closeDetailError,
    handlePrimaryAction: handleDetailModalAction,
  } = useApiErrorModal({
    onRetry: () => {
      void refetchDetail();
    },
  });

  useEffect(() => {
    if (!isError) return;
    if (
      fromNotification &&
      detailError instanceof ApiError &&
      ["404", "CONTENT_404_001", "CONTENT_403_001"].includes(detailError.code)
    ) {
      navigate("/news", { replace: true });
      return;
    }
    queueMicrotask(() => {
      showDetailError(detailError);
    });
  }, [isError, detailError, showDetailError, fromNotification, navigate]);

  useEffect(() => {
    hasReadRef.current = false;
  }, [idNum]);

  useEffect(() => {
    if (detail && !hasReadRef.current) {
      hasReadRef.current = true;
      readNews();
      track("news_view", {
        news_id: detail.newsId,
        category: detail.categoryName ?? "none",
      });
    }
  }, [detail, readNews]);

  useEffect(() => {
    if (
      selectedTermId != null &&
      termError instanceof ApiError &&
      termError.code === "CONTENT_404_002"
    ) {
      queueMicrotask(() => {
        setSelectedTermId(null);
      });
    }
  }, [selectedTermId, termError]);

  const handleScrollToTop = () => {
    containerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBookmarkClick = () => {
    if (!detail || isScrapPending) return;
    track("news_scrap", {
      news_id: detail.newsId,
      scrapped: !detail.isScrapped,
    });
    toggleScrap(!detail.isScrapped);
  };

  const handleTermSaveClick = () => {
    if (!termData || isTermSavePending || selectedTermId == null) return;

    const nextSaved = !termData.isSaved;
    // 토스트의 "취소"는 잠시 뒤에 눌릴 수 있고 그 사이 바텀시트가 닫혀
    // selectedTermId가 바뀔 수 있으므로, 저장 시점의 termId를 캡처해 둔다.
    const savedTermId = selectedTermId;

    toggleTermSave(nextSaved, {
      // 저장(false→true)에 성공했을 때만 토스트 노출. 해제는 조용히 처리.
      onSuccess: () => {
        track("term_save", { term_id: savedTermId, saved: nextSaved });
        if (!nextSaved) return;
        setSavedToast({ id: ++toastIdRef.current, undoTermId: savedTermId });
      },
    });
  };

  if (isLoading) {
    return <NewsDetailPageSkeleton />;
  }

  if (isError || !detail) {
    return (
      <>
        <div className="min-h-dvh w-full max-w-[var(--max-width-app)] bg-neutral-50" />
        <ErrorModal
          isOpen={!!detailModalError}
          info={detailModalError?.info ?? DEFAULT_ERROR_MESSAGE}
          onPrimaryAction={handleDetailModalAction}
          onSecondaryAction={closeDetailError}
          onClose={closeDetailError}
          isLoading={isFetching}
        />
      </>
    );
  }

  const predictionSectors = getPredictionSectors(
    impactData?.sectorImpacts ?? [],
  );
  const handleSectorGuess = (sectorCode: string, guess: SectorGuess) => {
    const impact = predictionSectors.find(
      (sector) => sector.sectorCode === sectorCode,
    )?.impact;
    track("sector_predict", {
      news_id: idNum,
      sector: sectorCode,
      // 강한 상승(STRONG_POSITIVE)도 상승으로 본다 (SectorPredictionCard와 같은 기준)
      correct: (guess === "POSITIVE") === Boolean(impact?.endsWith("POSITIVE")),
    });
    const next = { ...sectorGuesses, [sectorCode]: guess };
    saveSectorGuesses(idNum, next);
    setGuessesByNews((current) => ({ ...current, [idNum]: next }));
  };
  const isQuizPending =
    todayQuiz?.quizSetStatus === "PUBLISHED" &&
    todayQuiz.sessionStatus !== "FINISHED";
  const flowCta = isQuizPending
    ? "quiz"
    : todayInvestment?.status === "AVAILABLE"
      ? "invest"
      : null;
  const cards = cardData?.cards ?? [];
  const displayCategoryName = formatCategoryName(detail.categoryName);
  const isExplanationPending =
    cardError instanceof ApiError && cardError.code === "CONTENT_409_001";

  return (
    <div
      ref={pageRef}
      className="relative mx-auto flex min-h-dvh w-full max-w-[var(--max-width-app)] flex-col bg-neutral-50 text-neutral-900"
    >
      <div
        ref={containerRef}
        className="relative w-full flex-1 overflow-y-auto"
      >
        <article className="bg-neutral-0 flex w-full flex-col">
          <div className="relative h-[225px] w-full shrink-0 overflow-hidden bg-neutral-900">
            <header className="absolute top-3 left-0 z-10 flex w-full items-center justify-between px-5">
              <button type="button" onClick={goBack} aria-label="뒤로가기">
                <img
                  src={chevronLeftIcon}
                  alt=""
                  aria-hidden="true"
                  className="size-7 brightness-0 invert"
                  draggable={false}
                />
              </button>

              <button
                type="button"
                onClick={handleBookmarkClick}
                disabled={isScrapPending}
                aria-label={detail.isScrapped ? "북마크 해제" : "북마크"}
              >
                <img
                  src={detail.isScrapped ? bookmarkFill : bookmarkLineWhite}
                  alt=""
                  aria-hidden="true"
                  className="size-6 object-contain"
                  draggable={false}
                />
              </button>
            </header>

            <div className="absolute bottom-5 left-0 z-10 flex w-full flex-col gap-2 px-5">
              <h1 className="text-heading-20-md text-neutral-0 line-clamp-2">
                {detail.title}
              </h1>

              <div className="flex items-center gap-2">
                <Badge>{displayCategoryName}</Badge>
                <span className="text-caption-12-md-tighter text-neutral-100">
                  {formatArticleDate(detail.publishedAt)}
                </span>
              </div>
            </div>
          </div>

          <section className="flex w-full flex-col gap-1 px-5 pt-6 pb-5">
            <p className="text-body-16-rg-tighter whitespace-pre-wrap text-neutral-900">
              {detail.bodySegments.map((segment, index) =>
                segment.type === "HIGHLIGHT" && segment.termId != null ? (
                  <button
                    key={`${segment.termId}-${index}`}
                    type="button"
                    onClick={() => {
                      const termId = segment.termId as number;
                      track("term_view", { term_id: termId });
                      setSelectedTermId(termId);
                    }}
                    className="text-primary inline cursor-pointer underline underline-offset-2"
                  >
                    {segment.text}
                  </button>
                ) : (
                  <span key={index}>{segment.text}</span>
                ),
              )}
            </p>

            <p className="text-caption-12-md-tighter pt-3 pb-2 text-right text-neutral-400">
              AI가 요약·작성한 콘텐츠에요
            </p>
          </section>
        </article>

        {/* 섹터 예측 (Figma 런칭 전 수정 > 뉴스 상세 보기, #309) */}
        {predictionSectors.length > 0 && (
          <section
            aria-label="섹터 예측"
            className="flex w-full flex-col gap-3 bg-neutral-50/80 px-5 pt-5"
          >
            {predictionSectors.map((sector) => (
              <SectorPredictionCard
                key={sector.sectorCode}
                sector={sector}
                guess={sectorGuesses[sector.sectorCode] ?? null}
                onGuess={(guess) => handleSectorGuess(sector.sectorCode, guess)}
              />
            ))}
            <p className="text-caption-12-md-tighter px-1 text-center text-neutral-400">
              AI가 뉴스를 바탕으로 분석한 결과라 실제 투자 판단과 다를 수 있어요
            </p>
          </section>
        )}

        {cards.length > 0 ? (
          <section
            className={`flex w-full flex-col gap-3 bg-neutral-50/80 px-5 ${
              predictionSectors.length > 0 ? "pt-7" : "pt-5"
            } ${flowCta ? "pb-0" : "pb-10"}`}
          >
            {cards.map((card) => (
              <div
                key={card.cardOrder}
                className="bg-neutral-0 flex w-full flex-col gap-4 rounded-[16px] p-5 shadow-[0_0_2px_rgba(0,0,0,0.08)]"
              >
                <div className="flex items-start gap-1">
                  <span className="text-body-16-bd-tighter shrink-0 text-neutral-900">
                    {card.cardOrder}.
                  </span>
                  <h2 className="text-body-16-bd-tighter min-w-0 flex-1 text-neutral-900">
                    {card.title}
                  </h2>
                </div>
                <p className="text-body-16-rg-tighter whitespace-pre-wrap text-neutral-700">
                  {renderMarkdownBold(card.content)}
                </p>
              </div>
            ))}
          </section>
        ) : isExplanationPending ? (
          // 해설 카드가 생성되지 않은 뉴스: 재생성되지 않으므로 카드(흰 박스) 없이
          // 안내 텍스트만 노출한다. 직계 부모가 flex 컨테이너가 아니라 flex-1이
          // 먹지 않으므로 min-height로 회색 영역 높이를 확보한다.
          <section className="flex min-h-[200px] w-full items-center justify-center bg-neutral-50/80 px-5 py-10">
            <p className="text-body-14-md text-center text-neutral-400">
              해설 카드가 없는 뉴스예요.
            </p>
          </section>
        ) : isCardError ? (
          <section className="bg-neutral-50 px-5 py-6 pb-10">
            <p className="text-body-14-md bg-neutral-0 rounded-[16px] px-5 py-8 text-center text-neutral-400">
              경제 상식 정보를 불러오지 못했어요.
            </p>
          </section>
        ) : null}

        {/* 다음 단계: 퀴즈 → 모의투자 (#309) */}
        {flowCta && (
          <section className="w-full bg-neutral-50/80 px-5 pt-7 pb-10">
            <NewsFlowCta
              type={flowCta}
              onClick={() => {
                track("news_flow_cta_click", { target: flowCta });
                navigate(flowCta === "quiz" ? "/quiz" : "/invest");
              }}
            />
          </section>
        )}
      </div>

      <ScrollToTopButton
        onClick={handleScrollToTop}
        scrollTargetRef={containerRef}
        className="fixed right-[calc((100vw-min(100vw,var(--max-width-app)))/2+20px)] bottom-[calc(24px+var(--safe-bottom))] z-40"
      />

      <BottomSheet
        isOpen={isTermSheetOpen}
        onClose={() => setSelectedTermId(null)}
        ariaLabel="용어 설명"
      >
        {!isTermError && !termData ? (
          <TermBottomSheetSkeleton />
        ) : (
          <div className="flex min-h-full flex-col px-5 pt-2 pb-8 text-neutral-900">
            <div className="flex w-full items-center justify-between border-b border-neutral-100 py-2">
              <h3 className="text-heading-20-bd min-w-0 flex-1">
                <span className="text-primary">{termData?.term ?? "용어"}</span>
                {getTermSuffix(termData?.term ?? "용어")}
              </h3>

              <button
                type="button"
                onClick={handleTermSaveClick}
                className="flex size-7 shrink-0 items-center justify-center"
                aria-label="용어 저장하기"
                disabled={!termData || isTermSavePending}
              >
                <img
                  src={termData?.isSaved ? wordSaveActiveIcon : wordSaveIcon}
                  alt=""
                  aria-hidden="true"
                  className="size-7 object-contain"
                  draggable={false}
                />
              </button>
            </div>

            <div className="pt-4">
              <p className="text-body-16-rg-tighter break-keep whitespace-pre-wrap text-neutral-900">
                {isTermError
                  ? "용어를 불러오지 못했습니다."
                  : termData?.content}
              </p>
            </div>
          </div>
        )}
      </BottomSheet>

      {savedToast && (
        <Toast
          key={savedToast.id}
          message="용어가 저장되었어요!"
          actionLabel="취소"
          onAction={() => undoTermSave(savedToast.undoTermId)}
          onClose={() => setSavedToast(null)}
        />
      )}
    </div>
  );
}
