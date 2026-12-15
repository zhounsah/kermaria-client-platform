import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { serve } from "../scripts/serve.mjs";
const current = process.env.TEST_URL
  ? { url: process.env.TEST_URL, close() {} }
  : await serve();
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  const issues = [];
  page.on("pageerror", (err) => issues.push(err.message));
  page.setDefaultTimeout(7500);
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (name, ...args) {
      return name.includes("webgl") ? null : original.call(this, name, ...args);
    };
  });
  for (const english of [false, true]) {
    const home = current.url + (english ? "/en.html" : "/index.html");
    await page.goto(home + "#story");
    await page.click("#g5");
    await page.locator(".lab-stage svg").waitFor();
    await page.click("#lab-net");
    await page.locator(".lab-poster svg").waitFor();
    await page.goto(home + "#baies");
    await page.locator("#still").waitFor();
    for (let i = 0; i < 12; i++) {
      await page.locator("#chapters button").nth(i).click();
      const w = await page.locator("#still").evaluate(async (image) => {
        await image.decode();
        return image.naturalWidth;
      });
      assert.ok(w > 0);
      assert.ok(
        (await page.locator("#still").getAttribute("src")).endsWith(
          "/poster" + i + ".webp",
        ),
      );
      assert.ok(
        (await page.locator("#readout").innerText())
          .toLowerCase()
          .includes(english ? "still" : "vue fixe"),
      );
      assert.equal(await page.locator(".gear").isVisible(), false);
    }
    await page.goto(
      current.url + (english ? "/presentation-en.html" : "/presentation.html"),
    );
    await page.locator(".presets button").nth(2).click();
    const slides = await page.locator("ol li").count();
    await page.click("#launch");
    for (let n = 0; n < slides; n++) {
      await page.waitForFunction(
        (number) => document.querySelector("progress")?.value === number,
        n + 1,
      );
      if (await page.locator(".model").count()) break;
      if (n + 1 < slides) await page.keyboard.press("PageDown");
    }
    await page.locator(".model img").evaluate((img) => img.decode());
  }
  assert.deepEqual(issues, []);
  console.log(
    "No WebGL (FR/EN): lab SVG, 12 static chapters and standalone deck OK",
  );
} finally {
  await browser.close();
  current.close();
}
