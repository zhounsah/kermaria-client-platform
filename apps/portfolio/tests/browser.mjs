import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { serve } from "../scripts/serve.mjs";
import { readFileSync, mkdirSync } from "node:fs";
const p = JSON.parse(readFileSync("generated/profile.json"));
const server = process.env.TEST_URL
  ? { url: process.env.TEST_URL, close() {} }
  : await serve();
const url = server.url;
const errors = new Set();
mkdirSync("artifacts", { recursive: true });
try {
  const browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "msedge",
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 910 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(7500);
    page.on("pageerror", (err) => errors.add(err.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.add(r.status() + " " + r.url());
    });
    page.on("console", (m) => {
      if (m.type() === "error") errors.add(m.text().slice(0, 200));
    });
    await page.goto(url + "/index.html");
    await page.locator("#chapters button").first().waitFor();
    assert.equal(await page.locator("#chapters button").count(), 12);
    await page.screenshot({ path: "artifacts/home.jpg", quality: 90 });
    await page.click("#action");
    await page.waitForTimeout(500);
    await page.click("#play");
    await page.click("#chapters button:nth-child(3)");
    await page.click("#overhead");
    assert.equal(await page.getAttribute("#overhead", "aria-pressed"), "true");
    await page.click("#learn");
    await page.keyboard.press("Escape");
    await page.click("#g5");
    assert.equal(await page.getAttribute("#g5", "aria-pressed"), "true");
    if (p.photos.length) {
      await page.locator(".shot").first().click();
      await page.keyboard.press("ArrowLeft");
      assert.equal(
        await page.locator("#pictureTitle").innerText(),
        p.photos.at(-1)[1],
      );
      await page.keyboard.press("Escape");
    }
    await page.locator("#projects .filters button").nth(1).click();
    await page.locator(".project").first().click();
    await page.locator(".detail").waitFor();
    await page.click("#lang");
    await page.waitForURL(/\/en\//);
    await page.click(".logo");
    await page.waitForURL(/\/en.html/);
    await page.locator("#chapters button").first().waitFor();
    await page.click("#theme");
    for (const width of [1920, 1366, 1024, 901, 900, 768, 390, 320]) {
      await page.setViewportSize({ width, height: width > 900 ? 810 : 844 });
      await page.waitForTimeout(90);
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        width,
      );
      if (width === 390)
        await page.screenshot({ path: "artifacts/mobile.jpg" });
    }
    for (const c of ["#prod", "#baies", "#eclate"]) {
      await page.goto(url + "/index.html" + c);
      await page.waitForTimeout(300);
    }
    await page.click('a[href="#infra"]');
    assert.equal(
      await page.locator(".units i").count(),
      p.production.reduce((a, b) => a + b, 0),
    );
    for (const file of ["cv", "resume"]) {
      const res = await page.request.get(url + "/bundle/" + file + ".pdf");
      assert.equal(res.status(), 200);
      assert.equal((await res.body()).toString("ascii", 0, 4), "%PDF");
    }
    assert.deepEqual([...errors], []);
    console.log(
      "PASS",
      url,
      "8 widths, both languages, PDF, gallery, filters, projects and WebGL",
    );
  } finally {
    await browser.close();
  }
} finally {
  server.close();
}
