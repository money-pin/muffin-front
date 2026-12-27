import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const source = await readFile(
  new URL(
    "../src/pages/invest/trade/hooks/useQuantityKeyboard.ts",
    import.meta.url,
  ),
  "utf8",
);
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2023,
  },
}).outputText;

function eventTarget(properties = {}) {
  const listeners = new Map();
  return {
    ...properties,
    addEventListener(type, callback) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(callback);
    },
    removeEventListener(type, callback) {
      listeners.get(type)?.delete(callback);
    },
    emit(type) {
      for (const callback of listeners.get(type) ?? []) callback();
    },
    get listenerCount() {
      return [...listeners.values()].reduce(
        (count, group) => count + group.size,
        0,
      );
    },
  };
}

function harness({ viewportMissing = false, initialState } = {}) {
  let now = 0;
  let nextId = 0;
  let state;
  let changes = 0;
  let blurCount = 0;
  let cleanup;
  const frames = new Map();
  const timers = new Map();
  const viewport = eventTarget({ height: 800, offsetTop: 0, scale: 1 });
  const window = eventTarget({
    innerHeight: 800,
    visualViewport: viewportMissing ? null : viewport,
    setTimeout(callback, delay) {
      const id = ++nextId;
      timers.set(id, { callback, due: now + delay });
      return id;
    },
    clearTimeout(id) {
      timers.delete(id);
    },
  });
  const document = { activeElement: null };
  const input = {
    blur() {
      blurCount++;
      document.activeElement = null;
    },
  };
  document.activeElement = input;
  const exports = {};
  vm.runInNewContext(compiled, {
    exports,
    window,
    document,
    requestAnimationFrame(callback) {
      const id = ++nextId;
      frames.set(id, callback);
      return id;
    },
    cancelAnimationFrame(id) {
      frames.delete(id);
    },
    require(id) {
      assert.equal(id, "react");
      return {
        useState(initial) {
          state = initialState ?? initial;
          return [
            state,
            (update) => {
              const next =
                typeof update === "function" ? update(state) : update;
              if (next !== state) {
                state = next;
                changes++;
              }
            },
          ];
        },
        useEffect(effect) {
          cleanup = effect();
        },
      };
    },
  });
  exports.useQuantityKeyboard(true, { current: input });
  const flush = () => {
    const pending = [...frames.values()];
    frames.clear();
    for (const callback of pending) callback();
  };
  flush();
  return {
    viewport,
    window,
    document,
    input,
    get state() {
      return { ...state };
    },
    get changes() {
      return changes;
    },
    get blurCount() {
      return blurCount;
    },
    update(properties, event = "resize") {
      Object.assign(viewport, properties);
      viewport.emit(event);
      flush();
    },
    advance(ms) {
      now += ms;
      for (const [id, timer] of [...timers])
        if (timer.due <= now) {
          timers.delete(id);
          timer.callback();
        }
    },
    cleanup() {
      cleanup?.();
    },
    flush,
  };
}

test("initial focus and address-bar movement do not dismiss the input", () => {
  const h = harness();
  h.update({ height: 750 });
  h.advance(1000);
  assert.deepEqual(h.state, { inset: 0, isOpen: false });
  assert.equal(h.blurCount, 0);
});

test("keyboard opens and iOS viewport panning does not look like closure", () => {
  const h = harness();
  h.update({ height: 500 });
  assert.deepEqual(h.state, { inset: 300, isOpen: true });
  h.update({ offsetTop: 200 }, "scroll");
  h.advance(1000);
  assert.deepEqual(h.state, { inset: 100, isOpen: true });
  assert.equal(h.blurCount, 0);
});

test("a transient full-height frame does not blur a keyboard that is still opening", () => {
  const h = harness();
  h.update({ height: 500 });
  h.update({ height: 800 });
  h.advance(100);
  assert.equal(h.state.isOpen, true);
  h.update({ height: 500 });
  h.advance(1000);
  assert.equal(h.state.isOpen, true);
  assert.equal(h.blurCount, 0);
});

test("open and close thresholds do not flap around the opening boundary", () => {
  const h = harness();
  h.update({ height: 675 });
  h.update({ height: 690 });
  h.advance(1000);
  assert.equal(h.state.isOpen, true);
  assert.equal(h.blurCount, 0);
});

test("identical resize and scroll measurements do not repeatedly update React state", () => {
  const h = harness();
  h.update({ height: 500 });
  const changes = h.changes;
  for (let count = 0; count < 20; count++) h.update({}, "scroll");
  assert.equal(h.changes, changes);
});

test("a settled keyboard close dismisses the focused input once", () => {
  const h = harness();
  h.update({ height: 500 });
  h.update({ height: 800 });
  h.advance(249);
  assert.equal(h.blurCount, 0);
  h.advance(1);
  assert.equal(h.blurCount, 1);
  assert.deepEqual(h.state, { inset: 0, isOpen: false });
  h.update({}, "scroll");
  h.advance(1000);
  assert.equal(h.blurCount, 1);
});

test("the close callback does not blur an input after focus moved elsewhere", () => {
  const h = harness();
  h.update({ height: 500 });
  h.update({ height: 800 });
  h.document.activeElement = {};
  h.advance(250);
  assert.equal(h.state.isOpen, false);
  assert.equal(h.blurCount, 0);
});

test("pinch zoom is not interpreted as a keyboard or a keyboard close", () => {
  const h = harness();
  h.update({ height: 500, scale: 2 });
  assert.equal(h.state.isOpen, false);
  h.update({ height: 500, scale: 1 });
  h.update({ height: 800 });
  h.update({ scale: 2 }, "scroll");
  h.advance(1000);
  assert.equal(h.blurCount, 0);
});

test("cleanup cancels pending frames, close timers and all listeners", () => {
  const h = harness();
  h.update({ height: 500 });
  h.update({ height: 800 });
  h.cleanup();
  h.advance(1000);
  h.flush();
  assert.equal(h.blurCount, 0);
  assert.equal(h.viewport.listenerCount, 0);
  assert.equal(h.window.listenerCount, 0);
});

test("a new editing session clears a stale keyboard measurement", () => {
  const h = harness({ initialState: { inset: 300, isOpen: true } });
  assert.deepEqual(h.state, { inset: 0, isOpen: false });
  assert.equal(h.blurCount, 0);
});

test("resizing webviews detect the keyboard even when no bottom inset is needed", () => {
  const h = harness();
  h.window.innerHeight = 500;
  h.update({ height: 500 });
  assert.deepEqual(h.state, { inset: 0, isOpen: true });
});

test("desktop environments without visualViewport remain editable", () => {
  const h = harness({ viewportMissing: true });
  h.advance(1000);
  assert.deepEqual(h.state, { inset: 0, isOpen: false });
  assert.equal(h.blurCount, 0);
  h.cleanup();
});
