import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  AUTH_SESSION_CHANGED_EVENT,
  getAccountId,
  getAuthSessionRevision,
} from "@/lib/auth";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  hasSeenSettlement,
  markSettlementSeen,
  shouldShowSettlementPopup,
} from "./settlementPopup";

import Logo from "@/components/common/Logo";
import Carousel from "@/components/common/Carousel";
import SectionHeader from "@/components/common/SectionHeader";
import megaphoneIcon from "@/assets/icon-20px/megaphone.svg";
import BottomSheet from "@/components/common/BottomSheet";
import RecentPerformanceSheetContent from "@/pages/invest/stats/components/RecentPerformanceSheetContent";
import TopProfitSectorsCard from "@/pages/invest/stats/components/TopProfitSectorsCard";
import {
  useStatsRecentDetailQuery,
  useStatsSummaryQuery,
} from "@/pages/invest/stats/api/queries";
import { useInvestmentAssetQuery } from "@/pages/invest/investmentAssetQueries";
import { useSettlementResultQuery } from "@/pages/invest/settlementResultQueries";
import { useMyHomeQuery } from "@/lib/mypageQueries";
import { requestIosPushPermission } from "@/lib/push/iosPush";
import { setAnalyticsUserProperties, track } from "@/lib/analytics";
import { characterTypeToVariant } from "@/lib/character";
import { isBriefingVisible } from "@/lib/briefingApi";
import { useBriefing } from "@/pages/briefing/briefingQueries";
import TodayBriefingCard from "@/pages/news/components/TodayBriefingCard";
import TodayNewsCarouselCard from "@/pages/news/components/TodayNewsCarouselCard";
import { useTodayNews } from "@/pages/news/newsQueries";

import CharacterGreeting from "./components/CharacterGreeting";
import HomePageSkeleton from "./components/HomePageSkeleton";
import AssetCard from "./components/AssetCard";
import QuizBanner from "./components/QuizBanner";
import InvestResultSheet from "./components/InvestResultSheet";
import { getHomeGreetingMessage, HOME_GREETING_MESSAGES } from "./homeData";

