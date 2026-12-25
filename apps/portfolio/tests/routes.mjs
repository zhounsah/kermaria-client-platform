import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { chromium } from "@playwright/test";
import { serve } from "../scripts/serve.mjs";
const data = JSON.parse(readFileSync("generated/profile.json"));
const prefix = process.env.PORTFOLIO_BASE ?? "/portfolio-v2";
const host = "https://zacharyhounsa.ovh";
const root = process.env.TEST_URL
  ? { url: process.env.TEST_URL, close() {} }
  : await serve();
const pages = [
  "index.html",
  "en.html",
  "cv.html",
  "resume.html",
  ...data.projects
    .map((p) => p.id)
    .concat((data.articles || []).map((a) => "veille-" + a.id))
    .flatMap((id) => ["fr/" + id + ".html", "en/" + id + ".html"]),
];
const xmlPath = "out/sitemap.xml";
const abs = (path) => host + (path === "index.html" ? "/" : "/" + path);
if (!prefix) {
  const links = Array.from(
    readFileSync(xmlPath, "utf8").matchAll(/<loc>(.*?)<\/loc>/g),
    (m) => m[1],
  );
  assert.deepEqual(links.sort(), pages.map(abs).sort());
} else assert.ok(!existsSync(xmlPath));
const ids = new Map(),
  edges = [],
  errors = [],
  seen = new Set();
const virtual = new Set([
  "baies",
  "nvme",
  "air",
  "boot",
  "hyperv",
  "stockage",
  "eclate",
  "prod",
  "cpu",
  "raid",
  "facade",
  "memoire",
]);
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
try {
  const page = await browser.newPage({
    viewport: { width: 360, height: 800 },
    reducedMotion: "reduce",
  });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push([r.status(), r.url()]);
  });
  for (const path of pages) {
    await page.goto(root.url + "/" + path, { waitUntil: "load" });
    const detail = await page.evaluate(() => {
      let selector = (s) => [...document.querySelectorAll(s)];
      const data = selector("[id]").map((e) => e.id);
      return {
        ids: data,
        repeat: data.filter((s, i) => i !== data.indexOf(s)),
        head: selector("h1").map((x) => x.textContent),
        canonical: selector("link[rel=canonical]").map((a) => a.href),
        alternate: selector("link[rel=alternate]").map((a) => [
          a.hreflang,
          a.href,
        ]),
        title: document.title,
        language: document.documentElement.lang,
        width: document.documentElement.scrollWidth,
        internal: selector("a[href]")
          .filter((a) => a.origin === location.origin)
          .map((a) => [a.pathname, a.hash]),
        unlabeled: selector("a:not([aria-label]),button:not([aria-label])")
          .filter((e) => e.getClientRects().length && !e.textContent.trim())
          .map((e) => e.id),
        smallTargets: [...document.querySelectorAll("button,a,input,select")]
          .filter(
            (e) =>
              e.getClientRects().length &&
              (e.getBoundingClientRect().height < 24 ||
                e.getBoundingClientRect().width < 24),
          )
          .map((e) => [e.id, e.className]),
        missing: selector("img:not([alt])").length,
      };
    });
    const lang = /^en[./]|^resume/.test(path) ? "en" : "fr";
    assert.equal(detail.language, lang, path);
    assert.equal(detail.width, 360, path);
    assert.deepEqual(detail.repeat, [], path);
    assert.equal(detail.head.length, 1, path);
    assert.ok(detail.head[0] && detail.title, path);
    if (seen.has(detail.title)) errors.push([path, "duplicate title"]);
    seen.add(detail.title);
    assert.deepEqual(detail.canonical, [abs(path)], path);
    assert.equal(detail.alternate.length, 3, path);
    assert.equal(
      detail.alternate.find((a) => a[0] === lang)[1],
      abs(path),
      path,
    );
    assert.deepEqual(detail.unlabeled, [], path);
    assert.equal(detail.missing, 0, path);
    assert.deepEqual(detail.smallTargets, [], path);
    ids.set(path, new Set(detail.ids));
    for (const [name, hash] of detail.internal)
      edges.push({
        from: path,
        to:
          !prefix && name === "/"
            ? "index.html"
            : name.slice(prefix.length + 1),
        fragment: hash.slice(1),
      });
  }

  for (const lang of ["fr", "en"]) {
    const items = JSON.parse(
      readFileSync("out/bundle/search-" + lang + ".json", "utf8"),
    );
    const practice =
      data.training?.blocks.flatMap((b) => b.practice || []) || [];
    if (practice.length) {
      const key = "bundle/situations-" + lang + ".html";
      assert.ok(existsSync("out/" + key));
      ids.set(key, new Set(practice.map((s) => s.id)));
    }
    if (data.e5) {
      const key = "bundle/e5-" + lang + ".html";
      ids.set(
        key,
        new Set(
          Array.from(
            readFileSync("out/" + key, "utf8").matchAll(/\bid="([^"]+)"/g),
            (m) => m[1],
          ),
        ),
      );
    }
    if (data.projects.some((p) => p.studio)) {
      const key = "bundle/immersion-" + lang + ".html";
      ids.set(
        key,
        new Set(
          Array.from(
            readFileSync("out/" + key, "utf8").matchAll(/\bid="([^"]+)"/g),
            (m) => m[1],
          ),
        ),
      );
    }
    for (const item of items) {
      const [to, fragment = ""] = item.path.split("#");
      edges.push({ from: "search-" + lang, to: to.split("?")[0], fragment });
    }
  }
  for (const { from, to, fragment } of edges) {
    if (!ids.has(to) && !existsSync("out/" + decodeURIComponent(to)))
      errors.push([from, to, "missing target"]);
    if (
      fragment &&
      !ids.get(to)?.has(fragment) &&
      !(virtual.has(fragment) && ["index.html", "en.html"].includes(to))
    )
      errors.push([from, to, fragment]);
  }
} finally {
  await browser.close();
  root.close();
}
assert.deepEqual(errors, []);
console.log(
  pages.length +
    " pages, " +
    edges.length +
    " internal links and anchors checked at 360px, canonical URLs, titles, language variants and sitemap OK",
);
