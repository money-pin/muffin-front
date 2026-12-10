// 자동재생이 막혔을 때 다시 재생을 시도할 사용자 동작.
// iOS는 터치가 끝날 때(touchend)·클릭 안에서 부른 play()만 사용자 동작으로 인정한다 (#361)
const GESTURE_EVENTS = ["touchend", "click"] as const;

// 화면 밖·백그라운드에서는 장식용 영상 디코딩을 멈추고, 다시 보이면 재개한다.
export function manageVideoPlayback(video: HTMLVideoElement) {
  let visible = typeof IntersectionObserver === "undefined";
  let disposed = false;
  let waitingForGesture = false;

  const stopWaitingForGesture = () => {
    if (!waitingForGesture) return;
    waitingForGesture = false;
    for (const name of GESTURE_EVENTS)
      document.removeEventListener(name, onGesture, true);
  };
  // iOS 저전력 모드 등으로 자동재생이 거부되면, 화면을 처음 터치할 때 한 번 더 재생한다.
  const waitForGesture = () => {
    if (waitingForGesture || disposed) return;
    waitingForGesture = true;
    for (const name of GESTURE_EVENTS)
      document.addEventListener(name, onGesture, true);
  };
  function onGesture() {
    stopWaitingForGesture();
    sync();
  }

  const sync = () => {
    if (disposed) return;
    if (!visible || document.hidden) {
      video.pause();
      return;
    }
    // 자동재생 거부는 화면 오류로 전파하지 않는다. 그동안은 첫 장면(poster)이 보인다.
    void video.play().catch(waitForGesture);
  };
  const observer =
    typeof IntersectionObserver === "undefined"
      ? undefined
      : new IntersectionObserver((entries) => {
          const entry = entries.find((item) => item.target === video);
          if (!entry) return;
          visible = entry.isIntersecting;
          sync();
        });
  observer?.observe(video);
  document.addEventListener("visibilitychange", sync);
  sync();
  return () => {
    disposed = true;
    stopWaitingForGesture();
    observer?.disconnect();
    document.removeEventListener("visibilitychange", sync);
    video.pause();
  };
}
