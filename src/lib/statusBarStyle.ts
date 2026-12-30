import { Capacitor, registerPlugin } from "@capacitor/core";

// iOS 상태바(시간·배터리) 글자색. light는 흰 글자, default는 시스템 기본(라이트 모드에서 검은 글자).
export type StatusBarTextStyle = "light" | "default";

interface MuffinStatusBarPlugin {
  setStyle: (options: { style: StatusBarTextStyle }) => Promise<void>;
}

const MuffinStatusBar =
  registerPlugin<MuffinStatusBarPlugin>("MuffinStatusBar");

// 앱의 네이티브 플러그인(ios/App/App/SceneDelegate.swift)이 있을 때만 바꾼다.
// 웹이나 플러그인이 없는 이전 빌드에서는 아무것도 하지 않는다.
export function setStatusBarTextStyle(style: StatusBarTextStyle) {
  if (
    !Capacitor.isNativePlatform() ||
    !Capacitor.isPluginAvailable("MuffinStatusBar")
  ) {
    return;
  }
  MuffinStatusBar.setStyle({ style }).catch(() => {
    // 글자색을 못 바꿔도 화면 사용에는 문제가 없다
  });
}
