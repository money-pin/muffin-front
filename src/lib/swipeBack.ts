// 화면을 오른쪽으로 밀어서 뒤로 가는 제스처 판단 규칙 (#402)

// 손가락이 이만큼(px) 움직이기 전에는 가로·세로를 정하지 않는다
export const SWIPE_AXIS_THRESHOLD = 10;
// 화면 너비의 이 비율 이상 밀면 뒤로 간다
export const SWIPE_COMPLETE_RATIO = 0.3;
// 짧게 밀어도 이 속도(px/ms) 이상으로 튕기면 뒤로 간다
export const SWIPE_FLICK_VELOCITY = 0.5;
export const SWIPE_FLICK_MIN_DISTANCE = 30;

export type SwipeAxis = "pending" | "back" | "none";

// 오른쪽으로, 세로보다 가로로 더 많이 움직였을 때만 뒤로 가기 제스처로 본다.
// 세로 스크롤이나 왼쪽으로 미는 동작은 그대로 둔다.
export function getSwipeAxis(dx: number, dy: number): SwipeAxis {
  if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_AXIS_THRESHOLD) {
    return "pending";
  }
  return dx > 0 && Math.abs(dx) > Math.abs(dy) ? "back" : "none";
}

export function shouldCompleteSwipe(
  dx: number,
  width: number,
  velocity: number,
): boolean {
  if (dx >= width * SWIPE_COMPLETE_RATIO) return true;
  return velocity >= SWIPE_FLICK_VELOCITY && dx >= SWIPE_FLICK_MIN_DISTANCE;
}
