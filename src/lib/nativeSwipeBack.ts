import { useEffect } from "react";
import { Capacitor, registerPlugin } from "@capacitor/core";

// iOS 기본 "왼쪽 끝에서 밀어서 뒤로 가기" (#406).
// 미는 동안 돌아갈 이전 화면이 보이고, 끝까지 밀면 history.back()과 같다.
// 라우트 handle의 swipeBack으로 켜고, 버튼 동작이 history.back()과 다른 상태에서는
// useBlockSwipeBack으로 잠시 끈다.

interface MuffinSwipeBackPlugin {
  setEnabled: (options: { enabled: boolean }) => Promise<void>;
}

const MuffinSwipeBack =
  registerPlugin<MuffinSwipeBackPlugin>("MuffinSwipeBack");

let routeEnabled = false;
let blockCount = 0;
let applied: boolean | null = null;

function apply() {
  const enabled = routeEnabled && blockCount === 0;
  if (enabled === applied) return;
  applied = enabled;
  if (
    !Capacitor.isNativePlatform() ||
    !Capacitor.isPluginAvailable("MuffinSwipeBack")
  ) {
    return;
  }
  MuffinSwipeBack.setEnabled({ enabled }).catch(() => {
    // 제스처를 못 바꿔도 뒤로 가기 버튼은 그대로 쓸 수 있다
  });
}

export function setRouteSwipeBack(enabled: boolean) {
  routeEnabled = enabled;
  apply();
}

// blocked가 true인 동안 밀어서 뒤로 가기를 끈다 (바텀시트, 화면 안 상세 보기 등)
export function useBlockSwipeBack(blocked: boolean) {
  useEffect(() => {
    if (!blocked) return;
    blockCount += 1;
    apply();
    return () => {
      blockCount -= 1;
      apply();
    };
  }, [blocked]);
}
