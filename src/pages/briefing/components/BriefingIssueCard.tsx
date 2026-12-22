import { Link } from "react-router-dom";
import BriefingCategoryChip from "@/components/briefing/BriefingCategoryChip";

import type { BriefingIssue } from "@/lib/briefingApi";

interface BriefingIssueCardProps {
  issue: BriefingIssue;
}

// 브리핑 이슈 카드 (Figma 런칭 전 수정 > 브리핑)
// 제목 · 요약 · "그래서 나한테는?" · 뉴스 카테고리 칩 · [뉴스보기]
export default function BriefingIssueCard({ issue }: BriefingIssueCardProps) {
  const canOpenArticle = issue.articleAvailable && issue.newsId != null;

  return (
    <article className="bg-neutral-0 flex w-full flex-col items-end gap-1 rounded-[12px] border border-neutral-100 px-4 py-5">
      <div className="flex w-full flex-col gap-4">
        <h2 className="text-body-16-md flex w-full gap-1 tracking-[-0.4px] text-neutral-900">
          <span className="shrink-0">
            {String(issue.order).padStart(2, "0")}.
          </span>
          <span className="min-w-0 flex-1 break-keep">{issue.title}</span>
        </h2>

        <p className="text-body-16-rg-tighter px-1 py-1 leading-[1.5] break-keep text-neutral-700">
          {issue.summary}
        </p>

        <div className="flex w-full flex-col gap-3">
          {issue.impactLine && (
            <div className="bg-secondary-50 flex flex-col rounded-[12px] py-3.5 pr-4 pl-5">
              <p className="text-caption-12-bd leading-[1.3] text-[var(--color-invest-deposit)]">
                그래서 나한테는?
              </p>
              <p className="text-caption-12-md break-keep text-neutral-600">
                {issue.impactLine}
              </p>
            </div>
          )}

          {issue.categoryName && (
            <div className="flex flex-wrap items-center gap-2">
              <BriefingCategoryChip
                categoryName={issue.categoryName}
                appearance="detail"
              />
            </div>
          )}
        </div>
      </div>

      {canOpenArticle && (
        <Link
          to={`/news/${issue.newsId}`}
          className="text-caption-12-md text-primary underline"
        >
          뉴스보기
        </Link>
      )}
    </article>
  );
}
