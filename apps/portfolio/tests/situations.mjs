import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { serve } from "../scripts/serve.mjs";

const situations = [
  ["systemes", "E6"],
  ["multisite", "E6"],
  ["identites", "E7"],
  ["patrimoine", "E7"],
];

const server = process.env.TEST_URL
  ? { url: process.env.TEST_URL, close() {} }
  : await serve();
const base = server.url.replace(/\/+$/, "");
const url = (lang, id) => `${base}/bundle/situations-${lang}.html#${id}`;
const errors = [];

async function checkWidth(page, label) {
  const { width, available } = await page.evaluate(async () => {
    await document.fonts.ready;
    const root = document.documentElement;
    return { width: root.scrollWidth, available: root.clientWidth };
  });
  assert.ok(
    width <= available,
    `${label} — largeur de ${width} px pour ${available} px disponibles`,
  );
}

async function checkSituation(page, lang, id, unit, label) {
  const item = page.locator(`[data-id="${id}"]`).first();
  await item.waitFor();
  await page.locator("h1").filter({ hasText: /\S/ }).first().waitFor();
  const caption = await item.innerText();
  const text = /\bE[67]\b/.test(caption)
    ? caption
    : await page.locator("body").innerText();
  assert.match(
    text,
    new RegExp(`\\b${unit}\\b`),
    `${label} — mention ${unit} attendue`,
  );

  const steps = page.locator("button[data-step]");
  assert.equal(
    await steps.count(),
    4,
    `${label} — quatre boutons d’étape attendus`,
  );
  assert.ok(
    (await page.locator("details").count()) >= 4,
    `${label} — au moins quatre questions attendues`,
  );

  // Les identifiants des projets sont indépendants des fragments des situations.
  const links = await page
    .locator('a[href^="../fr/"], a[href^="../en/"]')
    .evaluateAll((anchors) => anchors.map((a) => a.getAttribute("href")));
  assert.ok(links.length > 0, `${label} — aucun lien de projet`);
  const project = new RegExp(`^\\.\\./${lang}/[^/?#]+\\.html$`);
  for (const href of links) {
    assert.match(href, project, `${label} — lien de projet incorrect`);
  }

  assert.equal(
    await page.getAttribute("#back", "href"),
    "../" + (lang === "en" ? "en" : "index") + ".html?bloc=" + unit + "#blocs",
  );
  assert.equal(await page.getAttribute("html", "lang"), lang);
  assert.equal(
    await page.locator("meta[name=robots]").getAttribute("content"),
    "noindex,nofollow",
  );
  await checkWidth(page, label);
  for (const [index, step] of (await steps.all()).entries()) {
    await step.click();
    assert.equal(await step.getAttribute("aria-selected"), "true");
    assert.equal(await page.locator('[role="tabpanel"]:visible').count(), 1);
    assert(await page.isVisible("#panel-" + index));
    await checkWidth(page, `${label} — étape ${index + 1}`);
  }
}

async function checkViewport(browser, viewport) {
  const page = await browser.newPage({
    viewport,
    reducedMotion: "reduce",
    serviceWorkers: "block",
  });
  page.setDefaultTimeout(7500);
  const context = page.context();
  const origin = new URL(base).origin;
  let label = `${viewport.width} px`;
  page.on("pageerror", (error) => errors.push(`${label} — ${error.message}`));
  await context.route("**/*", (route) => {
    const target = new URL(route.request().url());
    if (/^https?:$/.test(target.protocol) && target.origin !== origin) {
      errors.push(
        `${label} — requête externe de type ${route.request().resourceType()}`,
      );
      return route.abort();
    }
    return route.continue();
  });
  await context.routeWebSocket(
    (target) => target.origin !== origin.replace(/^http/, "ws"),
    (socket) => {
      errors.push(`${label} — connexion WebSocket externe`);
      return socket.close();
    },
  );

  try {
    for (const lang of ["fr", "en"]) {
      const other = lang === "fr" ? "en" : "fr";
      for (const [index, [id, unit]] of situations.entries()) {
        label = `${viewport.width} px · ${lang} · #${id}`;
        await page.goto(url(lang, id));
        assert.equal(new URL(page.url()).hash, "#" + id, label);
        await checkSituation(page, lang, id, unit, label);

        await page.locator("details summary").first().click();
        await page.evaluate(() =>
          window.dispatchEvent(new Event("beforeprint")),
        );
        assert.equal(await page.locator("details[open]").count(), 4);
        assert.equal(
          await page.locator('[role="tabpanel"]:visible').count(),
          4,
        );
        await page.evaluate(() =>
          window.dispatchEvent(new Event("afterprint")),
        );
        assert.equal(await page.locator("details[open]").count(), 1);
        assert.equal(
          await page.locator('[role="tabpanel"]:visible').count(),
          1,
        );
        assert.ok(await page.isVisible("#panel-3"));
        const language = page.locator("#language");
        assert.equal(
          await language.evaluate((a) => a.href),
          url(other, id),
          `${label} — lien de langue incorrect`,
        );
        await language.click();
        await page.waitForURL(url(other, id));

        const [next] = situations[(index + 1) % situations.length];
        label = `${viewport.width} px · ${other} · menu vers #${next}`;
        await page.locator(`[data-id="${next}"]`).first().click();
        await page.waitForURL(url(other, next));
        await page.locator(`#language[href$="#${next}"]`).waitFor();
        await checkWidth(page, label);
      }
    }
  } finally {
    await page.close();
  }
}

let browser;
try {
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "msedge",
  });
  await checkViewport(browser, { width: 1366, height: 800 });
  await checkViewport(browser, { width: 390, height: 844 });
  assert.deepEqual(
    errors,
    [],
    "Erreurs JavaScript ou requêtes externes détectées",
  );
  console.log(
    "Situations E6 et E7 vérifiées en français et en anglais sur ordinateur et mobile.",
  );
} finally {
  await browser?.close();
  server.close();
}
