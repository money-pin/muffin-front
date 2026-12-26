import walletIcon from "@/assets/icon-28px/wallet.svg";
import { formatNumber } from "@/pages/invest/utils/profitFormat";

interface InvestBudgetCardProps {
  totalBudget: number;
  remainingBudget: number;
}

function InvestBudgetCard({
  totalBudget,
  remainingBudget,
}: InvestBudgetCardProps) {
  const progressPercent =
    totalBudget > 0 &&
    Number.isFinite(totalBudget) &&
    Number.isFinite(remainingBudget)
      ? Math.max(0, Math.min(100, (remainingBudget / totalBudget) * 100))
      : 0;

  return (
    // 피그마 놀이터 디자인: 흰 카드 + 지갑 아이콘 제목 + 20px 막대 (#378)
    <section
      aria-label="오늘 남은 투자 예산"
      className="bg-neutral-0 flex w-full flex-col gap-3 rounded-2xl border border-neutral-100 p-4"
    >
      <div className="flex items-center gap-2">
        <img
          src={walletIcon}
          alt=""
          aria-hidden="true"
          className="size-7 shrink-0"
        />
        <h2 className="text-body-16-md leading-[1.6] tracking-[-0.4px] text-neutral-900">
          오늘 남은 투자 예산
        </h2>
      </div>

      <div className="flex flex-col gap-2">
        <div
          role="progressbar"
          aria-label="남은 투자 예산 비율"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPercent}
          className="h-5 w-full overflow-hidden rounded-full bg-neutral-50"
        >
          <div
            className="bg-primary h-full rounded-full transition-[width] duration-300 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-x-2 gap-y-1">
          <span className="text-caption-12-md shrink-0 whitespace-nowrap text-neutral-400">
            {formatNumber(totalBudget)}원 중
          </span>
          <strong className="text-heading-20-md shrink-0 whitespace-nowrap text-neutral-900">
            {formatNumber(remainingBudget)}원
          </strong>
        </div>
      </div>
    </section>
  );
}

export default InvestBudgetCard;
