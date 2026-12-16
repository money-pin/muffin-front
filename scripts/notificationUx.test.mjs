import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

async function compile(path) {
  const source = await readFile(new URL(`../${path}`, import.meta.url), "utf8");
  return ts.transpileModule(
    source.replace("import.meta.env.VITE_APNS_ENVIRONMENT", '"PRODUCTION"'),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2023,
        jsx: ts.JsxEmit.ReactJSX,
      },
    },
  ).outputText;
}
const consentCode = await compile("src/lib/push/notificationConsent.ts");
const bannerCode = await compile("src/lib/push/foregroundNotification.ts");
const iosCode = await compile("src/lib/push/iosPush.ts");
function load(
  code,
  require = () => {
    throw new Error("Unexpected import");
  },
) {
  const exports = {};
  new Function("exports", "require", code)(exports, require);
  return exports;
}
const consent = load(consentCode);

test("initial permission initializes exactly four preferences without a separate briefing switch", () => {
  for (const permission of ["granted", "denied"]) {
    const settings = consent.initialNotificationSettings(permission);
    assert.deepEqual(Object.keys(settings), [
      "newsUpdate",
      "dailyQuiz",
      "investResult",
      "rankingChange",
    ]);
    assert.ok(
      Object.values(settings).every(
        (value) => value === (permission === "granted"),
      ),
    );
  }
  for (const permission of ["prompt", "checking", "error"])
    assert.throws(() => consent.initialNotificationSettings(permission));
});
test("initial explicit consent saves permission result once", async () => {
  const writes = [];
  await consent.completeInitialNotificationConsent({
    request: async () => "denied",
    save: async (settings) => writes.push(settings),
    isCurrent: () => true,
  });
  assert.equal(writes.length, 1);
  assert.ok(Object.values(writes[0]).every((value) => value === false));
});
test("permission errors do not silently save OFF", async () => {
  let writes = 0;
  await assert.rejects(
    consent.completeInitialNotificationConsent({
      request: async () => "error",
      save: async () => writes++,
      isCurrent: () => true,
    }),
  );
  assert.equal(writes, 0);
});
test("account change during native prompt cannot initialize a different account", async () => {
  let current = true,
    writes = 0;
  await assert.rejects(
    consent.completeInitialNotificationConsent({
      request: async () => {
        current = false;
        return "granted";
      },
      save: async () => writes++,
      isCurrent: () => current,
    }),
  );
  assert.equal(writes, 0);
});
test("save failure stays a failure and can be retried without changing the permission result", async () => {
  let calls = 0;
  const deps = {
    request: async () => "granted",
    isCurrent: () => true,
    save: async () => {
      if (++calls === 1) throw new Error("network");
    },
  };
  await assert.rejects(consent.completeInitialNotificationConsent(deps));
  await consent.completeInitialNotificationConsent(deps);
  assert.equal(calls, 2);
});

