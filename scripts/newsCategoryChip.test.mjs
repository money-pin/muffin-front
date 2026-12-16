import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

const source = await readFile(
  new URL("../src/components/common/Badge.tsx", import.meta.url),
  "utf8",
);
const code = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;
const exports = {};
new Function("exports", "require", code)(exports, (id) => {
  assert.equal(id, "react/jsx-runtime");
  return { jsx: (type, props) => ({ type, props }) };
});

test("news category chips stay 45 by 22 for both two- and three-character labels", () => {
  let expectedClasses;
  for (const label of ["경제", "증권", "사회", "세계", "부동산"]) {
    const chip = exports.default({
      size: "newsCategory",
      variant: "orange",
      children: label,
    });
    assert.equal(chip.props.children, label);
    const classes = chip.props.className;
    assert.match(classes, /\bw-\[45px\]/);
    assert.match(classes, /\bh-\[22px\]/);
    assert.match(classes, /shrink-0/);
    assert.match(classes, /whitespace-nowrap/);
    assert.match(classes, /text-caption-12-md-tighter/);
    assert.match(classes, /bg-secondary-100/);
    assert.match(classes, /rounded-\[4px\]/);
    assert.ok(!/(?:^|\s)p[xy]-/.test(classes));
    if (expectedClasses) assert.equal(classes, expectedClasses);
    expectedClasses = classes;
  }
});

test("default, profit and ranking badge sizes are unchanged", () => {
  const render = (size) =>
    exports.default({ size, children: "test" }).props.className;
  assert.match(render(undefined), /px-2 py-0\.5 text-caption-12-md-tighter/);
  assert.match(
    render("md"),
    /h-\[22px\] gap-1 pl-1\.5 pr-1 py-1 text-caption-12-bd/,
  );
  assert.match(render("category"), /h-6 px-2 py-1 text-caption-12-bd/);
  for (const size of [undefined, "md", "category"])
    assert.ok(!render(size).includes("w-[45px]"));
});

test("news cards explicitly use the dedicated category-chip size", async () => {
  const card = await readFile(
    new URL("../src/pages/news/components/NewsCard.tsx", import.meta.url),
    "utf8",
  );
  assert.match(
    card,
    /<Badge variant="orange" size="newsCategory">\s*\{displayCategoryName\}/,
  );
});
