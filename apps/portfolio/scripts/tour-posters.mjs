import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { serve } from "./serve.mjs";
import { sections } from "../immersion/catalog.mjs";

const host = await serve("public");
let b;
try {
  b = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "msedge",
  });
  const page = await b.newPage({
    viewport: { width: 1290, height: 840 },
    reducedMotion: "reduce",
  });
  await page.goto(host.url + "/bundle/immersion-fr.html#histoire");
  await page.locator("body[data-ready]").waitFor();
  if ((await page.getAttribute("body", "data-ready")) !== "3d")
    throw Error("WebGL2 required to export static illustrations");
  await page.addStyleTag({
    content:
      ".stage{position:fixed;inset:0!important;margin:0!important;width:1248px!important;height:800px!important}",
  });
  await page.waitForFunction(
    () => document.querySelector("canvas").width === 1248,
  );
  const stills = {};
  for (const key of sections) {
    await page.evaluate((id) => {
      location.hash = id;
    }, key);
    await page.locator('body[data-scene="' + key + '"]').waitFor();
    const options = Math.max(1, await page.locator("#options button").count());
    for (let n = 0; n < options; n++) {
      if (options > 1) await page.locator("#options button").nth(n).click();
      const list = page.locator("#stops button");
      for (let j = 0; j < (await list.count()); j++) {
        const src = await list.nth(j).evaluate((el) => {
          el.click();
          return document.querySelector("canvas").toDataURL("image/webp", 0.9);
        });
        const buffer = Buffer.from(src.split(",")[1], "base64");
        if (buffer.length < 1900 || !src.startsWith("data:image/webp"))
          throw Error("Empty frame " + key + " " + j);
        const id = key + "-" + j + (n ? "-" + n : "");
        stills[id] = src;
        writeFileSync("public/bundle/frame-" + id + ".webp", buffer);
      }
    }
  }
  await page.goto(host.url + "/bundle/immersion-en.html#boutique");
  await page.locator('body[data-ready="3d"]').waitFor();
  await page.addStyleTag({
    content:
      ".stage{position:fixed;inset:0!important;margin:0!important;width:1248px!important;height:800px!important}",
  });
  await page.waitForFunction(
    () => document.querySelector("canvas").width === 1248,
  );
  const english = page.locator("#stops button");
  for (let n = 0; n < (await english.count()); n++) {
    const src = await english.nth(n).evaluate((el) => {
      el.click();
      return document.querySelector("canvas").toDataURL("image/webp", 0.9);
    });
    const id = "boutique-en-" + n;
    const buffer = Buffer.from(src.split(",")[1], "base64");
    if (buffer.length < 1900) throw Error("Empty shop frame");
    stills[id] = src;
    writeFileSync("public/bundle/frame-" + id + ".webp", buffer);
  }
  console.log(Object.keys(stills).length, "procedural posters for the tours");
  const folder = "artifacts/immersions";
  mkdirSync(folder, { recursive: true });
  const player = readFileSync("public/bundle/immersion.js", "utf8").replace(
    /<\/script/gi,
    "<\\/script",
  );
  const audio =
    "data:audio/mpeg;base64," +
    readFileSync("public/render/score.mp3").toString("base64");
  for (const lang of ["fr", "en"]) {
    const template = readFileSync(
      "public/bundle/immersion-" + lang + ".html",
      "utf8",
    );
    const html = template
      .replace('src="../render/score.mp3"', () => 'src="' + audio + '"')
      .replace(
        '<link rel="icon" href="../zhh.svg">',
        '<link rel="icon" href="data:,">',
      )
      .replace(
        /<script type="application\/json" id="data">(.*?)<\/script>/s,
        (_, json) => {
          const data = JSON.parse(json);
          data.stills = Object.fromEntries(
            Object.entries(stills).filter(
              ([id]) =>
                !id.startsWith("boutique-") ||
                id.startsWith("boutique-en-") === (lang === "en"),
            ),
          );
          data.source =
            (process.env.PORTFOLIO_BASE ?? "/portfolio-v2")
              ? "https://dev.zachary-it.fr/portfolio-v2/"
              : "https://zacharyhounsa.ovh/";
          return (
            '<script type="application/json" id="data">' +
            JSON.stringify(data).replaceAll("<", "\\u003c") +
            "</script>"
          );
        },
      )
      .replace(
        '<script type="module" src="./immersion.js"></script>',
        () => "<script>" + player + "</script>",
      );
    if (
      !html.includes("data:audio/mpeg") ||
      html.includes('src="./immersion.js"')
    )
      throw Error("Missing offline assets");
    writeFileSync(join(folder, "immersion-" + lang + ".html"), html);
  }
} finally {
  await b?.close();
  host.close();
}
