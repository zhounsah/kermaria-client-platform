import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "@playwright/test";
import { serve } from "../scripts/serve.mjs";
import { readFileSync, mkdirSync } from "node:fs";

const profile = JSON.parse(readFileSync("generated/profile.json"));
const local = process.env.TEST_URL
  ? { url: process.env.TEST_URL, close() {} }
  : await serve();
mkdirSync("artifacts", { recursive: true });
const failures = [];
const engines = { chrome: chromium, firefox, webkit };
for (const [kind, engine] of Object.entries(engines)) {
  let browser;
  try {
    browser = await engine.launch(
      kind === "chrome" ? { channel: "chrome" } : {},
    );
    for (const lang of ["fr", "en"]) {
      const compact = lang === "fr";
      const page = await browser.newPage({
        reducedMotion: "reduce",
        viewport: compact
          ? { width: 390, height: 844 }
          : { width: 1366, height: 768 },
        colorScheme: compact ? "dark" : "light",
        hasTouch: compact,
      });
      page.setDefaultTimeout(9000);
      page.on("pageerror", (err) => failures.push([kind, lang, err.message]));
      page.on("response", (r) => {
        if (r.status() >= 400) failures.push([kind, lang, r.status(), r.url()]);
      });
      const url = local.url + "/" + (compact ? "index" : "en") + ".html";
      await page.goto(url);
      await page.locator("#identity").waitFor();
      // Test what the document can actually observe; browser privacy policies
      // can report a different preferred theme on HTTPS than on localhost.
      const preference = await page.evaluate(
        () => matchMedia("(prefers-color-scheme: dark)").matches,
      );
      await page.waitForFunction(
        (desired) => document.body.classList.contains("dark") === desired,
        preference,
      );
      if (preference !== compact)
        console.log(
          kind,
          lang,
          "Browser reports",
          preference ? "dark" : "light",
          "instead of emulation",
        );
      const switchTheme = async () => {
        await page.click("#theme");
        return page.evaluate(() => document.body.classList.contains("dark"));
      };
      assert.equal(await switchTheme(), !preference);
      await page.reload();
      await page.waitForFunction(
        (wasDark) =>
          localStorage.getItem("zhh.theme") === (wasDark ? "light" : "dark") &&
          document.querySelector("#theme").ariaPressed === String(wasDark) &&
          document.body.classList.contains("dark") !== wasDark,
        preference,
      );
      assert.equal(await switchTheme(), preference);
      assert.equal(await page.locator("h1").textContent(), profile.name);
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        compact ? 390 : 1366,
      );
      await page.screenshot({
        path: "artifacts/" + kind + "-" + lang + ".jpg",
      });
      await page.click("#find");
      await page.fill("#finder input", "test-search-unmatched");
      await page.keyboard.press("Escape");
      await page.locator("#finder").waitFor({ state: "hidden" });
      if (compact) {
        await page.tap("#menuTrigger");
        await page.tap('#nav a[href="#path"]');
        assert.equal(await page.locator("#nav").isVisible(), false);
      } else await page.click('#nav a[href="#path"]');
      await page.waitForFunction(
        () =>
          document
            .querySelector('#nav a[href="#path"]')
            .getAttribute("aria-current") === "location",
      );
      if (profile.portrait)
        await page.locator(".interest-picker button").last().click();
      if (profile.training) {
        await page.click("#formation button:last-child");
        assert.match(await page.locator("#unit small").innerText(), /E7/);
      }
      await page.goto(url + "#baies");
      await page.locator("#chapters button").first().waitFor();
      assert.equal(await page.locator("#chapters button").count(), 12);
      assert.equal(await page.locator('#tour [aria-label*=" / "]').count(), 0);
      assert.equal(
        await page.getAttribute("#clock", "aria-label"),
        lang === "fr" ? "Temps écoulé" : "Elapsed time",
      );
      assert.equal(
        await page.getAttribute("#zoomIn", "aria-label"),
        lang === "fr" ? "Zoomer" : "Zoom in",
      );
      const fallback = await page.locator("#still").isVisible();
      if (fallback)
        await page.locator("#still").evaluate((img) => img.decode());
      else
        assert.equal(
          await page.locator("#overhead").getAttribute("aria-pressed"),
          "true",
        );
      await page.click("#learn");
      await page.locator("#more[open]").waitFor();
      await page.keyboard.press("Escape");
      if (profile.photos.length) {
        await page.locator(".shot").first().click();
        await page.locator("#viewer .foot button").last().click();
        assert.equal(
          await page.locator("#pictureTitle").textContent(),
          profile.photos[1][1],
        );
        await page.click("#dismiss");
      }
      await page
        .locator("#projects input")
        .fill(
          profile.projects[0].id === "migration"
            ? "hyper-v"
            : profile.projects[0].title.split("|")[0],
        );
      await page.locator("#projects .project").first().click();
      await page.locator(".case-menu").waitFor();
      await page.click("#lang");
      await page.waitForURL(new RegExp("/" + (compact ? "en" : "fr") + "/"));
      await page.goto(
        local.url + (compact ? "/presentation.html" : "/presentation-en.html"),
      );
      await page.click("#launch");
      await page.keyboard.press("End");
      await page.locator(".qr img").evaluate((img) => img.decode());
      await page.click("#finish");
      if (profile.training?.blocks.some((block) => block.practice?.length)) {
        const key = compact ? "multisite" : "identites";
        await page.goto(
          local.url + "/bundle/situations-" + lang + ".html#" + key,
        );
        await page.waitForSelector('[aria-current][data-id="' + key + '"]');
        await page.focus("#tab-0");
        await page.keyboard.press("End");
        assert.equal(
          await page.getAttribute("#tab-3", "aria-selected"),
          "true",
        );
        assert(await page.isVisible("#panel-3"));
        await page.click("#expand");
        assert.equal(await page.locator("details[open]").count(), 4);
        await page.click("#language");
        await page.waitForURL(
          local.url +
            "/bundle/situations-" +
            (compact ? "en" : "fr") +
            ".html#" +
            key,
        );
        await page.waitForSelector('[aria-current][data-id="' + key + '"]');
      }
      console.log(kind, lang, fallback ? "static fallback" : "3D", "OK");
      await page.close();
    }
  } catch (e) {
    failures.push([kind, e.message.slice(0, 400)]);
  } finally {
    await browser?.close();
  }
}
local.close();
assert.deepEqual(failures, []);
