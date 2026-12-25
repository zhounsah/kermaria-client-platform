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
    await page.locator("#identity").waitFor();
    assert.equal(await page.locator("h1").count(), 1);
    assert.equal(await page.locator("h1").textContent(), p.name);
    assert.equal(
      await page.locator(".profession").innerText(),
      p.introduction.role.split("|")[0],
    );
    assert.equal(await page.locator('#about a[href="#projects"]').count(), 1);
    assert.equal(await page.locator('#about a[href$="/cv.html"]').count(), 1);
    assert.equal(await page.locator('#about a[href="#contact"]').count(), 1);
    assert.equal(
      await page.evaluate(
        () =>
          document.querySelector("#tour").getBoundingClientRect().top >
          innerHeight,
      ),
      true,
    );
    assert.equal(
      await page.evaluate(() =>
        performance
          .getEntriesByType("resource")
          .some((r) => r.name.endsWith("/bundle/three.js")),
      ),
      false,
    );
    await page.waitForTimeout(800);
    await page.screenshot({ path: "artifacts/home.jpg", quality: 94 });

    await page.keyboard.press("/");
    await page.locator("#finder[open]").waitFor();
    await page.fill("#finder input", "test-unknown-result-99999");
    await page
      .locator("#finder p")
      .filter({ hasText: "Aucun résultat" })
      .waitFor();
    await page.fill("#finder input", p.projects[0].title.split("|")[0]);
    await page.waitForFunction(
      () => document.querySelector(".hits a") !== null,
    );
    await page.keyboard.press("ArrowDown");
    assert.ok(
      await page
        .locator(".hits a")
        .first()
        .evaluate((a) => a === document.activeElement),
    );
    await page.keyboard.press("Escape");
    await page.locator("#finder").waitFor({ state: "hidden" });

    await page.click("#find");
    await page.fill("#finder input", p.projects[0].title.split("|")[0]);
    await page.keyboard.press("Escape");
    await page.locator("#finder").waitFor({ state: "hidden" });
    await page.click("#about .to-path");
    await page.waitForURL(/#path$/);
    if (p.portrait) {
      for (const [i, [title, text]] of p.portrait.interests.entries()) {
        await page.locator(".interest-picker button").nth(i).click();
        assert.equal(
          await page
            .locator(".interest-picker [aria-pressed=true]")
            .innerText(),
          title.split("|")[0],
        );
        assert.equal(
          await page.locator(".interest p").innerText(),
          text.split("|")[0],
        );
      }
    }
    if (p.e5) {
      for (const lang of ["fr", "en"]) {
        await page.goto(url + "/bundle/e5-" + lang + ".html");
        assert.equal(await page.locator("article").count(), p.e5.cases.length);
        assert.equal(await page.locator("#summary details li").count(), 22);
        for (const c of p.e5.cases) {
          await page.locator('th a[href="#' + c.id + '"]').click();
          assert.equal(await page.locator("article:target h3").count(), 7);
          assert.equal(
            await page.locator("article:target .match").count(),
            c.matches.length,
          );
        }
        const proofLinks = page.locator(".proof-link");
        for (const a of await proofLinks.all()) {
          const selector = await a.getAttribute("href");
          await a.click();
          await page.locator(selector + "[open] p").waitFor();
        }
        await page.locator("#summary summary").click();
        assert.equal(
          await page.locator("#summary details li:visible").count(),
          22,
        );
        for (const width of [320, 390, 1280]) {
          await page.setViewportSize({ width, height: 820 });
          assert.equal(
            await page.evaluate(() => document.documentElement.scrollWidth),
            width,
          );
        }
      }
      await page.setViewportSize({ width: 1440, height: 910 });
      await page.goto(url + "/index.html#formation");
      await page.locator('a[href$="e5-fr.html"]').click();
      await page.locator("#summary").waitFor();
      await page.goto(url + "/index.html#formation");
    }
    if (p.training) {
      for (const [i, block] of p.training.blocks.entries()) {
        await page.locator("#formation button").nth(i).click();
        assert.equal(
          await page.locator("#unit h3").innerText(),
          block.action.split("|")[0],
        );
        assert.equal(
          await page.locator("#unit a").count(),
          block.projects.length + (block.practice?.length || 0),
        );
      }
    }
    await page.click('#nav a[href="#tour"]');
    await page.locator("#chapters button").first().waitFor();
    assert.equal(await page.locator("#chapters button").count(), 12);
    await page.screenshot({ path: "artifacts/tour.jpg", quality: 90 });
    const clock = page.locator("#clock");
    assert.equal(await clock.getAttribute("role"), "timer");
    assert.equal(await clock.getAttribute("aria-live"), "off");
    assert.equal(
      await page.locator("#zoomIn").getAttribute("aria-label"),
      "Zoomer",
    );
    // Multiple redraws within one second must not generate repeated timer updates.
    const writes = await page.evaluate(() => {
      const timer = document.getElementById("clock");
      const seek = document.getElementById("seek");
      const mutations = new MutationObserver(() => {});
      mutations.observe(timer, { childList: true });
      for (const t of ["0.1", "0.25", "0.75", "1", "1.05", "1.5", "2"]) {
        seek.value = t;
        seek.dispatchEvent(new Event("input"));
      }
      const n = mutations.takeRecords().length;
      mutations.disconnect();
      return [n, timer.textContent, seek.getAttribute("aria-valuetext")];
    });
    assert.deepEqual(writes, [
      2,
      "00:02",
      "00:02 · " + p.chapters[0][1].split("|")[0],
    ]);
    await page.locator("#chapters button").first().click();
    const maxError = await page.evaluate(async (root) => {
      const { drivePose } = await import(root + "/bundle/director.js");
      const { bayX } = await import(root + "/bundle/hardware.js");
      let error = 0;
      for (let tick = 0; tick <= 11700; tick++) {
        for (let i = 0; i < 24; i++) {
          const [x, y, z] = drivePose(tick / 100, i);
          error = Math.max(
            error,
            Math.abs(x - bayX(i)),
            Math.abs(y + 0.01),
            -z,
          );
        }
      }
      return error;
    }, url);
    assert.equal(maxError, 0);
    for (const i of [3, 4, 5, 6, 7, 8, 9, 10, 11]) {
      await page.locator("#chapters button").nth(i).click();
      assert.equal(
        await page
          .locator("#headline")
          .innerText()
          .then((s) => s.replace(/\s+/g, " ")),
        p.chapters[i][3].split("|")[0].replace(/\s+/g, " "),
      );
    }
    await page.locator("#chapters button").first().click();

    await page.click("#action");
    await page.waitForTimeout(500);
    await page.click("#play");
    await page.click("#chapters button:nth-child(3)");
    await page.click("#overhead");
    assert.equal(await page.getAttribute("#overhead", "aria-pressed"), "true");
    await page.click("#learn");
    await page.keyboard.press("Escape");

    await page.click("#g5");
    await page.locator(".lab-view canvas.ready").waitFor();
    for (const id of ["g60", "g61", "lab-net", "lab-copy", "g5"]) {
      await page.click("#" + id);
      assert.equal(await page.getAttribute("#" + id, "aria-pressed"), "true");
      await page.locator(".lab-controls button").first().click();
    }
    await page.click("#path .pill");
    await page.waitForURL(/presentation.html$/);
    await page.click("#launch");
    await page.locator("#slide-title").waitFor();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Escape");
    await page.locator("#launch").waitFor();
    await page.click("#launch");
    await page.click("#finish");
    await page.locator("#return").click();
    await page.locator("#path .pill").waitFor();
    // The exported HTML can be visible before the lab binds its controls on return.
    await page.locator("#g5").scrollIntoViewIfNeeded();
    await page.locator(".lab-view canvas.ready").waitFor();
    await page.click("#g5");
    await page.locator('#g5[aria-pressed="true"]').waitFor();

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

    const input = page.locator("#projects input");
    await input.fill("nomatch-479293");
    assert.equal(await page.locator(".project").count(), 0);
    await page.click("#projects button.pill");
    if (p.projects.length > 6) {
      await page.click(".load-more");
      assert.equal(await page.locator(".project").count(), p.projects.length);
      await page.click(".load-more");
    }
    await input.fill(p.projects[0].title.split("|")[0]);
    assert.equal(
      await page.locator(".project").first().getAttribute("href"),
      new URL(url).pathname.replace(/\/$/, "") +
        "/fr/" +
        p.projects[0].id +
        ".html",
    );
    await input.fill("");
    await page.locator("#projects .filters button").nth(1).click();
    await page.locator(".project").first().click();
    await page.locator(".detail").waitFor();

    const sheet = await page.locator(".print-case").getAttribute("href");
    const report = await page.request.get(new URL(sheet, url + "/").href);
    assert.equal((await report.body()).toString("ascii", 0, 4), "%PDF");
    const skill = page.locator(".case-labels a").first();
    const label = await skill.innerText();
    await skill.click();
    await page.waitForURL(/#skills$/);
    await page.locator(".practice-count").filter({ hasText: label }).waitFor();
    if (p.training) {
      for (const unit of p.training.blocks) {
        await page
          .locator("#skills .matrix-filters button")
          .filter({ hasText: unit.key })
          .click();
        assert.ok((await page.locator(".practice-item").count()) > 0);
      }
    }
    await page.goBack();
    await page.locator(".detail").waitFor();
    await page.click("#lang");
    await page.waitForURL(/\/en\//);
    await page.click(".logo");
    await page.waitForURL(/\/en.html/);
    await page.locator("#identity").waitFor();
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
      await page.locator("#chapters button").first().waitFor();
      await page.waitForTimeout(300);
      assert.equal(
        await page.evaluate(
          () =>
            Math.abs(
              document.querySelector("#tour").getBoundingClientRect().top,
            ) < 80,
        ),
        true,
      );
    }
    assert.equal(await page.locator("#nav").isVisible(), false);
    await page.click("#menuTrigger");
    assert.equal(await page.locator("#nav").isVisible(), true);
    await page.locator("#menuPanel:modal").waitFor();
    await page.keyboard.press("/");
    assert.equal(await page.locator("#finder").isVisible(), false);
    await page.keyboard.press("Escape");
    await page.locator("#menuTrigger:focus").waitFor();
    await page.locator('#menuTrigger[aria-expanded="false"]').waitFor();
    await page.click("#menuTrigger");
    await page.locator("#menuPanel:modal").waitFor();
    await page.setViewportSize({ width: 1150, height: 840 });
    await page
      .locator('#menuTrigger[aria-expanded="false"]')
      .waitFor({ state: "attached" });
    await page.setViewportSize({ width: 320, height: 844 });
    assert.equal(await page.locator("#nav").isVisible(), false);
    await page.click("#menuTrigger");
    await page.click("#menuPanel .menuTop button");
    await page.click("#find");
    await page.locator("#finder[open]").waitFor();
    assert.equal(await page.locator("#nav").isVisible(), false);
    await page.keyboard.press("Escape");
    await page.click("#menuTrigger");
    await page.click('#nav a[href="#story"]');
    await page.waitForURL(/#story$/);
    await page.locator('#menuTrigger[aria-expanded="false"]').waitFor();
    assert.equal(
      await page.getAttribute("#menuTrigger", "aria-expanded"),
      "false",
    );
    assert.equal(
      await page.locator(".units i").count(),
      p.production.reduce((a, b) => a + b, 0),
    );
    for (const file of [
      "cv",
      "resume",
      "cv-ats",
      "resume-ats",
      "cv-public",
      "resume-public",
      "cv-skills",
      "resume-skills",
    ]) {
      const res = await page.request.get(url + "/bundle/" + file + ".pdf");
      assert.equal(res.status(), 200);
      assert.equal((await res.body()).toString("ascii", 0, 4), "%PDF");
    }

    if (p.articles?.length) {
      await page.goto(url + "/index.html#watch");
      await page.locator("#watch .filters button").nth(1).click();
      await page.locator(".reading-list a").first().click();
      await page.locator(".reading").waitFor();
      assert.ok((await page.locator(".reading ul a").count()) >= 2);
      await page.click("#lang");
      await page.waitForURL(/\/en\/veille-/);
      assert.equal(
        await page.locator(".reading h1").innerText(),
        p.articles[0].title.split("|")[1],
      );
    }

    for (const project of p.projects.filter((p) => p.walkthrough)) {
      await page.goto(url + "/fr/" + project.id + ".html");
      for (const [i, step] of project.walkthrough.steps.entries()) {
        await page.locator(".demo-controls button").nth(i).click();
        assert.equal(
          await page
            .locator(".signal-map [data-state=current] span")
            .innerText(),
          project.walkthrough.nodes[step[1]].split("|")[0],
        );
        assert.ok(
          (await page.locator("#explanation").innerText()).includes(
            step[2].split("|")[0],
          ),
        );
      }
    }
    for (const entry of p.projects.filter((p) => p.studio)) {
      for (const lang of ["fr", "en"]) {
        await page.goto(url + "/" + lang + "/" + entry.id + ".html");
        const modes = page.locator(".air-options button");
        for (const [i, count] of [0, 1, 1, 2].entries()) {
          await modes.nth(i).click();
          assert.equal(
            await page.locator(".air-branch[data-lost=true]").count(),
            count,
          );
          assert.equal(await modes.nth(i).getAttribute("aria-pressed"), "true");
        }
        assert.equal(
          await page.locator(".studio-prices [data-chosen=true]").count(),
          1,
        );
        await page.locator(".case-related a").click();
        await page.waitForURL(
          url + "/" + lang + "/" + entry.relatedCase + ".html",
        );
        await page.locator(".case-related a").click();
        await page.waitForURL(url + "/" + lang + "/" + entry.id + ".html");
      }
    }
    if (p.security?.achievement) {
      await page.goto(url + "/index.html#cyber");
      assert.ok(
        (await page.locator(".achievement").innerText()).includes(
          p.security.achievement.event,
        ),
      );
    }
    const radio = p.projects
      .find((item) => item.id === "radio")
      ?.study?.refs.filter(([, href]) =>
        href.startsWith("https://www.youtube.com/watch?v="),
      );
    if (radio?.length) {
      const loads = [];
      await page.route("https://www.youtube-nocookie.com/**", async (route) => {
        loads.push(route.request().url());
        await route.fulfill({ contentType: "text/html", body: "<p>Test</p>" });
      });
      await page.goto(url + "/fr/radio.html");
      assert.equal(await page.locator(".broadcasts iframe").count(), 0);
      assert.equal(loads.length, 0);
      for (const [i, [, href]] of radio.entries()) {
        await page.locator(".broadcasts > button").nth(i).click();
        await page.frameLocator(".broadcasts iframe").locator("p").waitFor();
        assert.equal(
          loads.at(-1),
          "https://www.youtube-nocookie.com/embed/" +
            new URL(href).searchParams.get("v"),
        );
        await page.click(".episode button");
        await page.locator(".broadcasts iframe").waitFor({ state: "detached" });
      }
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
