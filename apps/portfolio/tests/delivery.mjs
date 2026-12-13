// Compare every delivered byte to the reviewed export over the internal HTTPS endpoint.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { chromium } from "@playwright/test";

const url = new URL(process.env.TEST_URL);
assert.equal(url.protocol, "https:");
assert.equal(url.hostname, "dev.zachary-it.fr");
assert.equal(url.pathname, "/portfolio-v2");
const digest = (data) => createHash("sha256").update(data).digest("hex");
const files = readdirSync("out", {
  recursive: true,
  withFileTypes: true,
}).filter((x) => x.isFile());
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
try {
  const ctx = await browser.newContext();
  const check = async (path) => {
    const res = await ctx.request.get(path, { maxRedirects: 0 });
    assert.equal(res.status(), 200, path);
    return res;
  };
  for (const file of files) {
    const path = join(file.parentPath, file.name);
    const remote =
      url.href +
      "/" +
      path.split(/[\\/]/).slice(1).map(encodeURIComponent).join("/");
    const r = await check(remote);
    if (file.name.endsWith(".html"))
      assert.match(r.headers()["x-robots-tag"] || "", /noindex/i);
    assert.equal(digest(await r.body()), digest(readFileSync(path)), remote);
  }
  for (const path of [
    "/",
    "/login",
    "/tarifs",
    "/portfolio/index.html",
    "/api/health/ready",
  ])
    await check(url.origin + path);
  console.log(
    files.length +
      " files match exactly; DEV noindex and five control routes OK",
  );
} finally {
  await browser.close();
}
