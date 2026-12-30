import { useEffect } from "react";
import { Outlet, useMatches, useSearchParams } from "react-router-dom";
import { setRouteSwipeBack } from "@/lib/nativeSwipeBack";
import {
  setStatusBarTextStyle,
  type StatusBarTextStyle,
} from "@/lib/statusBarStyle";
import ScrollToTop from "@/routes/ScrollToTop";

// 라우트 handle로 화면별 Safe Area 처리 방식을 지정한다 (#271)
// - fullBleed: 상태바 영역까지 직접 그리는 화면 (Figma 좌표가 상태바를 포함). 상단 여백 없음
// - statusBarBg: 상태바 뒤 배경색. 기본은 흰색이고, 화면 배경이 다르면 맞춘다
// - statusBarText: 상태바 글자색. 어두운 배경이면 "light"로 흰 글자를 쓴다 (iOS 앱)
export interface SafeAreaHandle {
  fullBleed?: boolean;
  fitViewport?: boolean;
  statusBarBg?: string;
  statusBarText?: StatusBarTextStyle;
  // 뒤로 가기 버튼이 이전 화면으로 돌아가는 화면에서 iOS 밀어서 뒤로 가기를 켠다 (#406)
  swipeBack?: boolean;
}

function useSafeAreaHandle(): SafeAreaHandle {
  const matches = useMatches();
  for (let index = matches.length - 1; index >= 0; index -= 1) {
    const handle = matches[index].handle as SafeAreaHandle | undefined;
    if (
      handle?.fullBleed !== undefined ||
      handle?.statusBarBg ||
      handle?.fitViewport !== undefined
    )
      return handle;
  }
  return {};
}

function MobileLayout() {
  const {
    fullBleed = false,
    fitViewport = false,
    statusBarBg = "var(--color-neutral-0)",
    statusBarText = "default",
  } = useSafeAreaHandle();

  useEffect(() => {
    setStatusBarTextStyle(statusBarText);
  }, [statusBarText]);

  // 화면별 handle.swipeBack은 다른 Safe Area 값과 따로 찾는다
  const matches = useMatches();
  const routeSwipeBack = matches.some(
    (match) => (match.handle as SafeAreaHandle | undefined)?.swipeBack,
  );
  // 알림으로 들어온 화면은 뒤로 가기 버튼이 뉴스 탭으로 가므로 밀기를 끈다
  const [searchParams] = useSearchParams();
  const fromNotification = searchParams.get("from") === "notification";
  const swipeBack = routeSwipeBack && !fromNotification;

  useEffect(() => {
    setRouteSwipeBack(swipeBack);
  }, [swipeBack]);

  return (
    <div
      className={`min-h-dvh bg-white ${fullBleed ? "" : "pt-[var(--safe-top)]"}`}
    >
      <ScrollToTop />
      {/* iOS 앱에서 스크롤된 내용이 상태바 뒤로 비치지 않게 가린다. 웹에서는 높이 0 */}
      {!fullBleed && (
        <div
          aria-hidden="true"
          style={{ backgroundColor: statusBarBg }}
          className="fixed top-0 left-1/2 z-40 h-[var(--safe-top)] w-full max-w-[var(--max-width-app)] -translate-x-1/2"
        />
      )}
      <div
        className={`mx-auto w-full max-w-[var(--max-width-app)] bg-white ${fitViewport && !fullBleed ? "min-h-[calc(100dvh-var(--safe-top))]" : "min-h-dvh"}`}
      >
        <Outlet />
      </div>
    </div>
  );
}

export default MobileLayout;
