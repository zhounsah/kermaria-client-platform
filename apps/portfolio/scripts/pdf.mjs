import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
import { serve } from "./serve.mjs";
const server = await serve();
try {
  const browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "msedge",
  });
  try {
    for (const [lang, route] of [
      ["fr", "index"],
      ["en", "en"],
    ]) {
      const preview = await browser.newPage({
        viewport: { width: 1200, height: 710 },
        reducedMotion: "reduce",
      });
      await preview.goto(server.url + "/" + route + ".html");
      await preview.addStyleTag({
        content:
          "#about{min-height:630px;padding:24px 0}.personal-actions,.profiles,.to-path{display:none!important}",
      });
      await preview.screenshot({
        clip: { x: 0, y: 80, width: 1200, height: 630 },
        path: "out/bundle/intro-" + lang + ".jpg",
        quality: 92,
      });
      await preview.close();
    }
    const { projects } = JSON.parse(readFileSync("generated/profile.json"));
    const writer = await browser.newPage();
    for (const { id } of projects)
      for (const locale of ["fr", "en"]) {
        const response = await writer.goto(
          server.url + "/" + locale + "/" + id + ".html",
          { waitUntil: "domcontentloaded" },
        );
        if (!response?.ok()) throw Error("Cannot render " + id);
        await writer.locator(".case-body").waitFor();
        // A printed case should never point at the local, ephemeral PDF renderer.
        await writer.locator(".case-menu a").evaluateAll((anchors) => {
          for (const a of anchors) a.removeAttribute("href");
        });
        await writer.pdf({
          path: "out/bundle/" + locale + "-" + id + ".pdf",
          format: "A4",
          printBackground: true,
          preferCSSPageSize: true,
          tagged: true,
        });
      }
    await writer.close();
    for (const id of ["cv", "resume"]) {
      const page = await browser.newPage();
      await page.goto(server.url + "/" + id + ".html");
      await page.locator(".cv").waitFor();
      await page.pdf({
        path: "out/bundle/" + id + ".pdf",
        format: "A4",
        printBackground: true,
        preferCSSPageSize: true,
        tagged: true,
      });
      await page.addStyleTag({
        content:
          "@media print{.cv .row{display:block;padding:4pt 0;break-inside:avoid}.cv .row h3,.cv small{display:inline;margin-right:8pt;letter-spacing:0;font:700 10pt Arial}.cv .row p{font-size:9.5pt;margin:1pt 0} .cv h2{color:black;margin:10pt 0 2pt}.cv .tag:before{display:none}}",
      });
      await page.pdf({
        path: "out/bundle/" + id + "-ats.pdf",
        format: "A4",
        preferCSSPageSize: true,
        tagged: true,
      });
      await page.close();
    }
  } finally {
    await browser.close();
  }
} finally {
  server.close();
}
