import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

async function compile(path) {
  return ts.transpileModule(
    await readFile(new URL(`../${path}`, import.meta.url), "utf8"),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2023,
        jsx: ts.JsxEmit.ReactJSX,
      },
    },
  ).outputText;
}
function load(code, require) {
  const exports = {};
  new Function("exports", "require", code)(exports, require);
  return exports;
}

const bridgeCode = await compile("src/lib/push/appSettings.ts");
test("app settings bridge opens only on native iOS", async () => {
  for (const [native, platform] of [
    [false, "web"],
    [true, "android"],
    [true, "ios"],
  ]) {
    let calls = 0;
    const api = load(bridgeCode, (id) => {
      assert.equal(id, "@capacitor/core");
      return {
        Capacitor: {
          isNativePlatform: () => native,
          getPlatform: () => platform,
        },
        registerPlugin: (name) => {
          assert.equal(name, "AppSettings");
          return { open: async () => calls++ };
        },
      };
    });
    if (native && platform === "ios") await api.openIosAppSettings();
    else await assert.rejects(api.openIosAppSettings());
    assert.equal(calls, native && platform === "ios" ? 1 : 0);
  }
});

const modalCode = await compile(
  "src/components/notifications/NotificationPermissionDeniedModal.tsx",
);
const flatten = (node) => {
  if (Array.isArray(node)) return node.flatMap(flatten);
  if (!node || typeof node !== "object") return [];
  return [node, ...flatten(node.props?.children)];
};
const settle = () => new Promise((resolve) => setImmediate(resolve));
function setup(open) {
  let cursor = 0,
    closes = 0,
    opens = 0;
  const hooks = [];
  const Modal = () => null,
    ErrorModal = () => null;
  const jsx = (type, props) => ({ type, props });
  const Component = load(modalCode, (id) => {
    if (id === "react/jsx-runtime")
      return { jsx, jsxs: jsx, Fragment: "fragment" };
    if (id === "react")
      return {
        useState: (initial) => {
          const index = cursor++;
          if (!(index in hooks)) hooks[index] = initial;
          return [
            hooks[index],
            (value) => {
              hooks[index] = value;
            },
          ];
        },
        useRef: (initial) => {
          const index = cursor++;
          if (!(index in hooks)) hooks[index] = { current: initial };
          return hooks[index];
        },
      };
    if (id === "@/components/common/Modal")
      return { __esModule: true, default: Modal };
    if (id === "@/components/common/ErrorModal")
      return { __esModule: true, default: ErrorModal };
    if (id === "@/lib/push/appSettings")
      return {
        openIosAppSettings: async () => {
          opens++;
          await open?.();
        },
      };
    throw Error(id);
  }).default;
  const render = () => {
    cursor = 0;
    return flatten(Component({ isOpen: true, onClose: () => closes++ }));
  };
  return {
    render,
    Modal,
    ErrorModal,
    buttons: () => render().filter((node) => node.type === "button"),
    get closes() {
      return closes;
    },
    get opens() {
      return opens;
    },
  };
}

test("denied permission modal keeps existing styles and exposes exactly the requested two actions", () => {
  const s = setup();
  assert.deepEqual(
    s.buttons().map((button) => button.props.children),
    ["설정으로 이동", "확인"],
  );
  assert.match(s.buttons()[0].props.className, /bg-primary/);
  assert.match(s.buttons()[1].props.className, /bg-neutral-50/);
  assert.equal(
    s.render().find((node) => node.type === s.Modal).props.ariaLabel,
    "알림 권한이 필요해요",
  );
  s.buttons()[1].props.onClick();
  assert.equal(s.closes, 1);
  assert.equal(s.opens, 0);
});

test("settings action opens native settings once and closes only after success", async () => {
  let finish;
  const pending = new Promise((resolve) => {
    finish = resolve;
  });
  const s = setup(() => pending);
  const click = s.buttons()[0].props.onClick;
  click();
  click();
  assert.equal(s.opens, 1);
  assert.ok(s.buttons().every((button) => button.props.disabled));
  s.render()
    .find((node) => node.type === s.Modal)
    .props.onClose();
  assert.equal(s.closes, 0);
  finish();
  await settle();
  assert.equal(s.closes, 1);
});

test("native open failure retains guidance and uses the existing common error modal", async () => {
  const s = setup(() => {
    throw Error("Settings unavailable");
  });
  s.buttons()[0].props.onClick();
  await settle();
  assert.equal(s.closes, 0);
  assert.ok(s.buttons().every((button) => !button.props.disabled));
  const error = s.render().find((node) => node.type === s.ErrorModal);
  assert.ok(error.props.isOpen);
  error.props.onPrimaryAction();
  assert.ok(!s.render().some((node) => node.type === s.ErrorModal));
});

test("iOS native settings plugin is registered for scene and storyboard entry points", async () => {
  const read = (path) =>
    readFile(new URL(`../${path}`, import.meta.url), "utf8");
  const plugin = await read("ios/App/App/AppSettingsPlugin.swift");
  assert.match(plugin, /UIApplication\.openSettingsURLString/);
  assert.match(plugin, /DispatchQueue\.main\.async/);
  assert.match(plugin, /jsName = "AppSettings"/);
  assert.match(plugin, /if opened[\s\S]*call\.resolve\(\)[\s\S]*call\.reject/);
  const scene = await read("ios/App/App/SceneDelegate.swift");
  assert.match(scene, /rootViewController = MuffinBridgeViewController\(\)/);
  assert.match(scene, /registerPluginInstance\(AppSettingsPlugin\(\)\)/);
  // 같은 클래스를 두 파일에 선언하면 Swift 빌드가 깨진다 (#400)
  const swiftFiles = [
    plugin,
    scene,
    await read("ios/App/App/AppDelegate.swift"),
  ].join("\n");
  assert.equal(
    swiftFiles.match(/class MuffinBridgeViewController\b/g)?.length,
    1,
  );
  assert.match(
    await read("ios/App/App/Base.lproj/Main.storyboard"),
    /customClass="MuffinBridgeViewController" customModule="App"/,
  );
  const project = await read("ios/App/App.xcodeproj/project.pbxproj");
  const sources = project
    .split("/* Begin PBXSourcesBuildPhase section */")[1]
    .split("/* End PBXSourcesBuildPhase section */")[0];
  assert.match(sources, /AppSettingsPlugin\.swift in Sources/);
});
