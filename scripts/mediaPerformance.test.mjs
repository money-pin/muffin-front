import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const source = await readFile(
  new URL("../src/lib/mediaPlayback.ts", import.meta.url),
  "utf8",
);
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2023,
  },
}).outputText;

function setup({
  observerAvailable = true,
  hidden = false,
  rejectPlay = false,
} = {}) {
  const handlers = new Map();
  let callback;
  let disconnected = false;
  let played = 0;
  let paused = 0;
  const video = {
    play: () => {
      played++;
      return rejectPlay
        ? Promise.reject(new Error("autoplay blocked"))
        : Promise.resolve();
    },
    pause: () => {
      paused++;
    },
  };
  const document = {
    hidden,
    addEventListener: (name, fn) => handlers.set(name, fn),
    removeEventListener: (name, fn) => {
      assert.equal(handlers.get(name), fn);
      handlers.delete(name);
    },
  };
  const exports = {};
  vm.runInNewContext(compiled, {
    exports,
    document,
    IntersectionObserver: observerAvailable
      ? class {
          constructor(fn) {
            callback = fn;
          }
          observe(target) {
            assert.equal(target, video);
          }
          disconnect() {
            disconnected = true;
          }
        }
      : undefined,
  });
  const cleanup = exports.manageVideoPlayback(video);
  return {
    cleanup,
    handlers,
    document,
    count: () => ({ played, paused }),
    disconnected: () => disconnected,
    intersect: (visible) =>
      callback([{ target: video, isIntersecting: visible }]),
  };
}

test("video plays only while visible and pauses when scrolled out", () => {
  const s = setup();
  assert.equal(s.count().played, 0);
  s.intersect(true);
  assert.equal(s.count().played, 1);
  s.intersect(false);
  assert.equal(s.count().paused, 2);
  s.cleanup();
});

test("background stops playback and foreground resumes only visible video", () => {
  const s = setup();
  s.intersect(true);
  s.document.hidden = true;
  s.handlers.get("visibilitychange")();
  assert.equal(s.count().paused, 2);
  s.intersect(false);
  s.document.hidden = false;
  s.handlers.get("visibilitychange")();
  assert.equal(s.count().played, 1);
  s.intersect(true);
  assert.equal(s.count().played, 2);
  s.cleanup();
});

test("no IntersectionObserver falls back to document visibility", () => {
  const s = setup({ observerAvailable: false, hidden: true });
  assert.equal(s.count().played, 0);
  s.document.hidden = false;
  s.handlers.get("visibilitychange")();
  assert.equal(s.count().played, 1);
  s.cleanup();
});

test("autoplay rejection is caught without a page error", async () => {
  const s = setup({ observerAvailable: false, rejectPlay: true });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(s.count().played, 1);
  s.cleanup();
});

test("blocked autoplay retries once on the first tap and cleans up", async () => {
  const s = setup({ observerAvailable: false, rejectPlay: true });
  await new Promise((resolve) => setImmediate(resolve));
  assert.ok(s.handlers.has("touchend"));
  assert.ok(s.handlers.has("click"));
  s.handlers.get("touchend")();
  assert.equal(s.count().played, 2);
  assert.equal(s.handlers.has("touchend"), false);
  assert.equal(s.handlers.has("click"), false);
  await new Promise((resolve) => setImmediate(resolve));
  s.cleanup();
  assert.equal(s.handlers.size, 0);
});

test("cleanup disconnects listeners and ignores stale callbacks", () => {
  const s = setup();
  s.intersect(true);
  s.cleanup();
  assert.equal(s.disconnected(), true);
  assert.equal(s.handlers.size, 0);
  const previous = s.count();
  s.intersect(true);
  assert.deepEqual(s.count(), previous);
});

test("media keeps iOS inline autoplay attributes and defers decorative image decoding", async () => {
  const video = await readFile(
    new URL("../src/components/common/MuffinVideo.tsx", import.meta.url),
    "utf8",
  );
  for (const attribute of [
    "autoPlay",
    "muted",
    "playsInline",
    'preload="metadata"',
    "poster={VIDEO_POSTERS[src]}",
    "muffin-video",
  ])
    assert.ok(video.includes(attribute));
  for (const file of [
    "../src/pages/home/components/QuizBanner.tsx",
    "../src/pages/news/components/NewsFlowCta.tsx",
    "../src/pages/news/components/TodayNewsCarouselCard.tsx",
  ]) {
    const component = await readFile(new URL(file, import.meta.url), "utf8");
    assert.ok(component.includes('loading="lazy"'));
    assert.ok(component.includes('decoding="async"'));
  }
});
