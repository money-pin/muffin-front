import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

async function loadComponent(path, imports = {}) {
  const source = await readFile(new URL(`../${path}`, import.meta.url), "utf8");
  const code = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  const exports = {};
  new Function("exports", "require", code)(exports, (id) => {
    if (id === "react/jsx-runtime") {
      const jsx = (type, props) =>
        typeof type === "function" ? type(props) : { type, props };
      return { jsx, jsxs: jsx };
    }
    if (id === "react-router-dom") return { Link: "Link" };
    if (id === "@/lib/analytics") return { track: () => {} };
    if (id in imports) return { __esModule: true, default: imports[id] };
    throw new Error(`Unexpected import: ${id}`);
  });
  return exports.default;
}

const Badge = await loadComponent("src/components/common/Badge.tsx");
const BriefingCategoryChip = await loadComponent(
  "src/components/briefing/BriefingCategoryChip.tsx",
  { "@/components/common/Badge": Badge },
);
const chipImport = {
  "@/components/briefing/BriefingCategoryChip": BriefingCategoryChip,
};
const TodayBriefingCard = await loadComponent(
  "src/pages/news/components/TodayBriefingCard.tsx",
  chipImport,
);
const BriefingIssueCard = await loadComponent(
  "src/pages/briefing/components/BriefingIssueCard.tsx",
  chipImport,
);

function nodes(tree) {
  if (Array.isArray(tree)) return tree.flatMap(nodes);
  if (!tree || typeof tree !== "object") return [];
  return [tree, ...nodes(tree.props?.children)];
}
const chips = (tree) =>
  nodes(tree).filter(
    (node) =>
      node.type === "span" && node.props.className?.includes("h-[22px]"),
  );
const issue = (overrides = {}) => ({
  order: 1,
  title: "전월세 소식",
  summary: "요약",
  impactLine: "영향",
  categoryName: "부동산",
  sectors: [],
  newsId: 123,
  articleAvailable: true,
  ...overrides,
});
const card = (item) =>
  TodayBriefingCard({
    source: "news",
    briefing: { headline: "오늘의 소식", issues: [item] },
  });

for (const categoryName of ["부동산", "생활", "경제"]) {
  test(`both briefing cards display ${categoryName} without investment sectors`, () => {
    const item = issue({ categoryName });
    assert.deepEqual(
      chips(card(item)).map((node) => node.props.children),
      [categoryName],
    );
    assert.deepEqual(
      chips(BriefingIssueCard({ issue: item })).map(
        (node) => node.props.children,
      ),
      [categoryName],
    );
  });
}

test("category takes precedence over sectors and detail shows only one chip", () => {
  const item = issue({
    sectors: [
      { sectorCode: "GOLD", sectorName: "금" },
      { sectorCode: "USD", sectorName: "달러" },
    ],
  });
  assert.deepEqual(
    chips(card(item)).map((node) => node.props.children),
    ["부동산"],
  );
  assert.deepEqual(
    chips(BriefingIssueCard({ issue: item })).map(
      (node) => node.props.children,
    ),
    ["부동산"],
  );
});

test("null category hides chips in both cards even if sectors remain", () => {
  const item = issue({
    categoryName: null,
    sectors: [{ sectorCode: "GOLD", sectorName: "금" }],
  });
  assert.equal(chips(card(item)).length, 0);
  assert.equal(chips(BriefingIssueCard({ issue: item })).length, 0);
});

test("both cards work after the server removes sectors", () => {
  const item = issue();
  delete item.sectors;
  assert.equal(chips(card(item))[0].props.children, "부동산");
  assert.equal(
    chips(BriefingIssueCard({ issue: item }))[0].props.children,
    "부동산",
  );
  item.categoryName = null;
  assert.equal(chips(card(item)).length, 0);
  assert.equal(chips(BriefingIssueCard({ issue: item })).length, 0);
});

test("null category with no sectors hides chips without hiding content", () => {
  const item = issue({ categoryName: null });
  assert.equal(chips(card(item)).length, 0);
  const detail = BriefingIssueCard({ issue: item });
  assert.equal(chips(detail).length, 0);
  assert.ok(nodes(detail).some((node) => node.props.children === item.summary));
  assert.ok(nodes(detail).some((node) => node.props.to === "/news/123"));
});

test("deleted article has no detail chip or news link", () => {
  const detail = BriefingIssueCard({
    issue: issue({ categoryName: null, newsId: null, articleAvailable: false }),
  });
  assert.equal(chips(detail).length, 0);
  assert.ok(!nodes(detail).some((node) => node.type === "Link"));
});

test("both briefing chips use orange while preserving existing dimensions", () => {
  const item = issue();
  assert.match(chips(card(item))[0].props.className, /bg-secondary-100/);
  assert.match(chips(card(item))[0].props.className, /min-w-\[45px\]/);
  assert.match(
    chips(BriefingIssueCard({ issue: item }))[0].props.className,
    /bg-secondary-100/,
  );
  assert.match(
    chips(BriefingIssueCard({ issue: item }))[0].props.className,
    /min-w-\[26px\]/,
  );
  for (const tree of [card(item), BriefingIssueCard({ issue: item })]) {
    const className = chips(tree)[0].props.className;
    assert.match(className, /text-primary/);
    assert.doesNotMatch(className, /bg-neutral-50|text-neutral-700/);
  }
});
