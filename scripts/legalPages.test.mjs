import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";
import * as jsxRuntime from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const compile = (source, imports = {}) => {
  const result = {};
  const code = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  new Function("exports", "require", code)(result, (id) => {
    if (id === "react/jsx-runtime") return jsxRuntime;
    if (id in imports) return { __esModule: true, ...imports[id] };
    throw new Error(`Unexpected import: ${id}`);
  });
  return result;
};
const legalDocuments = {};
for (const kind of ["terms", "privacy"]) {
  legalDocuments[kind] = compile(
    await read(`src/pages/legal/content/${kind}.ts`),
  )[`${kind}Document`];
}
const Content = compile(
  await read("src/pages/legal/LegalDocumentContent.tsx"),
  {
    "./legalDocuments": { legalDocuments },
  },
).default;
const render = (kind) =>
  renderToStaticMarkup(jsxRuntime.jsx(Content, { kind }));
const decode = (html) =>
  html
    .replace(/<[^>]*>/g, "")
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'")
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
function* bodyTexts(nodes) {
  for (const node of nodes) {
    if (node.type === "paragraph") yield node.text;
    else
      for (const item of node.items) {
        yield item.text;
        yield* bodyTexts(item.children);
      }
  }
}
const documentText = (document) =>
  [
    document.title,
    ...bodyTexts(document.intro),
    ...document.chapters.flatMap((chapter) => [
      chapter.title ?? "",
      ...chapter.sections.flatMap((section) => [
        section.title,
        ...bodyTexts(section.body),
      ]),
    ]),
  ].join("\n");

test("withdrawal section states the 30-day rejoin restriction", () => {
  const section = legalDocuments.terms.chapters
    .flatMap((chapter) => chapter.sections)
    .find((section) => section.title.startsWith("제18조"));
  assert.deepEqual(
    section.body[0].items.map((item) => item.number),
    [1, 2, 3, 4],
  );
  assert.match(section.body[0].items[3].text, /30일/);
  assert.ok(
    documentText(legalDocuments.privacy).includes(
      "재가입 제한 확인용 이메일: 탈퇴 후 30일",
    ),
  );
  assert.ok(
    documentText(legalDocuments.privacy).includes("이전받는 자: Google LLC"),
  );
  for (const document of Object.values(legalDocuments)) {
    assert.ok(!documentText(document).includes("【"));
    assert.ok(!documentText(document).includes("재가입 제한 기간"));
  }
});

test("updated operational text is retained and internal meeting notes are excluded", () => {
  const terms = documentText(legalDocuments.terms);
  const privacy = documentText(legalDocuments.privacy);
  assert.ok(terms.includes("평일 10:00~18:00"));
  assert.ok(terms.includes("영업일 기준 3일 이내"));
  assert.ok(terms.includes("서비스 운영 정보"));
  assert.ok(privacy.includes("문의 처리 완료 후 30일"));
  for (const text of [terms, privacy]) {
    for (const privateNote of [
      "### 1. 연령 확인 정책",
      "AGE_VERIFICATION_PENDING",
      "카톡 요청사항",
      "@한서경",
    ]) {
      assert.ok(!text.includes(privateNote));
    }
  }
});

for (const [kind, count] of [
  ["terms", 22],
  ["privacy", 15],
]) {
  test(`${kind} renders every structured paragraph and article`, () => {
    const html = render(kind);
    const text = decode(html);
    for (const line of documentText(legalDocuments[kind])
      .split("\n")
      .filter(Boolean)) {
      assert.ok(text.includes(line), `Missing paragraph: ${line.slice(0, 50)}`);
    }
    const articles = legalDocuments[kind].chapters
      .flatMap((chapter) => chapter.sections)
      .filter((section) => /^제\d+조/.test(section.title));
    assert.equal(articles.length, count);
    assert.equal(
      (html.match(/2026\.12\.30부터 시행합니다\./g) ?? []).length,
      1,
    );
    assert.ok(!html.includes("시행일:"));
    assert.ok(!html.includes("v1.0"));
    assert.ok(!html.includes("<script"));
  });
}

test("document layout keeps Figma typography and semantic nested lists", () => {
  for (const kind of ["terms", "privacy"]) {
    const html = render(kind);
    assert.match(html, /text-body-14-rg/);
    assert.match(html, /안내드립니다\./);
    assert.match(html, /class="sr-only"/);
    assert.match(html, /list-decimal.*?pl-\[21px\]/);
    assert.match(html, /list-disc.*?pl-\[21px\]/);
    assert.match(html, /<li value="1">/);
    assert.match(html, /<li[^>]*>[^<]+<ul/);
    assert.ok(!html.includes("<ol><ul"));
  }
  assert.equal(legalDocuments.terms.chapters.length, 5);
});

test("each page renders its designated introduction below the guide heading", () => {
  const leads = {
    terms:
      '머핀(이하 "회사")이 제공하는 서비스를 이용해 주셔서 감사합니다. 서비스 이용 전 아래 약관을 확인해 주세요.',
    privacy:
      '머핀(이하 "회사")은 "머핀(Muffin)" 서비스를 제공하면서 「개인정보 보호법」 등 관련 법령에 따라 회원의 개인정보를 보호하고, 이와 관련한 고충을 신속하게 처리하기 위해 다음과 같이 개인정보처리방침을 정합니다.',
  };
  for (const [kind, lead] of Object.entries(leads)) {
    const html = decode(render(kind));
    assert.ok(html.indexOf(lead) > html.indexOf("안내드립니다."));
    assert.ok(html.indexOf(lead) < html.indexOf("제1조"));
    assert.ok(
      !decode(render(kind === "terms" ? "privacy" : "terms")).includes(lead),
    );
  }
});