function bannerSetup() {
  let session = "A:1",
    active = true,
    scheduled;
  const moved = [];
  const store = load(bannerCode).createForegroundNotifications({
    session: () => session,
    isActive: () => active,
    resolve: (link) =>
      typeof link === "string" && link.startsWith("muffin://") ? "/quiz" : null,
    schedule: (callback, delay) => {
      scheduled = callback;
      assert.equal(delay, 6000);
      return 1;
    },
    cancel: () => {
      scheduled = undefined;
    },
  });
  const receive = (extra = {}) =>
    store.receive({
      title: "오늘의 한입 퀴즈 도착!",
      body: "3문항 풀고 최대 30만원 받아가세요.",
      data: { deepLink: "muffin://quiz/today" },
      ...extra,
    });
  return {
    store,
    moved,
    receive,
    setSession: (value) => (session = value),
    setActive: (value) => (active = value),
    expire: () => scheduled?.(),
    activate: () =>
      store.activate(store.getSnapshot()?.id, (path) => moved.push(path)),
  };
}
test("foreground banner shows payload text but never navigates on receipt", () => {
  const s = bannerSetup();
  s.receive();
  assert.equal(s.store.getSnapshot().title, "오늘의 한입 퀴즈 도착!");
  assert.deepEqual(s.moved, []);
  s.activate();
  assert.deepEqual(s.moved, ["/quiz"]);
  assert.equal(s.store.getSnapshot(), null);
});
test("invalid links and empty payloads do not produce a banner", () => {
  const s = bannerSetup();
  s.receive({ data: { deepLink: "https://evil.test" } });
  assert.equal(s.store.getSnapshot(), null);
  s.receive({ title: undefined, body: " " });
  assert.equal(s.store.getSnapshot(), null);
});
test("background and signed-out receipts are ignored", () => {
  const s = bannerSetup();
  s.setActive(false);
  s.receive();
  assert.equal(s.store.getSnapshot(), null);
  s.setActive(true);
  s.setSession(null);
  s.receive();
  assert.equal(s.store.getSnapshot(), null);
});
test("new notification replaces old one and an old click cannot open the new banner", () => {
  const s = bannerSetup();
  s.receive();
  const id = s.store.getSnapshot().id;
  s.receive({ title: "새 뉴스" });
  s.store.activate(id, () => assert.fail("Stale banner click"));
  assert.equal(s.store.getSnapshot().title, "새 뉴스");
});
test("six-second expiry pauses for interaction and resumes", () => {
  const s = bannerSetup();
  s.receive();
  s.store.pause();
  s.expire();
  assert.ok(s.store.getSnapshot());
  s.store.resume();
  s.expire();
  assert.equal(s.store.getSnapshot(), null);
});
test("account change after rendering prevents banner navigation", () => {
  const s = bannerSetup();
  s.receive();
  s.setSession("B:2");
  s.activate();
  assert.deepEqual(s.moved, []);
  assert.equal(s.store.getSnapshot(), null);
});
test("background transition clears displayed notification", () => {
  const s = bannerSetup();
  let updates = 0;
  const unsubscribe = s.store.subscribe(() => updates++);
  s.receive();
  s.store.clear();
  assert.equal(updates, 2);
  unsubscribe();
  s.receive();
  assert.equal(updates, 2);
});

function iosSetup(t, { native = true } = {}) {
  const originalWindow = globalThis.window,
    originalDocument = globalThis.document;
  const win = new EventTarget();
  win.location = { origin: "https://muffin.test" };
  const doc = new EventTarget();
  doc.visibilityState = "visible";
  globalThis.window = win;
  globalThis.document = doc;
  const listeners = new Map();
  let permission = "prompt",
    requests = 0,
    refreshes = 0,
    activeHandler,
    removed = 0;
  const banners = [];
  const api = load(iosCode, (id) => {
    if (id === "@capacitor/core")
      return {
        Capacitor: {
          isNativePlatform: () => native,
          getPlatform: () => (native ? "ios" : "web"),
        },
      };
    if (id === "@capacitor/app")
      return {
        App: {
          addListener: async (_name, fn) => {
            activeHandler = fn;
            return { remove: async () => removed++ };
          },
          getState: async () => ({ isActive: true }),
        },
      };
    if (id === "@capacitor/push-notifications")
      return {
        PushNotifications: {
          checkPermissions: async () => ({ receive: permission }),
          requestPermissions: async () => {
            requests++;
            permission = "granted";
            return { receive: permission };
          },
          register: async () => {},
          addListener: async (name, fn) => {
            listeners.set(name, fn);
            return { remove: async () => removed++ };
          },
        },
      };
    if (id === "@/lib/auth")
      return {
        AUTH_SESSION_CHANGED_EVENT: "session",
        getAccessToken: () => "A",
      };
    if (id === "@/lib/api") return { ApiError: class extends Error {} };
    if (id === "@/lib/notificationNavigation")
      return { resolveNotificationDestination: () => "/quiz" };
    if (id === "./deviceTokenApi")
      return { registerDeviceToken: async () => {} };
    if (id === "./deviceTokenRegistration")
      return {
        parseApnsEnvironment: (v) => v,
        createDeviceTokenRegistration: (deps) => ({
          refresh: async (ask) => {
            assert.notEqual(ask, true);
            refreshes++;
            await deps.checkPermissions();
          },
          sessionChanged() {},
          dispose() {},
          receiveToken() {},
          registrationFailed() {},
        }),
      };
    if (id === "./foregroundNotificationStore")
      return {
        foregroundNotifications: {
          receive: (v) => banners.push(v),
          clear() {},
        },
        setNotificationAppActive() {},
      };
    throw new Error(id);
  });
  const dispose = api.initializeIosPush(() => {});
  t.after(() => {
    dispose();
    globalThis.window = originalWindow;
    globalThis.document = originalDocument;
  });
  return {
    api,
    listeners,
    banners,
    win,
    get requests() {
      return requests;
    },
    get refreshes() {
      return refreshes;
    },
    get removed() {
      return removed;
    },
    setPermission: (v) => (permission = v),
    resume: () => activeHandler?.({ isActive: true }),
    dispose,
  };
}
test("startup checks permission without displaying a native prompt", async (t) => {
  const s = iosSetup(t);
  await s.api.refreshIosPushRegistration();
  assert.equal(s.requests, 0);
  assert.equal(s.api.getIosNotificationPermission(), "prompt");
});
test("explicit allow requests once and concurrent callers share the prompt", async (t) => {
  const s = iosSetup(t);
  assert.deepEqual(
    await Promise.all([
      s.api.requestIosPushPermission(),
      s.api.requestIosPushPermission(),
    ]),
    ["granted", "granted"],
  );
  assert.equal(s.requests, 1);
  await s.api.requestIosPushPermission();
  assert.equal(s.requests, 1);
});
test("denied permission is not requested again", async (t) => {
  const s = iosSetup(t);
  s.setPermission("denied");
  assert.equal(await s.api.requestIosPushPermission(), "denied");
  assert.equal(s.requests, 0);
});
test("native foreground return refreshes changed permission and listeners are cleaned up", async (t) => {
  const s = iosSetup(t);
  await s.api.refreshIosPushRegistration();
  s.setPermission("granted");
  s.resume();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(s.api.getIosNotificationPermission(), "granted");
  assert.equal(s.requests, 0);
  s.listeners.get("pushNotificationReceived")({ title: "news" });
  assert.equal(s.banners.length, 1);
  s.dispose();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(s.removed, 5);
});
test("web never initializes the iOS SDK or requests permission", async (t) => {
  const s = iosSetup(t, { native: false });
  assert.equal(await s.api.requestIosPushPermission(), "error");
  assert.equal(s.listeners.size, 0);
  assert.equal(s.requests, 0);
});

