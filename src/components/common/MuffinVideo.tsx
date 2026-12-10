import { useEffect, useRef } from "react";
import { VIDEO_POSTERS } from "@/lib/characterVideos";
import { manageVideoPlayback } from "@/lib/mediaPlayback";

interface MuffinVideoProps {
  src: string;
  className?: string;
  ariaLabel?: string;
}

// 머핀 캐릭터 mp4 애니메이션.
// - iOS 자동재생 조건: muted + playsInline 필수 (없으면 재생 안 되거나 전체화면으로 뜸)
// - mp4는 투명 배경이 없다. 영상 배경은 모두 순수 흰색(#FFFFFF)으로 맞춰 두었고 (#335),
//   곱하기(multiply)로 섞어 흰 배경·그라데이션 배경 어디서든 네모가 보이지 않게 한다 (#333)
// - iOS 저전력 모드는 자동재생을 막고 기본 재생 버튼을 띄운다. 버튼은 숨기고(.muffin-video),
//   첫 장면(poster)을 정지 화면으로 보여준 뒤 첫 터치 때 다시 재생한다 (#361)
export default function MuffinVideo({
  src,
  className = "",
  ariaLabel = "머핀 캐릭터 애니메이션",
}: MuffinVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = videoRef.current;
    if (video) return manageVideoPlayback(video);
  }, [src]);
  return (
    <video
      ref={videoRef}
      src={src}
      poster={VIDEO_POSTERS[src]}
      preload="metadata"
      autoPlay
      loop
      muted
      playsInline
      aria-label={ariaLabel}
      className={`muffin-video mix-blend-multiply ${className}`}
    />
  );
}
