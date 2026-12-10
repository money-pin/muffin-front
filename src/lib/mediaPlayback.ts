// 화면 밖·백그라운드에서는 장식용 영상 디코딩을 멈추고, 다시 보이면 재개한다.
export function manageVideoPlayback(video: HTMLVideoElement) {
  let visible = typeof IntersectionObserver === "undefined";
  let disposed = false;
  const sync = () => {
    if (disposed) return;
    if (!visible || document.hidden) {
      video.pause();
      return;
    }
    // iOS 저전력 모드 등의 자동 재생 거부는 화면 오류로 전파하지 않는다.
    void video.play().catch(() => {});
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
    observer?.disconnect();
    document.removeEventListener("visibilitychange", sync);
    video.pause();
  };
}