function subscribeToAccountChange(listener: () => void) {
  window.addEventListener(AUTH_SESSION_CHANGED_EVENT, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(AUTH_SESSION_CHANGED_EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}

function HomePage() {
  const accountId = useSyncExternalStore(
    subscribeToAccountChange,
    getAccountId,
  );
  const revision = useSyncExternalStore(
    subscribeToAccountChange,
    getAuthSessionRevision,
  );
  return (
    <AccountHomePage key={`${revision}:${accountId}`} accountId={accountId} />
  );
}

function AccountHomePage({ accountId }: { accountId: string | null }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const fromSettlementNotification = searchParams.get("popup") === "settlement";
  const [recentPerformanceOpen, setRecentPerformanceOpen] = useState(false);

  const myHomeQuery = useMyHomeQuery();
  // 서비스 이용 준비(온보딩)가 끝난 뒤에만 첫 알림 권한을 요청한다.
  const isOnboardingComplete = Boolean(myHomeQuery.data?.character);
  useEffect(() => {
    if (isOnboardingComplete) void requestIosPushPermission();
  }, [isOnboardingComplete]);
  const nickname = myHomeQuery.data?.nickname ?? "";

  // 캐릭터는 마이페이지와 동일하게 서버값을 사용 (localStorage 불일치 방지)
  const characterVariant = myHomeQuery.data?.character
    ? characterTypeToVariant(myHomeQuery.data.character.characterType)
    : "plain";

  const investmentAssetQuery = useInvestmentAssetQuery();
  const statsSummaryQuery = useStatsSummaryQuery();
  const todayNewsQuery = useTodayNews();
  // 따끈한 금융 소식: 오늘의 브리핑이 공개됐으면 브리핑 카드, 아니면 오늘의 뉴스 (#333)
  const { data: briefing } = useBriefing();
  const showBriefing = isBriefingVisible(briefing);

  // 최근 투자 성과 상세는 시트를 열 때만 조회
  const recentDetailQuery = useStatsRecentDetailQuery(recentPerformanceOpen);

  // 실제 정산 결과 API 호출
  const settlementResultQuery = useSettlementResultQuery(accountId);

  const todayNewsList = todayNewsQuery.data?.items ?? [];
  const topSectors = statsSummaryQuery.data?.topSectors ?? [];
  const settlementResult = settlementResultQuery.data?.result ?? null;
  const investmentAsset = investmentAssetQuery.data;
  const greetingMessage = getHomeGreetingMessage({
    hasInvestmentHistory: Boolean(statsSummaryQuery.data?.investDate),
    dailyChangeAmount: investmentAsset?.dailyChangeAmount ?? 0,
    isSettlementPending: Boolean(investmentAsset?.settlementPending),
  });

  // 머핀 캐릭터 타입을 GA 사용자 속성으로 남겨 사용자군별로 본다 (#337)
  const characterType = myHomeQuery.data?.character?.characterType;
  useEffect(() => {
    if (characterType) {
      setAnalyticsUserProperties({ muffin_type: characterType.toLowerCase() });
    }
  }, [characterType]);

  const [investResultOpen, setInvestResultOpen] = useState(false);
  const resultShownRef = useRef(false);

  // 알림은 정산 완료 직후(10시 전에도) 온다. 캐시가 아닌 최신 결과를 확인하고
  // 이미 본 결과·정산 대기·재조회 실패에서는 팝업을 띄우지 않는다.
  const refetchSettlement = settlementResultQuery.refetch;
  useEffect(() => {
    if (!fromSettlementNotification || !accountId) return;
    let active = true;
    const revision = getAuthSessionRevision();
    resultShownRef.current = true;
    void refetchSettlement({ cancelRefetch: false }).then(
      ({ data, isError }) => {
        if (
          !active ||
          getAccountId() !== accountId ||
          getAuthSessionRevision() !== revision
        )
          return;
        const result = !isError ? data?.result : null;
        if (
          result &&
          shouldShowSettlementPopup(hasSeenSettlement(accountId, result.date))
        ) {
          markSettlementSeen(accountId, result.date);
          setInvestResultOpen(true);
        }
        setSearchParams(
          (current) => {
            const next = new URLSearchParams(current);
            next.delete("popup");
            return next;
          },
          { replace: true },
        );
      },
    );
    return () => {
      active = false;
    };
  }, [
    accountId,
    fromSettlementNotification,
    location.key,
    refetchSettlement,
    setSearchParams,
  ]);

  // 마운트 후 최신 조회가 성공한 완료 결과만 시각과 무관하게 1회 노출한다.
  useEffect(() => {
    if (
      fromSettlementNotification ||
      !accountId ||
      resultShownRef.current ||
      !settlementResultQuery.isFetchedAfterMount ||
      settlementResultQuery.isFetching ||
      settlementResultQuery.isError ||
      !settlementResult
    )
      return;
    if (
      !shouldShowSettlementPopup(
        hasSeenSettlement(accountId, settlementResult.date),
      )
    )
      return;

    resultShownRef.current = true;

    markSettlementSeen(accountId, settlementResult.date);
    track("settlement_popup_view", {
      result:
        settlementResult.profit > 0
          ? "profit"
          : settlementResult.profit < 0
            ? "loss"
            : "even",
    });

    // setState-in-effect 룰 회피: 팀 컨벤션대로 queueMicrotask로 감싼다
    const revision = getAuthSessionRevision();
    queueMicrotask(() => {
      if (getAccountId() === accountId && getAuthSessionRevision() === revision)
        setInvestResultOpen(true);
    });
  }, [
    accountId,
    settlementResult,
    fromSettlementNotification,
    settlementResultQuery.isFetchedAfterMount,
    settlementResultQuery.isFetching,
    settlementResultQuery.isError,
  ]);

  if (
    investmentAssetQuery.isLoading ||
    myHomeQuery.isLoading ||
    statsSummaryQuery.isLoading ||
    settlementResultQuery.isLoading
  ) {
    return <HomePageSkeleton />;
  }

  return (
    <div className="flex min-h-full flex-col bg-[linear-gradient(180deg,rgba(255,255,255,0.2)_23.6%,rgba(255,194,102,0.2)_36.4%),linear-gradient(#fff,#fff)]">
      <header className="sticky top-[var(--safe-top)] z-30 flex h-[52px] shrink-0 items-center bg-white px-5">
        <Logo size="xs" />
      </header>

      <div className="flex flex-col px-5 pt-4">
        <CharacterGreeting
          message={greetingMessage}
          messageGroups={HOME_GREETING_MESSAGES}
          variant={characterVariant}
        />
      </div>

      <div className="mt-1 px-5">
        <AssetCard
          nickname={nickname}
          streakDays={myHomeQuery.data?.streak?.currentStreak ?? 0}
          asset={investmentAssetQuery.data}
          recentInvestedAt={statsSummaryQuery.data?.investDate}
          isLoading={
            investmentAssetQuery.isLoading || investmentAssetQuery.isError
          }
          onRecentClick={() => setRecentPerformanceOpen(true)}
        />
      </div>

      <BottomSheet
        isOpen={recentPerformanceOpen}
        onClose={() => setRecentPerformanceOpen(false)}
        ariaLabel="최근 투자 성과 상세"
        snapMode="half-full"
      >
        <RecentPerformanceSheetContent
          summary={recentDetailQuery.data?.summary}
          sectors={recentDetailQuery.data?.sectors ?? []}
          isLoading={recentDetailQuery.isLoading}
          isError={recentDetailQuery.isError}
        />
      </BottomSheet>

      {settlementResult && (
        <InvestResultSheet
          isOpen={investResultOpen}
          onClose={() => setInvestResultOpen(false)}
          result={settlementResult}
          onBriefingClick={() => {
            track("settlement_popup_click", { target: "briefing" });
            navigate("/briefing");
          }}
          onDetailClick={() => {
            track("settlement_popup_click", { target: "detail" });
            navigate("/invest/stats");
          }}
        />
      )}

      <div className="mt-7 flex flex-1 flex-col gap-9 rounded-t-[24px] bg-white pt-6 pb-9 shadow-[0_-3px_5px_-3px_rgba(0,0,0,0.08)]">
        <div className="px-5">
          <QuizBanner
            onClick={() => {
              track("home_quiz_banner_click");
              navigate("/quiz");
            }}
          />
        </div>

        <section className="flex flex-col gap-2">
          <div className="px-6">
            <SectionHeader
              title="따끈한 금융 소식"
              icon={
                <img
                  src={megaphoneIcon}
                  alt=""
                  aria-hidden="true"
                  className="h-5 w-5"
                  draggable={false}
                />
              }
            />
          </div>

          {showBriefing && briefing ? (
            <div className="px-5">
              <TodayBriefingCard briefing={briefing} source="home" />
            </div>
          ) : todayNewsList.length > 0 ? (
            <Carousel>
              {todayNewsList.map((news) => (
                <TodayNewsCarouselCard key={news.newsId} news={news} />
              ))}
            </Carousel>
          ) : (
            <div className="bg-neutral-0 text-body-14-md mx-5 flex h-[331px] items-center justify-center rounded-[16px] border border-neutral-100 text-neutral-400">
              {todayNewsQuery.isLoading
                ? "금융 소식을 불러오는 중이에요."
                : "표시할 금융 소식이 없어요."}
            </div>
          )}
        </section>

        <section className="px-5">
          <TopProfitSectorsCard sectors={topSectors} variant="section" />
        </section>
      </div>
    </div>
  );
}

export default HomePage;
