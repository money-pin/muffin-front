import Badge from "@/components/common/Badge";

interface BriefingCategoryChipProps {
  categoryName: string | null;
  appearance?: "summary" | "detail";
}

// 두 브리핑 화면은 카테고리만 표시하고, 값이 없으면 섹터로 대체하지 않는다.
export default function BriefingCategoryChip({
  categoryName,
  appearance = "summary",
}: BriefingCategoryChipProps) {
  if (!categoryName) return null;

  return (
    <Badge
      size="label"
      variant={appearance === "summary" ? "orange" : "gray"}
      className={
        appearance === "summary" ? "min-w-[45px] px-1.5" : "min-w-[26px] px-2"
      }
    >
      {categoryName}
    </Badge>
  );
}