test("policy modules use typed data without Markdown imports or runtime parsing", async () => {
  const registry = await read("src/pages/legal/legalDocuments.ts");
  const renderer = await read("src/pages/legal/LegalDocumentContent.tsx");
  assert.ok(!registry.includes(".md"));
  assert.ok(!registry.includes("?raw"));
  assert.ok(!renderer.includes("parseLegalBody"));
  assert.ok(!renderer.includes("structureLegalDocument"));
});

test("embedded HTML in typed policy text is escaped, not executed", () => {
  const document = legalDocuments.terms;
  const saved = document.intro;
  try {
    document.intro = [
      { type: "paragraph", text: '<script>alert("example")</script>' },
    ];
    const html = render("terms");
    assert.ok(!html.includes("<script>"));
    assert.ok(html.includes("&lt;script&gt;"));
  } finally {
    document.intro = saved;
  }
});

test("explicit list numbering and nested lists survive rendering", () => {
  const html = render("terms");
  assert.match(html, /<li value="3">/);
  assert.match(html, /<li value="4">/);
  assert.match(html, /<li value="3">[^<]+<ul/);
});

test("legal routes are registered outside authentication guards", async () => {
  const router = await read("src/routes/router.tsx");
  const authStart = router.indexOf("element: <RequireAuth");
  for (const path of ["terms", "privacy"]) {
    const position = router.indexOf(`path: "${path}"`);
    assert.ok(position >= 0 && position < authStart);
  }
});

test("signup and settings use the same public legal paths", async () => {
  const signup = await read("src/pages/auth/components/SocialAuthSheet.tsx");
  const settings = await read("src/pages/my/MySettingsPage.tsx");
  for (const path of ["terms", "privacy"]) {
    assert.ok(signup.includes(`to="/${path}"`));
    assert.ok(settings.includes(`navigate("/${path}")`));
  }
  assert.ok(!settings.includes("PrivacyPolicyModal"));
});

test("a directly opened legal page has a fallback when no in-app history exists", async () => {
  const page = await read("src/pages/legal/LegalDocumentPage.tsx");
  assert.match(page, /window\.history\.state\?\.idx/);
  assert.match(page, /navigate\(-1\)/);
  assert.match(page, /navigate\("\/login", \{ replace: true \}\)/);
});

const sheetSource = await read("src/pages/auth/components/SocialAuthSheet.tsx");
const stub = ({ children }) => jsxRuntime.jsx("div", { children });
const Sheet = compile(sheetSource, {
  react: { useState: (initial) => [initial, () => {}] },
  "react-router-dom": {
    Link: ({ to, children, className }) =>
      jsxRuntime.jsx("a", { href: to, className, children }),
    useNavigate: () => () => {},
  },
  "@/components/common/BottomSheet": { default: stub },
  "@/components/common/GoogleLoginButton": {
    default: ({ label }) => jsxRuntime.jsx("button", { children: label }),
  },
  "@/components/common/SocialLoginButton": {
    default: ({ label }) => jsxRuntime.jsx("button", { children: label }),
  },
  "@/lib/analytics": {},
  "@/lib/mypageApi": {},
  "@/lib/notificationNavigation": {
    resolvePostLoginDestination: (entry) => entry,
  },
  "@/lib/socialLogin": { isNativeApp: () => true },
}).default;

for (const [mode, title, action, prefix] of [
  ["signup", "회원가입을 완료하고", "계속하기", "회원가입"],
  ["login", "매일 가볍게 즐기는", "로그인", "로그인"],
]) {
  test(`${mode} uses its own Figma title, button labels and legal introduction`, () => {
    const html = renderToStaticMarkup(
      jsxRuntime.jsx(Sheet, { mode, isOpen: true, onClose: () => {} }),
    );
    assert.ok(html.includes(title));
    assert.ok(
      decode(html).includes(
        `${prefix} 시 이용약관 및 개인정보처리방침에 동의합니다.`,
      ),
    );
    for (const provider of ["Kakao", "Apple", "Google"])
      assert.ok(html.includes(`${provider}로 ${action}`));
    assert.match(html, /href="\/terms"/);
    assert.match(html, /href="\/privacy"/);
    assert.match(html, /text-primary underline/);
    assert.match(html, /max-w-\[390px\]/);
    assert.match(html, /overflow-y-auto/);
  });
}

test("social buttons use local Figma icons and keep each provider's size and spacing", async () => {
  const imports = {};
  for (const provider of ["apple", "google", "kakao"]) {
    const assetPath = `@/assets/social-${provider}.svg`;
    imports[assetPath] = { default: assetPath };
    const svg = await read(`src/assets/social-${provider}.svg`);
    assert.match(svg, /<svg[^>]+viewBox=/);
  }
  const Button = compile(
    await read("src/components/common/SocialLoginButton.tsx"),
    imports,
  ).default;
  for (const [provider, width, height, gap] of [
    ["kakao", 18, 18, "gap-2"],
    ["apple", 15, 18.75, "gap-[9px]"],
    ["google", 18, 18, "gap-[10px]"],
  ]) {
    const html = renderToStaticMarkup(
      jsxRuntime.jsx(Button, { provider, label: "test", disabled: true }),
    );
    assert.ok(html.includes(`width="${width}"`));
    assert.ok(html.includes(`height="${height}"`));
    assert.ok(html.includes(gap));
    assert.ok(html.includes("h-12"));
    assert.ok(html.includes("disabled"));
    assert.ok(!html.includes("figma.com"));
  }
});
