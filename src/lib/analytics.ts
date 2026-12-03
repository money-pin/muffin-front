import { Capacitor } from "@capacitor/core";

import type { AuthProvider } from "./auth";

// Google Analytics 4 (#325)
// - 측정 ID(VITE_GA_MEASUREMENT_ID)가 없으면 아무것도 하지 않는다 (로컬 개발 등)
// - 화면 조회(page_view)는 GA4 "향상된 측정 > 브라우저 기록 이벤트 기반 페이지 변경"이 자동으로 수집한다
// - iOS 앱(WebView)은 쿠키가 유지되지 않을 수 있어 사용자 ID(client_id)를 직접 저장해 같은 사용자로 집계한다
const MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID as
  string | undefined;
const CLIENT_ID_KEY = "muffin:gaClientId";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function getAppClientId() {
  try {
    const saved = localStorage.getItem(CLIENT_ID_KEY);
    if (saved) return saved;
    const created = `${Math.floor(Math.random() * 2 ** 31)}.${Math.floor(Date.now() / 1000)}`;
    localStorage.setItem(CLIENT_ID_KEY, created);
    return created;
  } catch {
    return undefined;
  }
}

export function initAnalytics() {
  if (!MEASUREMENT_ID || typeof window === "undefined" || window.gtag) return;

  window.dataLayer = window.dataLayer ?? [];
  window.gtag = function gtag() {
    // gtag.js는 배열이 아닌 arguments 객체를 받아야 동작한다
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer?.push(arguments);
  };
  window.gtag("js", new Date());

  const isNativeApp = Capacitor.isNativePlatform();
  const appPlatform = isNativeApp ? Capacitor.getPlatform() : "web";
  // config 값은 page_view에만 붙을 수 있어, 모든 이벤트에 붙도록 set으로도 넣는다 (#337)
  window.gtag("set", { app_platform: appPlatform });
  window.gtag("config", MEASUREMENT_ID, {
    // 앱/웹 구분용 (GA4 맞춤 측정기준으로 등록해 사용)
    app_platform: appPlatform,
    ...(isNativeApp
      ? { client_storage: "none", client_id: getAppClientId() }
      : {}),
  });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(MEASUREMENT_ID)}`;
  document.head.appendChild(script);
}

export function trackEvent(name: string, params?: Record<string, unknown>) {
  window.gtag?.("event", name, params);
}

// 소셜 로그인 성공: 처음 가입이면 sign_up, 기존 회원이면 login (GA4 권장 이벤트)
export function trackAuth(
  provider: AuthProvider,
  entryRoute: "/home" | "/onboarding",
) {
  trackEvent(entryRoute === "/onboarding" ? "sign_up" : "login", {
    method: provider,
  });
}

// ── 주요 행동 이벤트 (#337) ──────────────────────────────
// 이름·매개변수를 한곳에 모아 오타를 막는다. 닉네임 같은 개인정보는 보내지 않는다.
// 매개변수를 GA 보고서에서 보려면 관리 > 맞춤 정의에 이벤트 범위로 등록해야 한다.
type AnalyticsEvents = {
  // 가입 퍼널
  intro_slide_view: { slide: number };
  auth_sheet_open: { mode: "signup" | "login"; source: "intro" | "start" };
  auth_provider_click: {
    mode: "signup" | "login";
    method: AuthProvider;
    available: boolean; // 웹에서 앱 전용 로그인(카카오·애플)을 누르면 false
  };
  onboarding_step: { step: string };
  onboarding_complete: { muffin_type: string };
  // 홈
  home_quiz_banner_click: undefined;
  briefing_card_click: { source: "home" | "news" };
  settlement_popup_view: { result: "profit" | "loss" | "even" };
  settlement_popup_click: { target: "briefing" | "detail" };
  // 뉴스·브리핑
  briefing_view: { briefing_date: string };
  news_view: { news_id: number; category: string };
  news_scrap: { news_id: number; scrapped: boolean };
  term_view: { term_id: number };
  term_save: { term_id: number; saved: boolean };
  sector_predict: { news_id: number; sector: string; correct: boolean };
  news_flow_cta_click: { target: "quiz" | "invest" };
  // 퀴즈
  quiz_start: { resume: boolean };
  quiz_answer: { question_order: number; correct: boolean };
  quiz_complete: { correct_count: number; total: number; reward: number };
  quiz_go_invest_click: undefined;
  // 모의투자
  invest_confirm: { is_edit: boolean; amount: number; sector_count: number };
  // 설정·마이
  notification_setting_change: { setting: string; enabled: boolean };
  nickname_change: undefined;
  logout: undefined;
  account_delete: undefined;
  customer_inquiry_click: undefined;
};

export function track<K extends keyof AnalyticsEvents>(
  name: K,
  ...params: AnalyticsEvents[K] extends undefined ? [] : [AnalyticsEvents[K]]
) {
  trackEvent(name, params[0]);
}

// 사용자 속성: 머핀 캐릭터 타입으로 사용자군을 나눠 본다 (관리 > 맞춤 정의에 사용자 범위로 등록)
export function setAnalyticsUserProperties(properties: {
  muffin_type?: string;
}) {
  window.gtag?.("set", "user_properties", properties);
}