const preferencesCode = await compile(
  "src/pages/my/components/NotificationPreferences.tsx",
);
function preferencesSetup({
  permission: initialPermission = "granted",
  fail = false,
  requestPermission,
} = {}) {
  let permission = initialPermission,
    session = 1,
    cursor = 0;
  const hooks = [],
    writes = [];
  const initial = {
    newsUpdate: true,
    dailyQuiz: false,
    investResult: true,
    rankingChange: true,
  };
  const query = { data: initial, isError: false, isFetching: false };
  const toggle = () => {},
    prompt = () => {},
    modal = () => {};
  const jsx = (type, props) => ({ type, props });
  const component = load(preferencesCode, (id) => {
    if (id === "react/jsx-runtime")
      return { jsx, jsxs: jsx, Fragment: "fragment" };
    if (id === "react")
      return {
        useState: (value) => {
          const index = cursor++;
          if (!(index in hooks)) hooks[index] = value;
          return [hooks[index], (next) => (hooks[index] = next)];
        },
        useRef: (value) => {
          const index = cursor++;
          if (!(index in hooks)) hooks[index] = { current: value };
          return hooks[index];
        },
        useSyncExternalStore: (_subscribe, get) => get(),
      };
    if (id === "@tanstack/react-query")
      return {
        useQueryClient: () => ({
          cancelQueries: async () => {},
          getQueryData: () => query.data,
          setQueryData: (_key, value) => (query.data = value),
        }),
      };
    if (id === "@/lib/auth")
      return {
        getAccountId: () => "1024",
        getAuthSessionRevision: () => session,
      };
    if (id === "@/lib/analytics") return { track() {} };
    if (id === "@/lib/mypageApi")
      return {
        updateNotificationSettings: async (settings) => {
          writes.push(settings);
          if (fail) throw Error("network");
          return settings;
        },
      };
    if (id === "@/lib/mypageQueries")
      return {
        useNotificationSettingsQuery: () => query,
        mypageQueryKeys: { notifications: () => ["notifications"] },
      };
    if (id === "@/lib/push/iosPush")
      return {
        getIosNotificationPermission: () => permission,
        subscribeIosNotificationPermission() {},
        isIosPushSupported: () => true,
        checkIosNotificationPermission: async () => permission,
        requestIosPushPermission: async () => {
          if (!requestPermission) assert.fail("Must wait for explicit allow");
          permission = await requestPermission();
          return permission;
        },
      };
    if (id === "@/components/notifications/NotificationPermissionPrompt")
      return { __esModule: true, default: prompt };
    if (id === "@/components/notifications/NotificationPermissionDeniedModal")
      return { __esModule: true, default: modal };
    if (id === "./SettingToggle") return { __esModule: true, default: toggle };
    throw Error(id);
  }).default;
  function flatten(node) {
    if (!node || typeof node !== "object") return [];
    return [node, ...[node.props?.children].flat(Infinity).flatMap(flatten)];
  }
  const render = () => {
    cursor = 0;
    return flatten(component());
  };
  const controls = () => render().filter((node) => node.type === toggle);
  return {
    query,
    writes,
    initial,
    controls,
    render,
    modal,
    prompt,
    changeSession: () => session++,
    setPermission: (value) => (permission = value),
  };
}
const settle = () => new Promise((resolve) => setImmediate(resolve));
test("settings with denied OS permission remain OFF and open guidance without PUT", async () => {
  const s = preferencesSetup({ permission: "denied" });
  assert.ok(s.controls().every((node) => node.props.checked === false));
  s.controls()[0].props.onToggle();
  await settle();
  assert.equal(s.writes.length, 0);
  assert.equal(
    s.render().find((node) => node.type === s.modal).props.isOpen,
    true,
  );
  s.setPermission("granted");
  assert.deepEqual(
    s.controls().map((node) => node.props.checked),
    Object.values(s.initial),
  );
});
test("settings with prompt permission show pre-permission explanation and later preserves preferences", async () => {
  const s = preferencesSetup({ permission: "prompt" });
  s.controls()[0].props.onToggle();
  await settle();
  s.render()
    .find((node) => node.type === s.prompt)
    .props.onClose();
  assert.equal(s.writes.length, 0);
  assert.equal(s.query.data, s.initial);
});
test("settings serializes rapid toggles and changes only selected server preference", async () => {
  const s = preferencesSetup();
  const click = s.controls()[1].props.onToggle;
  click();
  click();
  await settle();
  assert.equal(s.writes.length, 1);
  assert.deepEqual(s.query.data, { ...s.initial, dailyQuiz: true });
});
test("settings save failure retains values and displays error", async () => {
  const s = preferencesSetup({ fail: true });
  s.controls()[1].props.onToggle();
  await settle();
  assert.equal(s.query.data, s.initial);
  assert.ok(s.render().some((node) => node.props?.role === "alert"));
});
test("session change during permission check cannot write new account preferences", async () => {
  const s = preferencesSetup();
  s.controls()[1].props.onToggle();
  s.changeSession();
  await settle();
  assert.equal(s.writes.length, 0);
});
test("failed initial settings fetch disables switches and exposes retry", () => {
  const s = preferencesSetup();
  s.query.data = undefined;
  s.query.isError = true;
  assert.equal(s.controls().length, 4);
  assert.ok(s.controls().every((node) => node.props.disabled));
  assert.ok(
    s
      .render()
      .some(
        (node) => node.type === "button" && node.props.children === "다시 시도",
      ),
  );
});

