import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

function load({ native = true, available = true } = {}) {
  const calls = [];
  const effects = [];
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(await_source, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2023,
      },
    }).outputText,
    {
      exports,
      require(id) {
        if (id === "react") return { useEffect: (fn) => effects.push(fn) };
        if (id === "@capacitor/core")
          return {
            Capacitor: {
              isNativePlatform: () => native,
              isPluginAvailable: () => available,
            },
            registerPlugin: () => ({
              setEnabled: (options) => {
                calls.push(options.enabled);
                return Promise.resolve();
              },
            }),
          };
        throw new Error(id);
      },
    },
  );
  return { ...exports, calls, effects };
}
const await_source = await read("src/lib/nativeSwipeBack.ts");

test("라우트에서 켜고 끄면 네이티브에 한 번씩만 알린다", () => {
  const m = load();
  m.setRouteSwipeBack(true);
  m.setRouteSwipeBack(true);
  m.setRouteSwipeBack(false);
  assert.deepEqual(m.calls, [true, false]);
});

test("막는 동안에는 꺼지고, 풀리면 다시 켜진다", () => {
  const m = load();
  m.setRouteSwipeBack(true);
  m.useBlockSwipeBack(true);
  const cleanup = m.effects.at(-1)();
  assert.deepEqual(m.calls, [true, false]);
  cleanup();
  assert.deepEqual(m.calls, [true, false, true]);
});

test("웹이나 플러그인이 없는 빌드에서는 부르지 않는다", () => {
  const web = load({ native: false });
  web.setRouteSwipeBack(true);
  assert.deepEqual(web.calls, []);
  const old = load({ available: false });
  old.setRouteSwipeBack(true);
  assert.deepEqual(old.calls, []);
});

test("뒤로 가기 버튼이 이전 화면으로 가는 화면만 켠다", async () => {
  const router = await read("src/routes/router.tsx");
  for (const path of [
    "terms",
    "privacy",
    "news/:newsId",
    "briefing",
    "invest/profit-history",
    "my/settings",
    "my/storage",
  ]) {
    const block = router.split(`path: "${path}",`)[1].split("lazy:")[0];
    assert.match(block, /swipeBack: true/, path);
  }
  for (const path of ["quiz", "onboarding", "home", "invest", "my"]) {
    const block = router.split(`path: "${path}",`)[1].split("lazy:")[0];
    assert.doesNotMatch(block, /swipeBack/, path);
  }
  const layout = await read("src/layouts/MobileLayout.tsx");
  assert.match(layout, /routeSwipeBack && !fromNotification/);
  assert.match(
    await read("src/components/common/BottomSheet.tsx"),
    /useBlockSwipeBack\(isOpen\)/,
  );
});
