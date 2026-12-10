import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { gzipSync } from "node:zlib";

const directory = path.resolve(
  process.argv.slice(2).find((argument) => !argument.startsWith("--")) ??
    "dist",
);
const manifest = JSON.parse(
  await readFile(path.join(directory, ".vite/manifest.json"), "utf8"),
);
if (!manifest["index.html"])
  throw new Error("Build with vite build --manifest first");

function graph(key, collected = new Set()) {
  if (collected.has(key)) return collected;
  const chunk = manifest[key];
  if (!chunk) throw new Error(`Missing manifest chunk: ${key}`);
  collected.add(key);
  for (const imported of chunk.imports ?? []) graph(imported, collected);
  return collected;
}
async function measure(keys) {
  const files = [...new Set([...keys].map((key) => manifest[key].file))].filter(
    (file) => file.endsWith(".js"),
  );
  const buffers = await Promise.all(
    files.map((file) => readFile(path.join(directory, file))),
  );
  return {
    files,
    bytes: buffers.reduce((sum, buffer) => sum + buffer.length, 0),
    gzipBytes: buffers.reduce(
      (sum, buffer) => sum + gzipSync(buffer).length,
      0,
    ),
  };
}
const entry = graph("index.html");
const routes = {};
for (const [route, source] of [
  ["/login", "src/pages/auth/StartPage.tsx"],
  ["/onboarding", "src/pages/onboarding/OnboardingPage.tsx"],
  ["/home", "src/pages/home/HomePage.tsx"],
  ["/news", "src/pages/news/NewsPage.tsx"],
  ["/news/:newsId", "src/pages/news/NewsDetailPage.tsx"],
  ["/notifications/open", "src/pages/NotificationOpenPage.tsx"],
  ["/quiz", "src/pages/quiz/QuizPage.tsx"],
  ["/invest", "src/pages/invest/trade/InvestPage.tsx"],
  ["/invest/stats", "src/pages/invest/stats/StatsPage.tsx"],
  ["/invest/ranking", "src/pages/invest/ranking/RankingPage.tsx"],
  ["/my", "src/pages/my/MyPage.tsx"],
]) {
  const keys = new Set(entry);
  if (manifest[source]) for (const key of graph(source)) keys.add(key);
  // /invest와 하위 화면은 부모 InvestLayout 청크도 함께 필요하다.
  if (
    route.startsWith("/invest") &&
    manifest["src/pages/invest/InvestLayout.tsx"]
  )
    for (const key of graph("src/pages/invest/InvestLayout.tsx")) keys.add(key);
  routes[route] = await measure(keys);
}
const assetNames = await readdir(path.join(directory, "assets"));
const allJavaScript = await Promise.all(
  assetNames
    .filter((name) => name.endsWith(".js"))
    .map((name) => readFile(path.join(directory, "assets", name))),
);
const assetsByType = {};
const largestAssets = [];
for (const name of assetNames) {
  const bytes = (await readFile(path.join(directory, "assets", name))).length;
  const type = path.extname(name);
  const group = (assetsByType[type] ??= { count: 0, bytes: 0 });
  group.count++;
  group.bytes += bytes;
  largestAssets.push({ file: name, bytes });
}
const initial = await measure(entry);
console.log(
  JSON.stringify(
    {
      directory,
      entry: initial,
      routes,
      assetsByType,
      largestAssets: largestAssets
        .sort((a, b) => b.bytes - a.bytes)
        .slice(0, 10),
      totalJavaScriptBytes: allJavaScript.reduce(
        (sum, buffer) => sum + buffer.length,
        0,
      ),
      dynamicEntries: Object.values(manifest).filter(
        (chunk) => chunk.isDynamicEntry,
      ).length,
    },
    null,
    2,
  ),
);
// 호출자가 지정한 초기 JS 예산으로 회귀 여부를 확인한다.
const budget = process.argv.find((argument) =>
  argument.startsWith("--max-entry="),
);
if (budget) {
  const limit = Number(budget.split("=")[1]);
  if (!Number.isFinite(limit) || limit <= 0)
    throw new Error("Invalid entry budget");
  if (initial.bytes > limit) {
    console.error(
      `Initial JavaScript ${initial.bytes} exceeds budget ${limit}`,
    );
    process.exitCode = 1;
  }
}