test("unknown OS permission does not misrepresent saved preferences as OFF", () => {
  for (const permission of ["checking", "error"]) {
    const s = preferencesSetup({ permission });
    assert.deepEqual(
      s.controls().map((node) => node.props.checked),
      Object.values(s.initial),
    );
    assert.equal(s.writes.length, 0);
    s.setPermission("granted");
    assert.deepEqual(
      s.controls().map((node) => node.props.checked),
      Object.values(s.initial),
    );
  }
});

test("allowing a selected toggle still changes only that preference", async () => {
  const s = preferencesSetup({
    permission: "prompt",
    requestPermission: async () => "granted",
  });
  s.controls()[1].props.onToggle();
  await settle();
  await s
    .render()
    .find((node) => node.type === s.prompt)
    .props.onAllow();
  assert.equal(s.writes.length, 1);
  assert.deepEqual(s.query.data, { ...s.initial, dailyQuiz: true });
});

test("settings retain the existing four switches without a device-status card", async () => {
  const source = await readFile(
    new URL(
      "../src/pages/my/components/NotificationPreferences.tsx",
      import.meta.url,
    ),
    "utf8",
  );
  assert.ok(!source.includes("IosPushPermissionCard"));
  assert.ok(!source.includes("permissionPromptOpen"));
  assert.ok(!source.includes("확인 불가"));
  assert.equal(preferencesSetup().controls().length, 4);
});
