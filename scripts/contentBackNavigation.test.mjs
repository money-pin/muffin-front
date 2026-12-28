import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const source = await read("src/lib/useContentBackNavigation.ts");
const code = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2023,
  },
}).outputText;

function setup(initialQuery = "") {
  let query = initialQuery;
  let previousDeps;
  let previousCallback;
  const calls = [];
  const navigate = (...args) => calls.push(args);
  const exports = {};
  vm.runInNewContext(code, {
    exports,
    require(id) {
      if (id === "react")
        return {
          useCallback(callback, deps) {
            if (
              !previousDeps ||
              deps.some((value, index) => value !== previousDeps[index])
            ) {
              previousCallback = callback;
              previousDeps = deps;
            }
            return previousCallback;
          },
        };
      if (id === "react-router-dom")
        return {
          useNavigate: () => navigate,
          useSearchParams: () => [new URLSearchParams(query)],
        };
      throw new Error(id);
    },
  });
  return {
    calls,
    back: () => exports.useContentBackNavigation(),
    setQuery: (value) => {
      query = value;
    },
  };
}

for (const query of [
  "from=notification",
  "date=2026-12-28&from=notification",
  "from=notification&other=value",
]) {
  test(`notification content returns to the news tab: ${query}`, () => {
    const h = setup(query);
    h.back()();
    assert.equal(h.calls.length, 1);
    assert.equal(h.calls[0][0], "/news");
    assert.equal(h.calls[0][1].replace, true);
  });
}

for (const query of [
  "",
  "from=scrap",
  "from=news",
  "from=home",
  "date=2026-12-28",
  "from=Notification",
  "from=notification-other",
]) {
  test(`ordinary navigation retains history back: ${query || "no query"}`, () => {
    const h = setup(query);
    h.back()();
    assert.deepEqual(h.calls[0], [-1]);
  });
}

test("the callback is stable across rerenders but changes when notification origin changes", () => {
  const h = setup("from=notification");
  const notificationBack = h.back();
  assert.equal(h.back(), notificationBack);
  h.setQuery("from=scrap");
  const normalBack = h.back();
  assert.notEqual(normalBack, notificationBack);
  normalBack();
  assert.deepEqual(h.calls[0], [-1]);
});

test("replacing notification detail does not create a detail/news back loop", () => {
  const h = setup("from=notification");
  const history = ["/home", "/news/123?from=notification"];
  h.back()();
  const [target, options] = h.calls[0];
  if (options.replace) history[history.length - 1] = target;
  else history.push(target);
  history.pop();
  assert.equal(history.at(-1), "/home");
});

test("news and briefing wire their visible back buttons to the shared handler", async () => {
  const news = await read("src/pages/news/NewsDetailPage.tsx");
  const briefing = await read("src/pages/briefing/BriefingPage.tsx");
  for (const page of [news, briefing]) {
    assert.match(page, /const goBack = useContentBackNavigation\(\)/);
  }
  assert.match(news, /onClick=\{goBack\}/);
  assert.match(briefing, /onBack: goBack/);
  assert.match(briefing, /\[setTopBar, resetTopBar, goBack\]/);
});

test("existing quiz home navigation and ranking bottom navigation are preserved", async () => {
  const quiz = await read("src/pages/quiz/QuizPage.tsx");
  const router = await read("src/routes/router.tsx");
  const navigation = await read("src/components/common/BottomNavigation.tsx");
  assert.match(quiz, /onBack: \(\) => navigate\("\/home"\)/);
  assert.match(router, /element: <NavLayout/);
  assert.match(router, /path: "ranking"/);
  assert.match(navigation, /\/news/);
  assert.match(navigation, /\/invest/);
});
