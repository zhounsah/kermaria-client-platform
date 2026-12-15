import { chromium } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const source = JSON.parse(readFileSync("generated/profile.json"));
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
try {
  for (const lang of ["fr", "en"]) {
    const page = await browser.newPage({
      viewport: { width: 1366, height: 768 },
      reducedMotion: "reduce",
    });
    const errors = [],
      requests = [];
    page.setDefaultTimeout(5000);
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (req) => {
      if (/^https?:/.test(req.url())) requests.push(req.url());
    });
    await page.context().setOffline(true);
    await page.goto(
      pathToFileURL(
        resolve(
          "out",
          lang === "fr" ? "presentation.html" : "presentation-en.html",
        ),
      ).href,
    );
    assert.equal(await page.locator("#return").count(), 0);
    const rows = page.locator("ol li");
    await page.locator("#launch").waitFor();
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 820 });
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        width,
      );
    }
    const first = await rows.first().locator("span").innerText();
    await page.locator(".down").first().click();
    assert.equal(await rows.nth(1).locator("span").innerText(), first);
    let n = await rows.count();
    await page.locator(".remove").first().click();
    assert.equal(await rows.count(), n - 1);
    await page.click("#add");
    assert.equal(await rows.count(), n);
    for (const preset of [0, 1, 2]) {
      await page.locator(".presets button").nth(preset).click();
      const count = await rows.count();
      await page.setViewportSize(
        preset === 0
          ? { width: 844, height: 390 }
          : preset === 1
            ? { width: 1024, height: 768 }
            : { width: 1280, height: 720 },
      );
      await page.click("#launch");
      await page.locator("#slide-title").waitFor();
      await page.click("#timer");
      assert.equal(
        await page.locator("#timer").getAttribute("aria-pressed"),
        "false",
      );
      for (let i = 0; i < count; i++) {
        assert.ok((await page.locator("#slide-title").innerText()).length > 0);
        if (await page.locator(".model").count()) {
          await page.locator(".model canvas").waitFor();
          await page.locator(".model-commands button").last().click();
          assert.ok(
            (await page.locator("#slide-title").textContent()).includes(
              String(source.production.reduce((a, b) => a + b, 0)),
            ) || !source.resume,
          );
        }
        const size = await page.evaluate(() => [
          document.documentElement.scrollWidth - innerWidth,
          document.documentElement.scrollHeight - innerHeight,
        ]);
        assert.deepEqual(
          size,
          [0, 0],
          "slide does not fit: " + lang + "/" + preset + "/" + i,
        );
        await page.keyboard.press("PageDown");
      }
      await page.locator(".qr img").waitFor();
      await page.keyboard.press("Home");
      assert.equal(
        await page.locator("#slide-title").textContent(),
        source.name,
      );
      await page.click("#finish");
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(requests, []);
    await page.close();
    console.log(
      "Offline " +
        lang +
        " OK: 3 presets, 5 widths, order, delete/add, keyboard, timer, WebGL, QR, no network requests",
    );
  }
} finally {
  await browser.close();
}
