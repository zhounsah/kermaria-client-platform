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
  const extended = await p.locator("#scope").count();
  if (extended) {
    assert.equal(cases, 24);
    for (const unit of ["E6", "E7"]) {
      await p.selectOption("#scope", unit);
      assert.match(await p.innerText("#available"), /sur 20 disponibles/);
      assert(await p.isDisabled("#skill"));
      assert(await p.isDisabled('[data-mode="job"]'));
      await p.selectOption("#count", "1");
      await p.click("#start");
      assert.match(await p.innerText(".question-card"), new RegExp(unit));
      await p.click("#hint");
      assert((await p.innerText("#clue")).length > 10);
      await p.click("#answer");
      assert.match(await p.innerText("#guide"), /Piège à éviter/i);
      await p.click("#finish");
      await p.click("#again");
    }
    await p.selectOption("#scope", "E5");
    assert.match(await p.innerText("#available"), /sur 160 disponibles/);
    assert(await p.isEnabled("#skill"));
    await p.selectOption("#scope", "");
  }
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
  assert.equal(
    dl.suggestedFilename(),
    extended ? "Bilan-oral-SISR.csv" : "Bilan-oral-E5.csv",
  );
  await p.reload();
  await p.click("#progress");
  const restored = await b.newPage({
    offline: true,
    viewport: { width: 375, height: 812 },
  });
  restored.setDefaultTimeout(4500);
  await restored.goto(pathToFileURL(resolve(filename)).href);
  await restored.click("#progress");
  assert(await restored.isDisabled("#save"));
  const file = await dl.path();
  await restored.setInputFiles("#report", file);
  await restored
    .locator("#feedback")
    .filter({ hasText: "1 réponse(s) ajoutée(s)" })
    .waitFor();
  await restored.setInputFiles("#report", file);
  await restored
    .locator("#feedback")
    .filter({ hasText: "1 doublon" })
    .waitFor();
  await restored.setInputFiles("#report", {
    name: "broken.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("Date;Unknown"),
  });
  await restored
    .locator("#feedback")
    .filter({ hasText: "Bilan non reconnu" })
    .waitFor();
  await restored.click(extended ? '[data-train="E5"]' : "#retry");
  await restored.click("#start");
  assert.equal(await restored.innerText(".question"), q);
  await restored.close();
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
