import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const source = await read("src/pages/auth/StartPage.tsx");
const css = await read("src/pages/auth/StartPage.module.css");
const calls = [];
const jsx = (type, props) =>
  typeof type === "function" ? type(props) : { type, props };
const component = (type) => ({
  __esModule: true,
  default: (props) => ({ type, props }),
});
const exports = {};
vm.runInNewContext(
  ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText,
  {
    exports,
    require(id) {
      if (id === "react")
        return {
          useState: (value) => [
            typeof value === "function" ? value() : value,
            () => {},
          ],
          useEffect: () => {},
        };
      if (id === "react/jsx-runtime") return { jsx, jsxs: jsx };
      if (id === "react-router-dom")
        return {
          useLocation: () => ({ state: null }),
          useNavigate:
            () =>
            (...args) =>
              calls.push(args),
        };
      if (id === "@/lib/characterVideos")
        return { ONBOARDING_START_VIDEO: "existing-start-video.mp4" };
      if (id === "@/lib/analytics") return { track: () => {} };
      if (id === "@/lib/motion") return { prefersReducedMotion: () => true };
      if (id === "./StartPage.module.css")
        return { __esModule: true, default: { screen: "scoped-start-screen" } };
      const names = {
        "@/components/common/Button": "Button",
        "@/components/common/Logo": "Logo",
        "@/components/common/MuffinVideo": "MuffinVideo",
        "./components/SocialAuthSheet": "SocialAuthSheet",
      };
      if (id in names) return component(names[id]);
      throw new Error(id);
    },
  },
);
const tree = exports.default();
const flatten = (node) =>
  Array.isArray(node)
    ? node.flatMap(flatten)
    : node && typeof node === "object"
      ? [node, ...flatten(node.props?.children)]
      : [];
const nodes = flatten(tree);

test("start page scopes short-height styles without clipping overflow or forcing a fixed height", () => {
  assert.match(tree.props.className, /scoped-start-screen/);
  assert.match(tree.props.className, /min-h-\[100dvh\]/);
  assert.doesNotMatch(
    tree.props.className,
    /overflow-hidden|overflow-clip|(?:^| )h-dvh/,
  );
  assert.match(css, /@media \(max-height: 740px\)/);
  assert.doesNotMatch(css, /overflow:\s*(hidden|clip)/);
  for (const variable of [
    "start-top-space",
    "start-character-size",
    "start-brand-space",
  ]) {
    assert.ok(source.includes(`var(--${variable})`));
  }
});

test("normal-height design retains original dimensions and uses the existing assets and buttons", () => {
  assert.match(css, /--start-top-space: 17dvh/);
  assert.match(css, /--start-character-size: 200px/);
  assert.match(css, /--start-brand-space: 85px/);
  const video = nodes.find((node) => node.type === "MuffinVideo");
  assert.equal(video.props.src, "existing-start-video.mp4");
  assert.equal(nodes.find((node) => node.type === "Logo").props.size, "md");
  const start = nodes.find((node) => node.type === "Button");
  assert.equal(start.props.children, "시작하기");
  start.props.onClick();
  assert.deepEqual(calls.at(-1), ["/intro"]);
  assert.equal(
    nodes.find((node) => node.type === "SocialAuthSheet").props.mode,
    "login",
  );
});

test("buttons do not shrink and bottom spacing accounts for the safe area", () => {
  assert.match(source, /shrink-0 px-5 py-2/);
  assert.match(source, /min-h-\[46px\] shrink-0/);
  assert.match(source, /mb-\[max\(34px,var\(--safe-bottom\)\)\]/);
  assert.match(css, /max\(16px, var\(--safe-top\)\)/);
});

// 기본 글자 크기의 세로 공간 예산 검사다. 실제 브라우저의 레이아웃·글꼴 검증은 별도로 필요하다.
test("default typography fits the calculated vertical budget on SE and standard iPhones", () => {
  assert.match(css, /clamp\(160px, 28dvh, 200px\)/);
  assert.match(css, /clamp\(24px, calc\(100dvh - 620px\), 85px\)/);
  const clamp = (min, value, max) => Math.max(min, Math.min(value, max));
  for (const [height, safeTop, safeBottom] of [
    [568, 20, 0],
    [667, 20, 0],
    [740, 54, 34],
    [741, 54, 34],
    [844, 47, 34],
    [852, 59, 34],
  ]) {
    const short = height <= 740;
    const top = short ? Math.max(16, safeTop) : height * 0.17;
    const character = short ? clamp(160, height * 0.28, 200) : 200;
    const brandGap = short ? clamp(24, height - 620, 85) : 85;
    const required =
      top +
      38 +
      15 +
      character +
      brandGap +
      52 +
      16 +
      16 * 1.4 +
      24 +
      52 +
      16 +
      46 +
      Math.max(34, safeBottom);
    assert.ok(
      required <= height,
      `Vertical budget exceeds ${height}px: ${required}`,
    );
  }
});
