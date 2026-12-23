import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
import { serve } from "./serve.mjs";
const server = await serve();
try {
  const browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "msedge",
  });
  try {
    const { projects, e5 } = JSON.parse(readFileSync("generated/profile.json"));
    for (const [lang, route] of [
      ["fr", "index"],
      ["en", "en"],
    ]) {
      if (e5) {
        const dossier = await browser.newPage();
        const response = await dossier.goto(
          server.url + "/bundle/e5-" + lang + ".html",
        );
        if (!response?.ok()) throw Error("Cannot render E5");
        await dossier.evaluate(() => document.fonts.ready.then(() => true));
        // Move disclosure targets into a printable appendix before Chromium resolves anchors.
        await dossier.evaluate((en) => {
          const appendix = document.createElement("section");
          appendix.className = "page evidence-print";
          const add = (parent, tag, label) => {
            const node = document.createElement(tag);
            node.textContent = label;
            parent.append(node);
            return node;
          };
          add(
            appendix,
            "h2",
            en ? "Supporting material" : "Annexes documentaires",
          );
          add(
            appendix,
            "p",
            en
              ? "Anonymised summaries. Select a project name to return to its record."
              : "Synthèses anonymisées. Sélectionne le nom du projet pour retourner à sa fiche.",
          );
          for (const article of document.querySelectorAll("article.page")) {
            const area = add(appendix, "section", "");
            const h = add(area, "h3", "");
            add(h, "a", article.querySelector("h2").textContent).href =
              "#" + article.id;
            let i = 0;
            for (const d of article.querySelectorAll(".proof details")) {
              const item = add(area, "div", "");
              item.id = d.id;
              d.removeAttribute("id");
              add(
                item,
                "strong",
                ++i +
                  ". " +
                  d.querySelector("summary").firstChild.textContent +
                  " · " +
                  d.querySelector("summary small").textContent,
              );
              add(item, "p", d.querySelector("p").textContent);
            }
          }
          document.querySelector("main").appendChild(appendix);
          for (const link of document.querySelectorAll(".proof-link")) {
            if (!document.getElementById(link.hash.slice(1)))
              throw Error("Missing supporting item");
          }
        }, lang === "en");
        await dossier.pdf({
          path: "out/bundle/e5-" + lang + ".pdf",
          printBackground: true,
          preferCSSPageSize: true,
          tagged: true,
        });
        await dossier.close();
      }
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
      for (const variant of ["standard", "ats", "public", "skills"]) {
        await page.evaluate(async (variant) => {
          document.documentElement.dataset.print = variant;
          await document.fonts.ready;
          await Promise.all([...document.images].map((img) => img.decode()));
        }, variant);
        await page.pdf({
          path:
            "out/bundle/" +
            id +
            (variant === "standard" ? "" : "-" + variant) +
            ".pdf",
          format: "A4",
          printBackground: true,
          preferCSSPageSize: true,
          tagged: true,
        });
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
} finally {
  server.close();
}
