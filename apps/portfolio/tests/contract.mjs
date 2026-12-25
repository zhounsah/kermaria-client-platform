import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";
import { inspectProfile, readBuildProfile } from "../scripts/profile.mjs";
import { readFileSync as file, existsSync } from "node:fs";
const src = JSON.parse(file("generated/profile.json"));
const version = JSON.parse(file("out/bundle/version.json"));
assert.equal(version.name, "portfolio");
if (process.env.PORTFOLIO_CONTENT)
  assert.equal(
    version.example,
    readBuildProfile(process.env.PORTFOLIO_CONTENT).example,
  );
if (isDeepStrictEqual(src, readBuildProfile().profile))
  assert.equal(version.example, true);
assert.equal(readBuildProfile().example, true);
assert.equal(readBuildProfile("./example").example, true);
const wrong = structuredClone(src);
wrong.contact.privateNotes = "not a public field";
assert.throws(() => inspectProfile(wrong), /Profile mismatch/);
const missing = structuredClone(src);
missing.projects[0].link = "missing-section";
assert.throws(() => inspectProfile(missing), /Unknown case anchor/);
if (src.experiences?.length) {
  const unrelated = structuredClone(src);
  unrelated.experiences[0].project = "unknown-experience-target";
  assert.throws(() => inspectProfile(unrelated), /Unknown experience project/);
}
const prefix = process.env.PORTFOLIO_BASE ?? "/portfolio-v2";
const pages = [
  "index",
  "en",
  "cv",
  "resume",
  ...(src.articles || []).flatMap((a) => [
    "fr/veille-" + a.id,
    "en/veille-" + a.id,
  ]),
  ...src.projects.flatMap((p) => ["fr/" + p.id, "en/" + p.id]),
];
const html = pages.map((n) => file("out/" + n + ".html", "utf8"));
for (const [i, s] of html.entries()) {
  const en = /^(en($|\/)|resume$)/.test(pages[i]);
  assert.ok(s.includes('<html lang="' + (en ? "en" : "fr") + '"'), pages[i]);
  assert.ok(s.includes(prefix ? "noindex,nofollow" : "index,follow"));
  if (i < 2) {
    const payload = s.match(
      /<script[^>]+id="__NEXT_DATA__"[^>]*>(.*?)<\/script>/s,
    )?.[1];
    assert.ok(
      payload && Buffer.byteLength(payload) < 128 * 1024,
      "Landing page data budget",
    );
    const home = JSON.parse(payload).props.pageProps.p;
    assert.equal(home.hasDossier, Boolean(src.e5));
    assert.ok(!home.e5 && home.projects.every((item) => !item.searchText));
  }
  assert.ok(
    !/[a-z]+-srv-\d+\.|192\.168\.\d+\.|P:\\Pictures|SERVICE_AUTH_TOKEN/i.test(
      s,
    ),
  );
  for (const m of s.matchAll(/(?:src|href)="([^"#?]+)(?:[#?][^"]*)?"/g)) {
    if (!m[1].startsWith("/")) continue;
    assert.ok(m[1].startsWith(prefix + "/"), m[1]);
    assert.ok(
      existsSync("out" + decodeURIComponent(m[1].slice(prefix.length))),
      m[1],
    );
  }
}
assert.equal(src.chapters.length, 12);
for (const key of ["presentation", "presentation-en"]) {
  const fileText = file("out/" + key + ".html", "utf8");
  assert.ok(fileText.includes("noindex,nofollow"));
  assert.ok(!/<script[^>]+src=/.test(fileText));
  const packet = JSON.parse(
    fileText.match(
      /<script type="application\/json" id="data">(.*?)<\/script>/s,
    )[1],
  );
  assert.equal(packet.slides.filter((x) => x.visual === "model").length, 1);
  assert.equal(
    new Set(packet.slides.map((s) => s.id)).size,
    packet.slides.length,
  );
  assert.deepEqual(packet.counts, src.production);
  if (src.contact.tel) assert.equal(fileText.includes(src.contact.tel), false);
}
for (const project of src.projects) {
  for (const locale of ["fr", "en"]) {
    const b = file("out/bundle/" + locale + "-" + project.id + ".pdf");
    assert.equal(b.toString("ascii", 0, 4), "%PDF");
    assert.ok(!b.includes("127.0.0.1:"), "Local links in " + project.id);
  }
}
for (let i = 0; i < 2; i++)
  assert.equal(
    (html[i].match(/<i style=/g) || []).length,
    src.production.reduce((a, b) => a + b, 0),
  );
for (const name of [
  "cv",
  "resume",
  "cv-ats",
  "resume-ats",
  "cv-public",
  "resume-public",
  "cv-skills",
  "resume-skills",
])
  assert.equal(
    file("out/bundle/" + name + ".pdf").toString("ascii", 0, 4),
    "%PDF",
  );
console.log(
  pages.length +
    " pages, internal assets, links, robots, translations, VM totals and PDF headers OK",
);
