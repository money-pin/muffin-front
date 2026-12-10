import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const script = fileURLToPath(
  new URL("./measureInitialBundle.mjs", import.meta.url),
);

async function fixture(
  run,
  manifest = {
    "index.html": {
      file: "assets/entry.js",
      imports: ["shared"],
      dynamicImports: ["src/pages/home/HomePage.tsx"],
    },
    shared: { file: "assets/shared.js", imports: ["shared"] },
    "src/pages/home/HomePage.tsx": {
      file: "assets/home.js",
      imports: ["shared"],
      isDynamicEntry: true,
    },
  },
) {
  const directory = await mkdtemp(path.join(tmpdir(), "muffin-bundle-test-"));
  try {
    await mkdir(path.join(directory, "assets"));
    await mkdir(path.join(directory, ".vite"));
    await writeFile(
      path.join(directory, ".vite/manifest.json"),
      JSON.stringify(manifest),
    );
    await writeFile(path.join(directory, "assets/entry.js"), "e".repeat(100));
    await writeFile(path.join(directory, "assets/shared.js"), "s".repeat(50));
    await writeFile(path.join(directory, "assets/home.js"), "h".repeat(75));
    await writeFile(path.join(directory, "assets/demo.mp4"), "v".repeat(25));
    await run((...args) =>
      spawnSync(process.execPath, [script, directory, ...args], {
        encoding: "utf8",
      }),
    );
  } finally {
    // 이번 테스트가 생성한 임시 디렉터리만 정리한다.
    assert.equal(path.dirname(directory), path.resolve(tmpdir()));
    assert.ok(path.basename(directory).startsWith("muffin-bundle-test-"));
    await rm(directory, { recursive: true, force: true });
  }
}

test("entry measurement includes shared static imports once, not future pages", async () => {
  await fixture(async (run) => {
    const result = run();
    assert.equal(result.status, 0, result.stderr);
    const report = JSON.parse(result.stdout);
    assert.equal(report.entry.bytes, 150);
    assert.equal(report.entry.files.length, 2);
    assert.equal(report.routes["/home"].bytes, 225);
    assert.equal(report.totalJavaScriptBytes, 225);
    assert.equal(report.dynamicEntries, 1);
    assert.equal(report.assetsByType[".mp4"].bytes, 25);
    assert.ok(report.entry.gzipBytes > 0);
  });
});

test("explicit entry budget fails above the limit and passes at the limit", async () => {
  await fixture(async (run) => {
    assert.equal(run("--max-entry=150").status, 0);
    const exceeded = run("--max-entry=149");
    assert.equal(exceeded.status, 1);
    assert.match(exceeded.stderr, /exceeds budget/);
    assert.notEqual(run("--max-entry=invalid").status, 0);
  });
});

test("a missing application entry fails instead of reporting a misleading zero", async () => {
  await fixture(async (run) => {
    const result = run();
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Build with vite build --manifest first/);
  }, {});
});
