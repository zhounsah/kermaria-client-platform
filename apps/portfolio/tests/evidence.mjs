import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { serve } from "../scripts/serve.mjs";
const profile = JSON.parse(readFileSync("generated/profile.json"));
if (!profile.e5) process.exit(0);
const { cases } = profile.e5,
  all = cases.flatMap((c) => c.proofs).length;
const b = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
const server = process.env.TEST_URL ? null : await serve();
const url = server?.url || process.env.TEST_URL;
try {
  for (const lang of ["fr", "en"]) {
    const page = await b.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    const errors = [];
    page.setDefaultTimeout(4800);
    page.on("pageerror", (err) => errors.push(err.message));
    await page.goto(url + "/bundle/e5-" + lang + ".html#pieces");
    const rows = page.locator(".e-results a");
    assert.equal(await rows.count(), all);
    for (const key of new Set(
      cases.flatMap((c) => c.matches.map((m) => m[0])),
    )) {
      await page.selectOption("#e-code", key);
      const expected = cases.flatMap((c) =>
        c.proofs.flatMap((_, i) =>
          c.matches.some((m) => m[0] === key && m[2] === i + 1)
            ? ["#" + c.id + "-p" + (i + 1)]
            : [],
        ),
      );
      assert.deepEqual(
        await rows.evaluateAll((items) => items.map((a) => a.hash)),
        expected,
      );
    }
    await page.click("#e-clear");
    const pending = cases.filter((x) => x.pending);
    if (pending.length) {
      await page.selectOption("#e-a", "pending");
      assert.equal(
        await rows.count(),
        pending.reduce((n, c) => n + c.proofs.length, 0),
      );
      await page.click("#e-clear");
    }
    await page.selectOption("#e-a", "public");
    assert.equal(
      await rows.count(),
      cases.reduce(
        (n, c) => n + (c.evidenceLinks?.filter((v) => v.length).length || 0),
        0,
      ),
    );
    await page.click("#e-clear");
    const target = await rows.last().getAttribute("href");
    await rows.last().click();
    await page.waitForSelector(target + "[open]");
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      390,
    );
    assert.deepEqual(errors, []);
    await page.close();
    console.log(lang, all, "items and all skill filters OK");
  }
} finally {
  await b.close();
  server?.close();
}
