import { createBrowserRouter, Navigate } from "react-router-dom";

import MobileLayout from "@/layouts/MobileLayout";
import NavLayout from "@/layouts/NavLayout";
import TopBarLayout from "@/layouts/TopBarLayout";
import RequireAuth from "@/routes/RequireAuth";
import RedirectIfAuth from "@/routes/RedirectIfAuth";

import SplashPage from "@/pages/auth/SplashPage";
import StartPage from "@/pages/auth/StartPage";
import GoogleCallbackPage from "@/pages/auth/GoogleCallbackPage";
import IntroPage from "@/pages/auth/intro/IntroPage";
import OnboardingPage from "@/pages/onboarding/OnboardingPage";
import HomePage from "@/pages/home/HomePage";
import NewsPage from "@/pages/news/NewsPage";
import NewsDetailPage from "@/pages/news/NewsDetailPage";
import QuizPage from "@/pages/quiz/QuizPage";
import BriefingPage from "@/pages/briefing/BriefingPage";
import InvestLayout from "@/pages/invest/InvestLayout";
import InvestPage from "@/pages/invest/trade/InvestPage";
import StatsPage from "@/pages/invest/stats/StatsPage";
import ProfitHistoryPage from "@/pages/invest/stats/ProfitHistoryPage";
import RankingPage from "@/pages/invest/ranking/RankingPage";
import MyPage from "@/pages/my/MyPage";
import MySettingsPage from "@/pages/my/MySettingsPage";
import MyStoragePage from "@/pages/my/MyStoragePage";
import ShowcasePage from "@/pages/_showcase/ShowcasePage";
import NotFoundPage from "@/pages/NotFoundPage";
import NotificationOpenPage from "@/pages/NotificationOpenPage";

export const router = createBrowserRouter([
  {
    element: <MobileLayout />,
    children: [
      ...(import.meta.env.DEV
        ? [
            {
              path: "__dev/notifications",
              lazy: async () => ({
                Component: (
                  await import("@/pages/_showcase/NotificationPreviewPage")
                ).default,
              }),
            },
          ]
        : []),
      { path: "notifications/open", element: <NotificationOpenPage /> },
      // 공개 라우트 (로그인 불필요)
      {
        path: "splash",
        handle: { fullBleed: true },
        element: <SplashPage />,
      },
      // 구글 로그인 후 돌아오는 주소 (Google Cloud Console 리디렉션 URI와 일치해야 함)
      {
        path: "auth/google/callback",
        element: <GoogleCallbackPage />,
      },
      // 시작(로그인)·서비스 소개 — 이미 로그인했으면 홈으로
      {
        element: <RedirectIfAuth />,
        children: [
          {
            path: "login",
            handle: { fullBleed: true },
            element: <StartPage />,
          },
          {
            path: "intro",
            handle: { fullBleed: true },
            element: <IntroPage />,
          },
        ],
      },
      // 로그인 필요 라우트 — 미로그인 시 /login으로
      {
        element: <RequireAuth />,
        children: [
          {
            index: true,
            element: <Navigate to="/home" replace />,
          },
          {
            path: "onboarding",
            element: <OnboardingPage />,
          },
          {
            path: "news/:newsId",
            element: <NewsDetailPage />,
          },
          {
            element: <NavLayout />,
            children: [
              {
                path: "home",
                element: <HomePage />,
              },
              {
                path: "news",
                element: <NewsPage />,
                handle: { statusBarBg: "var(--color-neutral-50)" },
              },
              {
                path: "invest",
                element: <InvestLayout />,
                children: [
                  {
                    index: true,
                    element: <InvestPage />,
                  },
                  {
                    path: "stats",
                    element: <StatsPage />,
                  },
                  {
                    path: "ranking",
                    element: <RankingPage />,
                  },
                ],
              },
              {
                path: "my",
                element: <MyPage />,
              },
            ],
          },
          {
            element: <TopBarLayout />,
            children: [
              {
                path: "quiz",
                element: <QuizPage />,
                handle: { fitViewport: true },
              },
              // 오늘의 브리핑 (?date=YYYY-MM-DD로 특정 날짜)
              {
                path: "briefing",
                element: <BriefingPage />,
              },
              {
                path: "invest/profit-history",
                element: <ProfitHistoryPage />,
              },
              {
                path: "my/settings",
                element: <MySettingsPage />,
              },
              {
                path: "my/storage",
                element: <MyStoragePage />,
              },
            ],
          },
          {
            path: "showcase",
            element: <ShowcasePage />,
          },
        ],
      },
      {
        path: "*",
        element: <NotFoundPage />,
      },
    ],
  },
]);
