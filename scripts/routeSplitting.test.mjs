import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";
import * as jsxRuntime from "react/jsx-runtime";
import { createMemoryRouter, Navigate } from "react-router-dom";

const compile = (source, development = false) =>
  ts.transpileModule(
    source.replaceAll("import.meta.env.DEV", String(development)),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2023,
        jsx: ts.JsxEmit.ReactJSX,
      },
    },
  ).outputText;
const helper = {};
vm.runInNewContext(
  compile(
    await readFile(
      new URL("../src/routes/lazyPage.ts", import.meta.url),
      "utf8",
    ),
  ),
  { exports: helper },
);
const routerSource = await readFile(
  new URL("../src/routes/router.tsx", import.meta.url),
  "utf8",
);

function setup({ fail, development = false } = {}) {
  const loaded = [];
  const exports = {};
  vm.runInNewContext(compile(routerSource, development), {
    exports,
    require: (id) => {
      if (id === "react/jsx-runtime") return jsxRuntime;
      if (id === "react-router-dom")
        return { createBrowserRouter: (routes) => routes, Navigate };
      if (id === "./lazyPage") return helper;
      if (id === fail) throw new Error("Chunk download failed");
      if (id.startsWith("@/pages/")) loaded.push(id);
      const Component = () => null;
      Component.displayName = id;
      return { __esModule: true, default: Component };
    },
  });
  return { routes: exports.router, loaded };
}

function routePaths(routes, base = "", result = new Set()) {
  for (const route of routes) {
    const current = [base, route.path].filter(Boolean).join("/");
    if (route.path !== undefined || route.index) result.add("/" + current);
    routePaths(route.children ?? [], current, result);
  }
  return [...result].sort();
}

async function ready(router) {
  if (router.state.initialized) return;
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      unsubscribe();
      reject(new Error("Router initialization timed out"));
    }, 2000);
    const unsubscribe = router.subscribe((state) => {
      if (state.initialized) {
        clearTimeout(timer);
        unsubscribe();
        resolve();
      }
    });
  });
}

test("all existing route paths and static safe-area handles are retained", () => {
  const { routes } = setup();
  assert.deepEqual(
    routePaths(routes),
    [
      "/",
      "/*",
      "/auth/google/callback",
      "/briefing",
      "/home",
      "/intro",
      "/invest",
      "/invest/profit-history",
      "/invest/ranking",
      "/invest/stats",
      "/login",
      "/my",
      "/my/settings",
      "/my/storage",
      "/news",
      "/news/:newsId",
      "/notifications/open",
      "/onboarding",
      "/privacy",
      "/quiz",
      "/showcase",
      "/splash",
      "/terms",
    ].sort(),
  );
  const flatten = (routes) =>
    routes.flatMap((route) => [route, ...flatten(route.children ?? [])]);
  const all = flatten(routes);
  assert.equal(
    all.find((route) => route.path === "login").handle.fullBleed,
    true,
  );
  assert.equal(
    all.find((route) => route.path === "intro").handle.fullBleed,
    true,
  );
  assert.equal(
    all.find((route) => route.path === "news").handle.statusBarBg,
    "var(--color-neutral-50)",
  );
  assert.ok(routes[0].errorElement);
  const quizRoute = all.find((route) => route.path === "quiz");
  assert.equal(quizRoute.handle.fitViewport, true);
  assert.equal(typeof quizRoute.lazy, "function");
  assert.equal(typeof routes[0].HydrateFallback, "function");
});

test("notification preview is registered only in development", () => {
  assert.ok(!routePaths(setup().routes).includes("/__dev/notifications"));
  assert.ok(
    routePaths(setup({ development: true }).routes).includes(
      "/__dev/notifications",
    ),
  );
});

test("only splash and not-found pages are eagerly imported", () => {
  assert.deepEqual(
    setup().loaded.sort(),
    ["@/pages/NotFoundPage", "@/pages/auth/SplashPage"].sort(),
  );
});

test("private pages remain below RequireAuth and login pages below RedirectIfAuth", () => {
  const { routes } = setup();
  const children = routes[0].children;
  const privateRoute = children.find(
    (route) => route.element?.type?.displayName === "@/routes/RequireAuth",
  );
  const loginRoute = children.find(
    (route) => route.element?.type?.displayName === "@/routes/RedirectIfAuth",
  );
  assert.ok(privateRoute);
  assert.ok(loginRoute);
  assert.ok(routePaths(privateRoute.children).includes("/home"));
  assert.ok(routePaths(privateRoute.children).includes("/invest/stats"));
  assert.deepEqual(routePaths(loginRoute.children), ["/intro", "/login"]);
});

