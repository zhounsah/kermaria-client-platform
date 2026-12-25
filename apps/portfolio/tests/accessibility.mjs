import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { createRequire } from "node:module";
import { serve } from "../scripts/serve.mjs";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const profile = JSON.parse(readFileSync("generated/profile.json"));
const local = process.env.TEST_URL
  ? { url: process.env.TEST_URL, close() {} }
  : await serve();
const results = [];
mkdirSync("artifacts", { recursive: true });
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
try {
  for (const [width, scheme, en] of [
    [1440, "dark", false],
    [390, "light", true],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      colorScheme: scheme,
      reducedMotion: "reduce",
    });
    const prefix = en ? "en" : "fr";
    async function visit(path) {
      await page.goto(local.url + "/" + path);
      await page.waitForLoadState("load");
      await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
      await page.waitForTimeout(150);
    }
    async function check(screen) {
      const data = await page.evaluate(async () => {
        const r = await window.axe.run(document, {
          runOnly: {
            type: "tag",
            values: [
              "wcag2a",
              "wcag2aa",
              "wcag21a",
              "wcag21aa",
              "wcag22aa",
              "best-practice",
            ],
          },
        });
        return {
          pass: r.passes.length,
          incomplete: r.incomplete.map((x) => x.id),
          violations: r.violations.map((v) => ({
            rule: v.id,
            level: v.impact,
            nodes: v.nodes.map((n) => [n.target, n.failureSummary]),
          })),
        };
      });
      results.push({ width, scheme, screen, ...data });
    }
    await visit((en ? "en" : "index") + ".html#tour");
    await page.locator("#chapters button").first().waitFor();
    await check("home");
    await page.click("#find");
    await page.locator(".hits a").first().waitFor();
    await check("search");
    await page.keyboard.press("Escape");
    await page.click("#learn");
    await check("chapter");
    await page.keyboard.press("Escape");
    if (profile.photos.length) {
      await page.locator(".shot").first().click();
      await check("gallery");
      await page.keyboard.press("Escape");
    }
    if (width < 900) {
      await page.click("#menuTrigger");
      await check("mobile-menu");
      await page.keyboard.press("Escape");
    }
    await visit(prefix + "/" + profile.projects[0].id + ".html");
    await check("case");
    if (profile.articles?.length) {
      await visit(prefix + "/veille-" + profile.articles[0].id + ".html");
      await check("article");
    }
    await visit(en ? "resume.html" : "cv.html");
    await check("resume");
    await visit(en ? "presentation-en.html" : "presentation.html");
    await check("slide-setup");
    await page.click("#launch");
    await check("slide");
    if (profile.training) {
      await page.keyboard.press("Escape");
      await page.locator("#launch").waitFor();
      await page.locator(".presets button").nth(2).click();
      await page.click("#launch");
      await page.keyboard.press("PageDown");
      await page.keyboard.press("PageDown");
      await page.locator(".model").waitFor();
      await check("model");
    }
    for (const block of profile.training?.blocks || []) {
      for (const row of block.practice || []) {
        await visit("bundle/situations-" + prefix + ".html#" + row.id);
        await page.click("#expand");
        await check("practice-" + row.id);
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
  local.close();
}
const file = "artifacts/accessibility.json";
writeFileSync(file, JSON.stringify(results, null, 2));
const failures = results.filter((s) => s.violations.length);
for (const result of failures)
  console.error(
    result.screen,
    result.scheme,
    result.violations.map((v) => v.rule).join(" "),
  );
console.log(
  results.length +
    " automated screens. Review items that require manual checks in " +
    file,
);
assert.equal(failures.length, 0);
