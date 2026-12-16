import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const source = await readFile(
  new URL(
    "../src/pages/invest/trade/components/InvestConfirmBottomSheet.tsx",
    import.meta.url,
  ),
  "utf8",
);
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2023,
    jsx: ts.JsxEmit.ReactJSX,
  },
}).outputText;
const jsx = (type, props) => ({ type, props });
const exports = {};
const BottomSheet = () => null;
vm.runInNewContext(compiled, {
  exports,
  require: (id) => {
    if (id === "react/jsx-runtime") return { jsx, jsxs: jsx };
    if (id === "@/components/common/BottomSheet")
      return { __esModule: true, default: BottomSheet };
    if (id === "@/pages/invest/utils/profitFormat")
      return { formatNumber: (value) => value.toLocaleString("ko-KR") };
    throw new Error(id);
  },
});

const flatten = (node) => {
  if (Array.isArray(node)) return node.flatMap(flatten);
  if (!node || typeof node !== "object") return [];
  return [node, ...flatten(node.props?.children)];
};
const textOf = (node) => {
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (typeof node === "string" || typeof node === "number") return String(node);
  return node?.props ? textOf(node.props.children) : "";
};
const render = (count, overrides = {}) =>
  exports.default({
    isOpen: true,
    items: Array.from({ length: count }, (_, index) => ({
      assetId: `asset-${index}`,
      name: `투자 항목 ${index + 1}`,
      icon: `/icons/asset-${index}.svg`,
      amount: 100000,
      percentage: 10,
    })),
    totalAmount: count * 100000,
    onClose: () => {},
    onConfirm: () => {},
    ...overrides,
  });

for (const count of [0, 1, 4, 12]) {
  test(`${count} investment items: only the list scrolls, not the summary/actions`, () => {
    const sheet = render(count);
    assert.equal(sheet.type, BottomSheet);
    const nodes = flatten(sheet);
    const scrollAreas = nodes.filter((node) =>
      /overflow-y-(auto|scroll)/.test(node.props.className ?? ""),
    );
    assert.equal(scrollAreas.length, 1);
    const list = scrollAreas[0];
    assert.equal(list.props.role, "region");
    assert.equal(list.props["aria-label"], "선택한 투자 항목");
    assert.equal(list.props.tabIndex, 0);
    assert.match(list.props.className, /min-h-0/);
    assert.match(list.props.className, /touch-pan-y/);
    assert.match(list.props.className, /overscroll-contain/);
    assert.ok(list.props.className.includes("[scrollbar-width:none]"));
    assert.ok(list.props.className.includes("[&::-webkit-scrollbar]:hidden"));
    assert.equal(
      flatten(list).filter((node) => node.type === "img").length,
      count,
    );
    assert.ok(!textOf(list).includes("총 투자 금액"));
    assert.ok(!textOf(list).includes("구매 확정하기"));
    assert.ok(!textOf(list).includes("오늘의 투자를 확정할까요?"));
    const container = sheet.props.children;
    assert.match(
      container.props.className,
      /max-h-\[calc\(100dvh-var\(--safe-top\)-36px\)\]/,
    );
    assert.match(container.props.className, /var\(--safe-bottom\)/);
    const children = container.props.children;
    for (const fixed of [children[0], children[2], children[3]])
      assert.match(fixed.props.className, /shrink-0/);
    assert.ok(
      textOf(children[2]).includes((count * 100000).toLocaleString("ko-KR")),
    );
  });
}

test("cancel/confirm callbacks and submitting locks are preserved", () => {
  let cancelled = 0;
  let confirmed = 0;
  const callbacks = {
    onClose: () => cancelled++,
    onConfirm: () => confirmed++,
  };
  const buttons = flatten(render(12, callbacks)).filter(
    (node) => node.type === "button",
  );
  buttons[0].props.onClick();
  buttons[1].props.onClick();
  assert.equal(cancelled, 1);
  assert.equal(confirmed, 1);
  for (const button of flatten(render(12, { isSubmitting: true })).filter(
    (node) => node.type === "button",
  ))
    assert.equal(button.props.disabled, true);
});
