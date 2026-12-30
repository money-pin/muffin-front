import Button from "@/components/common/Button";
import chevronRightIcon from "@/assets/icon-24px/chevron-right-thin.svg";
import newsIcon from "@/assets/onboarding/feature-news.svg";
import coinsIcon from "@/assets/onboarding/feature-coins.svg";
import clockIcon from "@/assets/onboarding/feature-clock.svg";

interface FeatureStepProps {
  onNext: () => void;
}

interface Feature {
  iconSrc: string;
  // Figma 실측 크기 (뉴스 40×56, 코인 56, 시계 40)
  iconClass: string;
  label: string;
}

// 아이콘은 Figma 놀이터 시안 SVG 원본 사용 (입체 스타일, #375)
const FEATURES: Feature[] = [
  { iconSrc: newsIcon, iconClass: "h-14 w-10", label: "뉴스 읽기" },
  { iconSrc: coinsIcon, iconClass: "h-14 w-14", label: "투자하기" },
  { iconSrc: clockIcon, iconClass: "h-10 w-10", label: "오전 10시 확인" },
];

export default function FeatureStep({ onNext }: FeatureStepProps) {
  return (
    <div className="flex flex-1 flex-col px-5 pb-[max(32px,var(--safe-bottom))]">
      <div className="flex flex-1 flex-col items-center justify-center gap-[52px]">
        <div className="flex items-center justify-center gap-4">
          {FEATURES.map((feature, i) => (
            <div key={feature.label} className="flex items-center gap-4">
              <div className="flex flex-col items-center gap-2">
                <div className="flex h-[68px] w-[68px] items-center justify-center rounded-[16px]">
                  <img
                    src={feature.iconSrc}
                    alt=""
                    aria-hidden="true"
                    className={`${feature.iconClass} object-contain`}
                    draggable={false}
                  />
                </div>
                <span className="text-body-14-bd text-neutral-1000 whitespace-nowrap">
                  {feature.label}
                </span>
              </div>
              {i < FEATURES.length - 1 && (
                <img
                  src={chevronRightIcon}
                  alt=""
                  aria-hidden="true"
                  className="h-6 w-6"
                  draggable={false}
                />
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-col items-center gap-4 text-center">
          <h2 className="text-heading-20-bd text-neutral-1000">
            오늘 사고 내일 아침 확인해요!
          </h2>
          <p className="text-body-16-md-tighter leading-[1.6] text-neutral-600">
            오늘 뉴스 보고 투자하면
            <br />
            <span className="text-body-16-bd-tighter text-primary">
              다음 날 아침 10시
            </span>
            에 결과가 배달돼요
          </p>
        </div>
      </div>

      <Button onClick={onNext}>다음</Button>
    </div>
  );
}