for (const [path, module] of [
  ["/login", "@/pages/auth/StartPage"],
  ["/auth/google/callback", "@/pages/auth/GoogleCallbackPage"],
  ["/terms", "@/pages/legal/TermsPage"],
  ["/privacy", "@/pages/legal/PrivacyPage"],
  ["/onboarding", "@/pages/onboarding/OnboardingPage"],
  ["/home", "@/pages/home/HomePage"],
  ["/news/42", "@/pages/news/NewsDetailPage"],
  [
    "/briefing?date=2026-12-02&from=notification",
    "@/pages/briefing/BriefingPage",
  ],
  ["/quiz", "@/pages/quiz/QuizPage"],
  [
    "/notifications/open?url=muffin%3A%2F%2Fquiz%2Ftoday",
    "@/pages/NotificationOpenPage",
  ],
  ["/invest", "@/pages/invest/trade/InvestPage"],
  ["/invest/stats", "@/pages/invest/stats/StatsPage"],
  ["/invest/ranking", "@/pages/invest/ranking/RankingPage"],
  ["/my/settings", "@/pages/my/MySettingsPage"],
]) {
  test("direct entry loads its page: " + path, async () => {
    const s = setup();
    const router = createMemoryRouter(s.routes, { initialEntries: [path] });
    try {
      await ready(router);
      assert.equal(router.state.errors, null);
      assert.equal(
        typeof router.state.matches.at(-1).route.element?.type,
        "function",
      );
      assert.ok(s.loaded.includes(module));
      if (path.startsWith("/invest"))
        assert.ok(s.loaded.includes("@/pages/invest/InvestLayout"));
      assert.equal(router.state.location.pathname, path.split("?")[0]);
    } finally {
      router.dispose();
    }
  });
}

test("a failed page import reaches the static error boundary", async () => {
  const s = setup({ fail: "@/pages/news/NewsDetailPage" });
  const router = createMemoryRouter(s.routes, { initialEntries: ["/news/42"] });
  try {
    await ready(router);
    assert.ok(
      Object.values(router.state.errors ?? {}).some(
        (error) => error.message === "Chunk download failed",
      ),
    );
    assert.equal(router.state.location.pathname, "/news/42");
    await router.navigate("/home");
    assert.equal(router.state.errors, null);
    assert.ok(s.loaded.includes("@/pages/home/HomePage"));
  } finally {
    router.dispose();
  }
});

test("a delayed import exposes pending state and completes without changing the URL", async () => {
  let finish;
  const delayed = new Promise((resolve) => {
    finish = resolve;
  });
  const router = createMemoryRouter(
    [
      { path: "/", Component: () => null },
      { path: "/delayed", lazy: helper.lazyPage(() => delayed) },
    ],
    { initialEntries: ["/"] },
  );
  try {
    const navigation = router.navigate("/delayed?keep=1");
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(router.state.navigation.state, "loading");
    finish({ default: () => null });
    await navigation;
    assert.equal(router.state.navigation.state, "idle");
    assert.equal(router.state.location.search, "?keep=1");
    assert.equal(router.state.errors, null);
  } finally {
    router.dispose();
  }
});

test("route failures reuse the existing common error modal", async () => {
  let reloaded = 0;
  const destinations = [];
  const exports = {};
  const ErrorModal = () => null;
  const commonCopy = { title: "공통 오류", primaryLabel: "다시 시도" };
  vm.runInNewContext(
    compile(
      await readFile(
        new URL("../src/routes/RouteErrorPage.tsx", import.meta.url),
        "utf8",
      ),
    ),
    {
      exports,
      window: {
        location: {
          reload: () => {
            reloaded++;
          },
          replace: (path) => destinations.push(path),
        },
      },
      require: (id) => {
        if (id === "react/jsx-runtime") return jsxRuntime;
        if (id === "@/components/common/ErrorModal")
          return { __esModule: true, default: ErrorModal };
        if (id === "@/lib/errorMessages")
          return { DEFAULT_ERROR_MESSAGE: commonCopy };
        throw new Error(id);
      },
    },
  );
  const modal = exports.default();
  assert.equal(modal.type, ErrorModal);
  assert.equal(modal.props.isOpen, true);
  assert.equal(modal.props.autoFocusPrimaryAction, true);
  assert.equal(modal.props.info.title, commonCopy.title);
  assert.equal(modal.props.info.secondaryLabel, "홈으로");
  modal.props.onPrimaryAction();
  modal.props.onSecondaryAction();
  modal.props.onClose();
  assert.equal(reloaded, 1);
  assert.deepEqual(destinations, ["/home", "/home"]);
});

test("no new skeleton or progress bar is added to route loading", async () => {
  assert.equal(setup().routes[0].HydrateFallback(), null);
  const layout = await readFile(
    new URL("../src/layouts/MobileLayout.tsx", import.meta.url),
    "utf8",
  );
  assert.ok(!layout.includes("useNavigation"));
  assert.ok(!layout.includes('role="progressbar"'));
});
