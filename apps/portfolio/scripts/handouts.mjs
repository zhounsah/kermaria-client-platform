// Generate meeting copies locally. Nothing from artifacts/ is included in out/.
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
const target = "artifacts/supports";
mkdirSync(target, { recursive: true });
const layout = `
@page{size:1280px 720px;margin:0}
html,body{margin:0;padding:0;width:1280px;print-color-adjust:exact;-webkit-print-color-adjust:exact}
body{background:#080e1b}
#root{display:none!important}
.sheet{position:relative;display:grid;grid-template-rows:80px minmax(0,1fr) 64px;break-after:page;box-sizing:border-box;width:1280px;height:720px;padding:0 66px;background:radial-gradient(ellipse at 82% 25%,#152c52,transparent 58%),#080e1b;color:white;overflow:hidden}
.sheet:last-child{break-after:auto}
.sheet article{align-self:center;max-height:100%}
.sheet header,.sheet footer{padding:0;gap:12px}
.sheet header{color:#c3d6fa}
.sheet header strong{color:white}
.sheet header span{font:600 16px Consolas,monospace;text-transform:uppercase;letter-spacing:1px}
.sheet footer{justify-content:space-between;color:#abc2ec;font-size:17px}
.sheet footer:before{content:'';position:absolute;bottom:62px;left:66px;background:#ff7137;width:var(--line-length);height:3px}
.sheet .page,.sheet .model{grid-template-columns:1.15fr minmax(0,1fr);gap:30px}
.sheet .signature{grid-template-columns:1fr}
.sheet .title{font:700 56px/1.05 Arial;letter-spacing:-.05em;margin:19px 0 24px;text-wrap:balance}
.sheet .signature .title{font-size:82px;color:#99bfff}
.sheet p{font-size:25px;line-height:1.38}
.sheet small{font-size:17px}
.sheet .notes span{font-size:20px}
.sheet .qr img{width:326px}
.sheet .model img{height:390px}
.sheet svg{width:100%;max-height:410px}
.sheet .model-commands{display:none}
`;
try {
  for (const en of [false, true]) {
    for (const [idx, code] of [
      "soutenance",
      "entretien",
      "technique",
    ].entries()) {
      const page = await browser.newPage({
        viewport: { width: 1280, height: 720 },
        reducedMotion: "reduce",
      });
      await page.context().setOffline(true);
      await page.goto(
        pathToFileURL(
          resolve("out", en ? "presentation-en.html" : "presentation.html"),
        ).href,
      );
      await page.locator(".presets button").nth(idx).click();
      const count = await page.locator("ol li").count();
      const name = await page.locator(".editor small").textContent();
      const preset = (
        await page.locator(".presets button").nth(idx).innerText()
      ).split(" · ")[0];
      await page.click("#launch");
      await page.locator("#slide-title").waitFor();
      await page.addStyleTag({
        content: layout.replace("#root{display:none!important}", ""),
      });
      for (let n = 0; n < count; n++) {
        if (n) await page.keyboard.press("PageDown");
        await page.waitForFunction(
          ([expected]) =>
            document.querySelector("progress")?.value === expected,
          [n + 1],
        );
        if (await page.locator(".model").count())
          await page.waitForFunction(
            () =>
              document.querySelector(".model canvas")?.width > 300 ||
              !!document.querySelector(".model img"),
          );
        await page.evaluate(
          async ({ name, n, count, preset }) => {
            const article = document.querySelector(".show article");
            const clone = article.cloneNode(true);
            const shot = article.querySelector("canvas");
            if (shot) {
              await new Promise((resolve) =>
                requestAnimationFrame(() => requestAnimationFrame(resolve)),
              );
              const img = document.createElement("img");
              img.src = shot.toDataURL("image/png");
              img.alt = "PowerEdge R740xd";
              clone.querySelector("canvas").replaceWith(img);
            }
            const title = clone.querySelector("#slide-title");
            title.removeAttribute("id");
            title.classList.add("title");
            clone.querySelector(".model-commands")?.remove();
            const frame = document.createElement("section");
            frame.className = "sheet";
            const brand = document.createElement("header"),
              foot = document.createElement("footer");
            brand.append(
              document.createElement("strong"),
              document.createElement("span"),
            );
            brand.firstChild.textContent = "ZHH";
            brand.lastChild.textContent = preset;
            foot.append(
              document.createElement("span"),
              document.createElement("span"),
            );
            foot.firstChild.textContent = name;
            foot.lastChild.textContent = n + 1 + " / " + count;
            frame.append(brand, clone, foot);
            frame.style.setProperty(
              "--line-length",
              ((n + 1) * 1148) / count + "px",
            );
            document.body.append(frame);
            await Promise.all(
              [...clone.querySelectorAll("img")].map((img) => img.decode()),
            );
          },
          { name, n, count, preset },
        );
      }
      await page.addStyleTag({ content: layout });
      await page.emulateMedia({ media: "print" });
      const overflow = await page.evaluate(() =>
        [...document.querySelectorAll(".sheet")]
          .filter((s) => {
            const article = s.querySelector("article");
            return (
              article.scrollHeight > article.clientHeight + 1 ||
              article.scrollWidth > article.clientWidth + 1
            );
          })
          .map((s) => s.querySelector(".title").textContent),
      );
      if (overflow.length) throw Error("Overflow " + overflow);
      await page.pdf({
        path: target + "/" + code + "-" + (en ? "en" : "fr") + ".pdf",
        printBackground: true,
        preferCSSPageSize: true,
        tagged: true,
      });
      console.log(code, en ? "EN" : "FR", count, "slides");
      await page.close();
    }
  }
} finally {
  await browser.close();
}
