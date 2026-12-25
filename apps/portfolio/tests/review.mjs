import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { serve } from "../scripts/serve.mjs";
const profile = JSON.parse(readFileSync("generated/profile.json"));
if (!profile.e5) process.exit(0);
const s = process.env.TEST_URL
  ? { url: process.env.TEST_URL, close() {} }
  : await serve();
const url = s.url,
  b = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "msedge",
  });
try {
  const errors = [];
  const p = await b.newPage({
    viewport: { width: 1366, height: 800 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(7500);
  p.on("pageerror", (err) => errors.push(err.message));
  p.on("response", (res) => {
    if (res.status() >= 400)
      errors.push(res.status() + " " + res.url().slice(0, 120));
  });
  const checkBlock = (key) =>
    p.waitForFunction(
      (k) => document.querySelector("#unit small")?.textContent?.startsWith(k),
      key,
    );
  for (const lang of ["fr", "en"]) {
    const home = url + (lang === "fr" ? "/index.html" : "/en.html");
    for (const entry of profile.experiences || []) {
      if (!entry.project) continue;
      await p.goto(home + "#experience");
      await p
        .locator('#experience a[href$="/' + entry.project + '.html"]')
        .first()
        .click();
      assert.equal(p.url(), url + "/" + lang + "/" + entry.project + ".html");
      const source = profile.projects.find((item) => item.id === entry.project);
      if (!source.series) continue;
      const others = profile.projects.filter(
        (item) => item.series === source.series && item.id !== source.id,
      );
      assert.deepEqual(
        await p
          .locator("nav.case-related a")
          .evaluateAll((links) => links.map((a) => a.href)),
        others.map((item) => url + "/" + lang + "/" + item.id + ".html"),
      );
    }
    const apprenticeship = profile.experiences?.[0]?.project;
    if (profile.resume && apprenticeship) {
      await p.goto(url + (lang === "fr" ? "/cv.html" : "/resume.html"));
      const target = url + "/" + lang + "/" + apprenticeship + ".html";
      const entry = p
        .locator(".cv-primary .cv-entry")
        .first()
        .locator("a.cv-read");
      assert.equal(await entry.evaluate((a) => a.href), target);
      await entry.click();
      await p.waitForURL(target);
      await p.goBack();
      assert.match(
        await p.locator('.cv-files [href$="-ats.pdf"]').innerText(),
        /PDF/i,
      );
    }
    await p.goto(home);
    for (const key of ["E6", "E7"]) {
      await p.click("#find");
      await p.fill("#finder input", key);
      await p.locator(".hits a").first().click();
      await checkBlock(key);
      assert.equal(new URL(p.url()).hash, "#blocs");
      await p.reload();
      await checkBlock(key);
      const cases =
        profile.training.blocks.find((b) => b.key === key)?.practice || [];
      if (cases.length) {
        const links = p.locator("#unit .practice-cards a");
        assert.equal(await links.count(), cases.length);
        const first = cases[0];
        await links.first().click();
        await p.waitForURL(
          url + "/bundle/situations-" + lang + ".html#" + first.id,
        );
        assert.equal(
          await p.textContent("h1"),
          first.title.split("|")[Number(lang === "en")],
        );
        await p.click("#back");
        await checkBlock(key);
      }
    }
    await p.goto(home + "#projects");
    await p.click("#find");
    await p.fill("#finder input", lang === "fr" ? "sauvegardes" : "backups");
    await p.locator(".hits a").first().waitFor();
    assert.ok(
      (await p.locator(".hits a").first().getAttribute("href")).endsWith(
        "/sauvegardes.html",
      ),
    );
    await p.keyboard.press("Escape");
    for (const [term, slug] of [
      ["sauvegardes", "sauvegardes"],
      ["kerberos", "debian-ad"],
      ["reseau", "reseau"],
      ["Veeam", "sauvegardes"],
      ["Hyper-V", "migration"],
    ]) {
      await p.fill("#projects input", term);
      const card = p.locator('#projects .project[href$="/' + slug + '.html"]');
      if ((await card.count()) === 0 && (await p.locator(".load-more").count()))
        await p.click(".load-more");
      await card.waitFor();
    }
    await p.fill("#projects input", "");
    await p
      .locator("#projects .filters button")
      .filter({ hasText: /cyber/i })
      .click();
    assert.ok((await p.locator(".project").count()) >= 4);
    await p.reload();
    await p
      .locator("#projects .filters button[aria-pressed=true]")
      .filter({ hasText: /cyber/i })
      .waitFor();
    await p.goto(home + "#watch");
    await p.locator("#watch button").last().click();
    await p.locator("#watch a").first().click();
    await p.waitForURL(/veille-/);
    await p.goBack();
    await p
      .locator("#watch button[aria-pressed=true]")
      .filter({ hasText: /cyber/i })
      .waitFor();
    assert.equal(await p.locator("#watch a").count(), 1);
    await p.goto(url + "/" + lang + "/studio-rsv.html");
    await p.locator(".air-options button").last().click();
    await p.click("#lang");
    await p
      .locator(".air-options button:last-child[aria-pressed=true]")
      .waitFor();
    await p.goto(url + "/" + lang + "/lincoln.html");
    await p.locator(".demo-controls button").last().click();
    await p.click("#lang");
    await p
      .locator(".demo-controls button:last-child[aria-pressed=true]")
      .waitFor();
    await p.click("#lang");
    await p
      .locator(".demo-controls button:last-child[aria-pressed=true]")
      .waitFor();
    await p.locator(".case-labels a").filter({ hasText: "E5" }).click();
    await p.locator("article#lincoln:target").waitFor();
    await p.locator("#lincoln .proof-link").last().click();
    const id = new URL(p.url()).hash;
    await p.click("#language");
    await p.locator(id + "[open]").waitFor();
    await p.click("#language");
    await p.locator(id + "[open]").waitFor();
    assert.equal(
      await p.locator("#summary table tbody tr").count(),
      profile.e5.cases.length,
    );
    for (const year of [0, 1, 2]) {
      const expected = profile.e5.cases.filter(
        (c) => (c.workplaceYear ?? 0) === year,
      );
      const table = p.locator('#summary table[data-year="' + year + '"]');
      assert.deepEqual(
        await table
          .locator("tbody a")
          .evaluateAll((as) => as.map((a) => a.hash)),
        expected.map((c) => "#" + c.id),
      );
      for (const row of expected) {
        const article = p.locator("article#" + row.id);
        assert.equal(
          await article.locator(".pending").count(),
          row.pending ? 1 : 0,
        );
        const cols = [...new Set(row.matches.map(([key]) => key[0]))].sort();
        assert.deepEqual(
          await table
            .locator("tr")
            .filter({ has: p.locator('a[href="#' + row.id + '"]') })
            .locator("td.marked")
            .evaluateAll((cells) =>
              cells.map((c) => "CDEFGH"[c.cellIndex - 1]),
            ),
          cols,
        );
      }
    }
    const links = await p.locator(".proof-link").count();
    assert.equal(links, profile.e5.cases.flatMap((c) => c.matches).length);
    console.log(
      lang,
      "E5 links and language, E6/E7 deep links, search, filters and incidents OK",
    );
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
  s.close();
}
