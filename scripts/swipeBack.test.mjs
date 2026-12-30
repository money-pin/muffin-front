import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const exports = {};
vm.runInNewContext(
  ts.transpileModule(await read("src/lib/swipeBack.ts"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2023,
    },
  }).outputText,
  { exports },
);
const { getSwipeAxis, shouldCompleteSwipe } = exports;

test("조금 움직이면 방향을 아직 정하지 않는다", () => {
  assert.equal(getSwipeAxis(5, 3), "pending");
});

test("오른쪽 가로 이동만 뒤로 가기로 본다", () => {
  assert.equal(getSwipeAxis(30, 5), "back");
  assert.equal(getSwipeAxis(-30, 5), "none");
  assert.equal(getSwipeAxis(10, 40), "none");
});

test("화면의 30% 이상 밀거나 빠르게 튕기면 뒤로 간다", () => {
  assert.equal(shouldCompleteSwipe(120, 390, 0), true);
  assert.equal(shouldCompleteSwipe(60, 390, 0.1), false);
  assert.equal(shouldCompleteSwipe(60, 390, 0.8), true);
  assert.equal(shouldCompleteSwipe(20, 390, 2), false);
});

test("뉴스 상세는 밀어서 나가기와 검은 상태바를 쓴다", async () => {
  const page = await read("src/pages/news/NewsDetailPage.tsx");
  assert.match(
    page,
    /useSwipeBack\(pageRef, goBack, Boolean\(detail\) && !isTermSheetOpen\)/,
  );
  const router = await read("src/routes/router.tsx");
  assert.match(
    router,
    /path: "news\/:newsId",[\s\S]*?statusBarBg: "var\(--color-neutral-900\)",\s*statusBarText: "light"/,
  );
});
