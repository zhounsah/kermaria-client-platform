// Run against a private local file. No network or personal history required.
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const filename = process.argv[2];
if (!filename) throw Error("Provide the locally generated rehearsal HTML");
const b = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
try {
  const p = await b.newPage({
    offline: true,
    viewport: { width: 375, height: 812 },
  });
  const errors = [];
  p.on("pageerror", (err) => errors.push(err.message));
  p.on("request", (req) => {
    if (/^https?:/.test(req.url()))
      errors.push("Network request in offline session");
  });
  p.setDefaultTimeout(5000);
  await p.goto(pathToFileURL(resolve(filename)).href);
  const cases = (await p.locator("#source option").count()) - 1;
  assert(cases > 0);
  await p.click("#files");
  assert.equal(await p.locator("article").count(), cases);
  await p.locator("article button").first().click();
  await p.selectOption("#count", "1");
  await p.click("#start");
  const q = await p.locator(".question").innerText();
  await p.click("#hint");
  assert.equal(await p.locator("#guide").isVisible(), false);
  await p.click("#answer");
  await p.click('[data-grade="0"]');
  await p.click("#history");
  const event = p.waitForEvent("download");
  await p.click("#save");
  const dl = await event;
  assert.equal(dl.suggestedFilename(), "Bilan-oral-E5.csv");
  await p.reload();
  await p.click("#progress");
  await p.click("#retry");
  await p.click("#start");
  assert.equal(await p.locator(".question").innerText(), q);
  await p.click("#answer");
  await p.click('[data-grade="2"]');
  await p.click("#again");
  await p.click("#weak");
  await p.click("[data-mode=oral]");
  await p.click("#start");
  await p.click("#pause");
  await p.click("#next");
  await p.click("#next");
  await p.click("#finish");
  for (const mode of ["tech", "job"]) {
    await p.click("#again");
    await p.click("[data-mode=" + mode + "]");
    await p.click("#start");
    await p.click("#answer");
    await p.click("#finish");
  }
  for (const id of ["home", "progress", "files"]) {
    await p.click("#" + id);
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      375,
    );
  }
  assert.deepEqual(errors, []);
  console.log(
    cases,
    "offline cases, modes, self-assessment, review and export OK",
  );
} finally {
  await b.close();
}
