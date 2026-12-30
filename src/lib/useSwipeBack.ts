import { useEffect, useRef, type RefObject } from "react";
import { getSwipeAxis, shouldCompleteSwipe, type SwipeAxis } from "./swipeBack";

const ANIMATION_MS = 200;

// 화면을 손가락으로 오른쪽으로 밀면 따라 움직이다가, 충분히 밀면 뒤로 간다 (#402).
// 바텀시트처럼 포털로 뜨는 요소는 이 화면 DOM 밖이라 제스처가 잡히지 않는다.
export function useSwipeBack(
  targetRef: RefObject<HTMLElement | null>,
  onBack: () => void,
  enabled = true,
) {
  const onBackRef = useRef(onBack);
  useEffect(() => {
    onBackRef.current = onBack;
  }, [onBack]);

  useEffect(() => {
    const element = targetRef.current;
    if (!element || !enabled) return;

    let start: { x: number; y: number } | null = null;
    let axis: SwipeAxis = "pending";
    let dx = 0;
    let lastX = 0;
    let lastTime = 0;
    let velocity = 0;
    let busy = false;
    const timers: number[] = [];

    const clearStyle = () => {
      element.style.transition = "";
      element.style.transform = "";
      element.style.willChange = "";
    };

    const animateTo = (x: number, done: () => void) => {
      element.style.transition = `transform ${ANIMATION_MS}ms ease-out`;
      element.style.transform = `translate3d(${x}px, 0, 0)`;
      timers.push(window.setTimeout(done, ANIMATION_MS));
    };

    const handleStart = (event: TouchEvent) => {
      if (busy || event.touches.length !== 1) {
        start = null;
        return;
      }
      const touch = event.touches[0];
      start = { x: touch.clientX, y: touch.clientY };
      axis = "pending";
      dx = 0;
      velocity = 0;
      lastX = touch.clientX;
      lastTime = event.timeStamp;
    };

    const handleMove = (event: TouchEvent) => {
      if (!start || event.touches.length !== 1) return;
      const touch = event.touches[0];
      const moveX = touch.clientX - start.x;

      if (axis === "pending") {
        axis = getSwipeAxis(moveX, touch.clientY - start.y);
        if (axis === "back") element.style.willChange = "transform";
      }
      if (axis !== "back") return;

      // 가로로 미는 동안에는 세로 스크롤이 같이 움직이지 않게 한다
      event.preventDefault();
      dx = Math.max(0, moveX);
      const elapsed = event.timeStamp - lastTime;
      if (elapsed > 0) velocity = (touch.clientX - lastX) / elapsed;
      lastX = touch.clientX;
      lastTime = event.timeStamp;
      element.style.transform = `translate3d(${dx}px, 0, 0)`;
    };

    const handleEnd = () => {
      if (!start) return;
      start = null;
      if (axis !== "back") return;

      busy = true;
      const width = element.getBoundingClientRect().width || window.innerWidth;
      if (shouldCompleteSwipe(dx, width, velocity)) {
        animateTo(width, () => {
          onBackRef.current();
          // 돌아갈 기록이 없어 화면이 그대로 남으면 제자리로 되돌린다
          timers.push(
            window.setTimeout(() => {
              busy = false;
              clearStyle();
            }, 300),
          );
        });
      } else {
        animateTo(0, () => {
          busy = false;
          clearStyle();
        });
      }
    };

    element.addEventListener("touchstart", handleStart, { passive: true });
    element.addEventListener("touchmove", handleMove, { passive: false });
    element.addEventListener("touchend", handleEnd);
    element.addEventListener("touchcancel", handleEnd);

    return () => {
      element.removeEventListener("touchstart", handleStart);
      element.removeEventListener("touchmove", handleMove);
      element.removeEventListener("touchend", handleEnd);
      element.removeEventListener("touchcancel", handleEnd);
      timers.forEach((timer) => window.clearTimeout(timer));
      clearStyle();
    };
  }, [targetRef, enabled]);
}
