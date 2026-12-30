import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const source = await readFile(
  new URL("../src/lib/ageCheck.ts", import.meta.url),
  "utf8",
);
const exports = {};
vm.runInNewContext(
  ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText,
  { exports, Date },
);
const { formatBirthDateInput, parseBirthDate, isOldEnough } = exports;
const today = new Date(2026, 11, 30);

test("생년월일 입력에 점을 자동으로 넣는다", () => {
  assert.equal(formatBirthDateInput("2012"), "2012");
  assert.equal(formatBirthDateInput("20121"), "2012.1");
  assert.equal(formatBirthDateInput("20121230"), "2012.12.30");
  assert.equal(formatBirthDateInput("2012.12.30.9"), "2012.12.30");
});

test("없는 날짜와 미래 날짜는 거른다", () => {
  assert.equal(parseBirthDate("2011.02.30", today), null);
  assert.equal(parseBirthDate("2027.01.01", today), null);
  assert.equal(parseBirthDate("1899.12.31", today), null);
  assert.deepEqual(
    { ...parseBirthDate("2012.12.30", today) },
    { year: 2012, month: 12, day: 30 },
  );
});

test("만 14세 생일 당일부터 통과한다", () => {
  assert.equal(isOldEnough(parseBirthDate("2012.12.30", today), today), true);
  assert.equal(isOldEnough(parseBirthDate("2012.12.31", today), today), false);
  assert.equal(isOldEnough(parseBirthDate("2013.01.01", today), today), false);
  assert.equal(isOldEnough(parseBirthDate("1990.05.05", today), today), true);
});
