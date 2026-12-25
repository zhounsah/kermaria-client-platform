import {
  readSituations,
  attachSituations,
  writeSituations,
} from "./situations.mjs";
import { makeTours } from "./immersions.mjs";
import { generateDossier } from "./e5.mjs";
import { makeIndex } from "./search.mjs";
import { inspectProfile } from "./profile.mjs";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync,
  copyFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
const require = createRequire(import.meta.url);
const folder = resolve(process.env.PORTFOLIO_CONTENT || "example");
const profile = JSON.parse(
  read(join(folder, "profile.json"), "utf8").replace(/^\uFEFF/, ""),
);
inspectProfile(profile);
const situations = readSituations(folder, profile);
attachSituations(profile, situations);
const prefix = process.env.PORTFOLIO_BASE ?? "/portfolio-v2";
if (profile.photos.length !== 0 && profile.photos.length !== 4)
  throw Error("Use either zero or four photos");
if (
  profile.production.length !== 3 ||
  !profile.production.every((n) => Number.isSafeInteger(n) && n > 0 && n <= 27)
)
  throw Error("Check VM allocation");
if (
  profile.projects.length !== new Set(profile.projects.map((p) => p.id)).size ||
  profile.projects.some((p) => !/^[a-z0-9-]+$/.test(p.id))
)
  throw Error("Invalid project id");
if (
  !profile.projects.length ||
  !profile.chapters?.length ||
  profile.chapters.length !== 12
)
  throw Error("Missing project or chapter");
if (profile.contact.web && !profile.contact.web.startsWith("https://"))
  throw Error("Invalid public link");
for (const key of ["linkedin", "github"])
  if (profile.contact[key] && !profile.contact[key].startsWith("https://"))
    throw Error("Invalid social link");
const skills = new Set(
  profile.projects.flatMap((project) =>
    project.skills.map((s) => s.split("|")[0]),
  ),
);
if (profile.skillGroups) {
  const defined = profile.skillGroups.flatMap(([, tags]) => tags);
  if (
    defined.length !== skills.size ||
    [...skills].some((s) => !defined.includes(s))
  )
    throw Error("Missing or duplicated skill in skillGroups");
}
for (const block of profile.training?.blocks || []) {
  for (const id of block.projects)
    if (
      !profile.projects.some(
        (p) => p.id === id && p.context?.units.includes(block.key),
      )
    )
      throw Error("Missing project or unit: " + id);
}
const safeLink = (url) => {
  const parsed = new URL(url);
  if (parsed.protocol !== "https:" || parsed.username || parsed.password)
    throw Error("Expected public HTTPS link");
};
for (const item of profile.projects) {
  if (!item.skills?.length) throw Error("No skills for " + item.id);
  for (const [, url] of item.study?.refs || []) safeLink(url);
}
for (const e of profile.experiences || []) if (e.url) safeLink(e.url);
for (const [, url] of profile.training?.sources || []) safeLink(url);
const projectIds = new Set(profile.projects.map((p) => p.id));
for (const [, , id] of profile.security?.topics || [])
  if (!projectIds.has(id)) throw Error("Missing cybersecurity project");
for (const id of profile.enterprise?.products || [])
  if (!projectIds.has(id)) throw Error("Missing product");
const routes = new Set(projectIds);
for (const article of profile.articles || []) {
  const key = "veille-" + article.id;
  if (
    !/^[a-z0-9-]+$/.test(article.id) ||
    routes.has(key) ||
    !projectIds.has(article.related)
  )
    throw Error("Invalid article");
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(article.date) ||
    Number.isNaN(Date.parse(article.date))
  )
    throw Error("Invalid article date");
  routes.add(key);
  for (const [, url] of article.refs) safeLink(url);
}
if (profile.resume)
  for (const [id] of profile.resume.cases)
    if (!projectIds.has(id)) throw Error("Missing CV project");
