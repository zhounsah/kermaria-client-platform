import assert from "node:assert/strict";
import { readFileSync as file, existsSync } from "node:fs";
const src = JSON.parse(file("generated/profile.json"));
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
