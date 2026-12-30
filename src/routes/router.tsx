import { createBrowserRouter, Navigate } from "react-router-dom";

import MobileLayout from "@/layouts/MobileLayout";
import NavLayout from "@/layouts/NavLayout";
import TopBarLayout from "@/layouts/TopBarLayout";
import RequireAuth from "@/routes/RequireAuth";
import RedirectIfAuth from "@/routes/RedirectIfAuth";

import { lazyPage } from "./lazyPage";
import RouteErrorPage from "./RouteErrorPage";

import SplashPage from "@/pages/auth/SplashPage";
import NotFoundPage from "@/pages/NotFoundPage";

export const router = createBrowserRouter([
  {
    element: <MobileLayout />,
    errorElement: <RouteErrorPage />,
    // 화면 코드를 받는 동안 별도의 새 로딩 UI는 표시하지 않는다.
    HydrateFallback: () => null,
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
      {
        path: "notifications/open",
        lazy: lazyPage(() => import("@/pages/NotificationOpenPage")),
      },
      // 공개 라우트 (로그인 불필요)
      {
        path: "terms",
        handle: { swipeBack: true },
        lazy: lazyPage(() => import("@/pages/legal/TermsPage")),
      },
      {
        path: "privacy",
        handle: { swipeBack: true },
        lazy: lazyPage(() => import("@/pages/legal/PrivacyPage")),
      },
      {
        path: "splash",
        handle: { fullBleed: true },
        element: <SplashPage />,
      },
      // 구글 로그인 후 돌아오는 주소 (Google Cloud Console 리디렉션 URI와 일치해야 함)
      {
        path: "auth/google/callback",
        lazy: lazyPage(() => import("@/pages/auth/GoogleCallbackPage")),
      },
      // 시작(로그인)·서비스 소개 — 이미 로그인했으면 홈으로
      {
        element: <RedirectIfAuth />,
        children: [
          {
            path: "login",
            handle: { fullBleed: true },
            lazy: lazyPage(() => import("@/pages/auth/StartPage")),
          },
          {
            path: "intro",
            handle: { fullBleed: true },
            lazy: lazyPage(() => import("@/pages/auth/intro/IntroPage")),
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
            lazy: lazyPage(() => import("@/pages/onboarding/OnboardingPage")),
          },
          {
            path: "news/:newsId",
            // 상태바 뒤를 제목 영역과 같은 검은색으로 잇고 글자는 흰색으로 (#402)
            handle: {
              statusBarBg: "var(--color-neutral-900)",
              statusBarText: "light",
              swipeBack: true,
            },
            lazy: lazyPage(() => import("@/pages/news/NewsDetailPage")),
          },
          {
            element: <NavLayout />,
            children: [
              {
                path: "home",
                lazy: lazyPage(() => import("@/pages/home/HomePage")),
              },
              {
                path: "news",
                lazy: lazyPage(() => import("@/pages/news/NewsPage")),
                handle: { statusBarBg: "var(--color-neutral-50)" },
              },
              {
                path: "invest",
                lazy: lazyPage(() => import("@/pages/invest/InvestLayout")),
                children: [
                  {
                    index: true,
                    lazy: lazyPage(
                      () => import("@/pages/invest/trade/InvestPage"),
                    ),
                  },
                  {
                    path: "stats",
                    lazy: lazyPage(
                      () => import("@/pages/invest/stats/StatsPage"),
                    ),
                  },
                  {
                    path: "ranking",
                    lazy: lazyPage(
                      () => import("@/pages/invest/ranking/RankingPage"),
                    ),
                  },
                ],
              },
              {
                path: "my",
                lazy: lazyPage(() => import("@/pages/my/MyPage")),
              },
            ],
          },
          {
            element: <TopBarLayout />,
            children: [
              {
                path: "quiz",
                lazy: lazyPage(() => import("@/pages/quiz/QuizPage")),
                handle: { fitViewport: true },
              },
              // 오늘의 브리핑 (?date=YYYY-MM-DD로 특정 날짜)
              {
                path: "briefing",
                handle: { swipeBack: true },
                lazy: lazyPage(() => import("@/pages/briefing/BriefingPage")),
              },
              {
                path: "invest/profit-history",
                handle: { swipeBack: true },
                lazy: lazyPage(
                  () => import("@/pages/invest/stats/ProfitHistoryPage"),
                ),
              },
              {
                path: "my/settings",
                handle: { swipeBack: true },
                lazy: lazyPage(() => import("@/pages/my/MySettingsPage")),
              },
              {
                path: "my/storage",
                handle: { swipeBack: true },
                lazy: lazyPage(() => import("@/pages/my/MyStoragePage")),
              },
            ],
          },
          {
            path: "showcase",
            lazy: lazyPage(() => import("@/pages/_showcase/ShowcasePage")),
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