const target = "public/bundle";
mkdirSync(target, { recursive: true });
writeSituations(profile, situations, target);
makeIndex(profile, target);
mkdirSync("generated", { recursive: true });
write("generated/profile.json", JSON.stringify(profile));
for (let i = 0; i < 4; i++) {
  const path = join(target, "photo" + i + ".webp");
  if (!profile.photos.length) {
    if (require("node:fs").existsSync(path))
      require("node:fs").unlinkSync(path);
    continue;
  }
  const bytes = read(join(folder, "photo" + i + ".webp"));
  if (
    bytes.toString("ascii", 8, 12) !== "WEBP" ||
    ["EXIF", "XMP ", "IPTC"].some((k) => bytes.includes(k))
  )
    throw Error("Unsafe metadata in photo " + i);
  write(path, bytes);
}

const business = join(target, "business.webp");
if (profile.enterprise?.image) {
  const capture = read(join(folder, "business.webp"));
  if (
    capture.toString("ascii", 8, 12) !== "WEBP" ||
    ["EXIF", "XMP ", "IPTC"].some((k) => capture.includes(k))
  )
    throw Error("Unsafe business capture");
  write(business, capture);
} else if (require("node:fs").existsSync(business)) {
  require("node:fs").unlinkSync(business);
}
copyFileSync(
  "node_modules/three/build/three.module.min.js",
  join(target, "three.js"),
);
copyFileSync("node_modules/three/LICENSE", join(target, "three-license.txt"));
for (const i of [10, 11])
  copyFileSync(
    profile.photos.length
      ? join(folder, "poster" + i + ".webp")
      : "public/render/poster0.webp",
    join(target, "poster" + i + ".webp"),
  );
for (const n of ["hardware", "director", "labels", "player", "lab"])
  copyFileSync(
    "scene/" + n + ".js",
    join(target, n === "player" ? "tour.js" : n + ".js"),
  );
write(
  join(target, "version.json"),
  JSON.stringify({
    name: "portfolio",
    version: require("../package.json").version,
    example: !process.env.PORTFOLIO_CONTENT,
  }),
);
// Sur DEV, le QR code reste un lien public déjà actif. Aucun domaine de recette imprimé.
const qr = require("qrcode");
const qrUrl = prefix
  ? profile.contact.linkedin || profile.contact.web
  : "https://zacharyhounsa.ovh/";
await qr.toFile(join(target, "profile-code.png"), qrUrl, {
  width: 384,
  margin: 4,
  errorCorrectionLevel: "M",
  color: { dark: "#08152bff", light: "#ffffffff" },
});

if (profile.projects.some((item) => item.studio)) {
  await makeTours(profile, target);
  await import("./tour-posters.mjs");
} else {
  // Clean only generated tour assets when switching to the example profile.
  const fs = require("node:fs");
  for (const name of fs.readdirSync(target)) {
    if (
      /^(?:immersion(?:-(?:fr|en)\.html|\.js)|frame-(?:studio|pc|reseau|histoire|ia|boutique(?:-en)?)-\d+(?:-\d+)?\.webp)$/.test(
        name,
      )
    )
      fs.unlinkSync(join(target, name));
  }
}
const task = process.argv.includes("--dev") ? "dev" : "build";
const result = spawnSync(
  process.execPath,
  [require.resolve("next/dist/bin/next"), task, "--webpack"],
  { stdio: "inherit" },
);
if (result.status !== 0) process.exit(result.status ?? 1);
if (task === "build") {
  write(
    "out/robots.txt",
    prefix
      ? "User-agent: *\nDisallow: /\n"
      : "User-agent: *\nAllow: /\nSitemap: https://zacharyhounsa.ovh/sitemap.xml\n",
  );
  if (!prefix) {
    const urls = [
      "/",
      "/en.html",
      "/cv.html",
      "/resume.html",
      ...[...routes].flatMap((id) =>
        ["fr", "en"].map((l) => "/" + l + "/" + id + ".html"),
      ),
    ];
    write(
      "out/sitemap.xml",
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        urls
          .map(
            (p) => "<url><loc>https://zacharyhounsa.ovh" + p + "</loc></url>",
          )
          .join("") +
        "</urlset>",
    );
  }
}

if (task === "build") {
  generateDossier(profile, "out/bundle", folder);
  await import("./pdf.mjs");
  await import("./presentation.mjs");
}
