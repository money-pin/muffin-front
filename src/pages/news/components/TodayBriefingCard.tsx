import { Link } from "react-router-dom";
import BriefingCategoryChip from "@/components/briefing/BriefingCategoryChip";

import { track } from "@/lib/analytics";
import type { BriefingResponse } from "@/lib/briefingApi";

interface TodayBriefingCardProps {
  briefing: BriefingResponse;
  // 어느 화면의 카드인지 (GA 기록용, #337)
  source: "home" | "news";
}

// 뉴스 탭 상단 "오늘의 브리핑" 카드 (Figma 런칭 전 수정 > 뉴스)
// 오늘의 한 줄 + 이슈 3개. 누르면 브리핑 화면으로 이동한다.
// 상세 브리핑과 동일하게 뉴스 카테고리만 칩에 표시한다.
export default function TodayBriefingCard({
  briefing,
  source,
}: TodayBriefingCardProps) {
  return (
    <Link
      to="/briefing"
      onClick={() => track("briefing_card_click", { source })}
      className="bg-neutral-0 flex w-full flex-col gap-4 rounded-[16px] border border-neutral-100 p-5"
    >
      <p className="text-body-16-md-tighter line-clamp-2 leading-[1.35] break-keep text-neutral-900">
        {briefing.headline}
      </p>
      <ul className="flex flex-col gap-3">
        {briefing.issues.map((issue) => (
          <li key={issue.order} className="flex items-center gap-1">
            <BriefingCategoryChip categoryName={issue.categoryName} />
            <span className="text-body-14-rg min-w-0 flex-1 truncate text-neutral-700">
              {issue.title}
            </span>
          </li>
        ))}
      </ul>
    </Link>
  );
}
