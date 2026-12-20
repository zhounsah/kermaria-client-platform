import { chromium } from "@playwright/test";
import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { serve } from "../scripts/serve.mjs";
import { sections } from "../immersion/catalog.mjs";
const p = JSON.parse(readFileSync("generated/profile.json"));
if (!p.projects.some((item) => item.studio)) {
  assert.ok(!existsSync("out/bundle/immersion-fr.html"));
  console.log("Example profile, no personal tour assets exported");
  process.exit(0);
}
const server = process.env.TEST_URL
  ? { url: process.env.TEST_URL, close() {} }
  : await serve();
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
const counts = [7, 9, 7, 10, 6, 6];
const failures = [];
try {
  for (const offline of [false, true])
    for (const fallback of [false, true])
      for (const lang of ["fr", "en"]) {
        const page = await browser.newPage({
          viewport: { width: 1366, height: 800 },
          reducedMotion: "reduce",
        });
        page.setDefaultTimeout(11000);
        page.on("pageerror", (err) => failures.push(err.message));
        page.on("response", (res) => {
          if (res.status() >= 400)
            failures.push(res.status() + " " + res.url().slice(0, 100));
        });
        const calls = [];
        page.on("request", (req) => {
          if (/^https?:/.test(req.url())) calls.push(req.url());
        });
        if (fallback)
          await page.addInitScript(() => {
            const original = HTMLCanvasElement.prototype.getContext;
            HTMLCanvasElement.prototype.getContext = function (name, ...args) {
              return name.includes("webgl")
                ? null
                : original.call(this, name, ...args);
            };
          });
        const filename = "immersion-" + lang + ".html";
        if (offline) await page.context().setOffline(true);
        const path = offline
          ? pathToFileURL(resolve("artifacts/immersions", filename)).href
          : server.url + "/bundle/" + filename;
        if (!offline && !fallback) {
          await page.goto(
            server.url +
              (lang === "fr" ? "/index.html" : "/en.html") +
              "#immersions",
          );
          assert.equal(
            await page.locator(".visit-card").count(),
            sections.length,
          );
          await page
            .locator(".visit-card img")
            .evaluateAll((images) =>
              Promise.all(images.map((img) => img.decode())),
            );
          await page.click(".visit-studio");
        } else await page.goto(path + "#studio");
        await page.locator("body[data-ready]").waitFor();
        assert.equal(
          await page.getAttribute("body", "data-ready"),
          fallback ? "poster" : "3d",
        );
        assert.equal(
          await page.evaluate(() => document.documentElement.lang),
          lang,
        );
        assert.equal(await page.locator(".tools").isVisible(), !fallback);
        assert.equal(
          await page.locator("audio").evaluate((a) => a.paused),
          true,
        );
        if (!fallback && lang === "fr") {
          await page.click("#mute");
          await page.click("#play");
          await page.waitForFunction(
            () => document.querySelector("audio").currentTime > 0.95,
          );
          await page.click("#play");
          assert.equal(
            await page.locator("audio").evaluate((a) => a.paused),
            true,
          );
          await page.click("#mute");
          await page.locator(".pin").filter({ hasText: "Régie" }).click();
          assert.match(await page.locator("#title").innerText(), /direct/);
        }
        for (const [i, key] of sections.entries()) {
          await page.locator("nav #" + key).click();
          await page.locator('body[data-scene="' + key + '"]').waitFor();
          assert.equal(await page.locator("#stops button").count(), counts[i]);
          const n = Math.max(1, await page.locator("#options button").count());
          for (let j = 0; j < n; j++) {
            if (n > 1) await page.locator("#options button").nth(j).click();
            for (let step = 0; step < counts[i]; step++) {
              await page
                .locator("#stops button")
                .nth(step)
                .evaluate((el) => el.click());
              assert.equal(
                await page
                  .locator("#stops button")
                  .nth(step)
                  .getAttribute("aria-current"),
                "true",
              );
              assert.ok(
                (await page.locator("#description").innerText()).length > 12,
              );
              if (fallback)
                assert.ok(
                  await page.locator("#still").evaluate(async (img) => {
                    await img.decode();
                    return img.naturalWidth > 1000;
                  }),
                );
            }
          }
          if (!fallback) {
            await page.click("#plus");
            await page.click("#right");
            await page.click("#reset");
          }
          for (const [width, height] of [
            [320, 760],
            [390, 844],
            [768, 820],
            [844, 390],
            [1366, 800],
          ]) {
            await page.setViewportSize({ width, height });
            const result = await page.evaluate(() => ({
              w: document.documentElement.scrollWidth,
              right: document.querySelector(".stage").getBoundingClientRect()
                .right,
              height: document.querySelector(".stage").offsetHeight,
            }));
            assert.equal(result.w, width, key);
            assert.ok(
              result.right <= width + 0.6 && result.height >= 145,
              key + " " + width,
            );
          }
        }
        await page.click("#incident");
        assert.equal(
          await page
            .locator("#stops button")
            .nth(4)
            .getAttribute("aria-current"),
          "true",
        );
        await page.click("#incident");
        assert.equal(
          await page
            .locator("#stops button")
            .nth(5)
            .getAttribute("aria-current"),
          "true",
        );
        await page.locator("nav #ia").click();
        await page.fill("#prompt", "unknown input");
        await page.click("#ask button");
        assert.ok((await page.locator("#notice").innerText()).length > 12);
        assert.equal(
          await page.locator("#play").getAttribute("data-playing"),
          "false",
        );
        for (const [text, mode] of [
          ["Sauvegarde de la VM", 1],
          ["User access to server", 2],
        ]) {
          await page.fill("#prompt", text);
          await page.keyboard.press("Enter");
          assert.equal(
            await page
              .locator("#options button")
              .nth(mode)
              .getAttribute("aria-pressed"),
            "true",
          );
          await page.click("#play");
        }
        const before = calls.length;
        await page.fill(
          "#prompt",
          lang === "fr" ? "Combien de VM en production ?" : "How many VMs?",
        );
        await page.keyboard.press("Enter");
        await page.waitForFunction(
          () => Number(document.querySelector("#time").value) > 0.1,
        );
        await page.click("#play");
        await page.keyboard.press("End");
        assert.ok(
          (await page.locator("h1").innerText()).includes(
            String(p.production.reduce((a, b) => a + b, 0)),
          ),
        );
        assert.equal(calls.length, before);
        await page.locator("#time").evaluate((el) => {
          el.value = "0";
          el.dispatchEvent(new Event("input"));
        });
        await page.locator("#action").focus();
        await page.keyboard.press("ArrowRight");
        assert.equal(
          await page
            .locator("#stops button[aria-current=true]")
            .getAttribute("data-step"),
          "02",
        );
        await page.setViewportSize({ width: 390, height: 844 });
        await page.selectOption("#switcher", "pc");
        await page.locator("body[data-scene=pc]").waitFor();
        await page.locator("#options button").last().click();
        assert.match(await page.locator("h1").innerText(), /5700X/);
        await page.locator("#options button").first().click();
        assert.match(await page.locator("h1").innerText(), /14400/);
        if (!fallback && lang === "fr") {
          await page.emulateMedia({ reducedMotion: "no-preference" });
          await page.locator("#time").evaluate((el) => {
            el.value = "5.34";
            el.dispatchEvent(new Event("input"));
          });
          await page.click("#action");
          await page.waitForFunction(
            () => Number(document.querySelector("#time").value) > 6,
          );
          assert.equal(
            await page.getAttribute(
              "#stops button[aria-current=true]",
              "data-step",
            ),
            "02",
          );
          await page.click("#play");
          await page.click("#tags");
          await page.click("#tags");
          await page.evaluate(() =>
            document
              .querySelector("canvas")
              .dispatchEvent(
                new Event("webglcontextlost", { cancelable: true }),
              ),
          );
          await page.waitForSelector("#still");
          await page.locator("#still").evaluate((el) => el.decode());
          assert.equal(await page.locator(".tools").isVisible(), false);
        }
        await page.click("#language");
        await page.locator("body[data-ready][data-scene=pc]").waitFor();
        assert.equal(
          await page.evaluate(() => document.documentElement.lang),
          lang === "en" ? "fr" : "en",
        );
        if (offline) assert.deepEqual(calls, []);
        else
          assert.ok(
            calls.every((link) => link.startsWith(server.url + "/")),
            "Unexpected external call",
          );
        await page.close();
        console.log(
          offline ? "offline" : "site",
          lang,
          fallback ? "stills" : "WebGL",
          "6 tours and 67 variants OK",
        );
      }
  assert.deepEqual(failures, []);
} finally {
  await browser.close();
  server.close();
}
