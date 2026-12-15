import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
const text = (file) => readFileSync(file, "utf8");
const src = JSON.parse(text("generated/profile.json"));
const base = process.env.PORTFOLIO_BASE ?? "/portfolio-v2";
const media = (file) =>
  "data:image/" +
  (file.endsWith(".png") ? "png" : "webp") +
  ";base64," +
  readFileSync(file).toString("base64");
const source = await build({
  entryPoints: ["deck/Player.tsx"],
  bundle: true,
  write: false,
  platform: "browser",
  format: "iife",
  jsx: "automatic",
  minify: true,
  target: ["es2021"],
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [
    {
      name: "reuse-three",
      setup(b) {
        b.onResolve({ filter: /^\.\/three\.js$/ }, () => ({
          path: resolve("node_modules/three/build/three.module.min.js"),
        }));
      },
    },
  ],
});
const code = source.outputFiles[0].text.replaceAll("</script", "<\\/script");
for (const en of [false, true]) {
  const t = (s) => s?.split("|")[+en] || s?.split("|")[0] || "";
  // Allowlist public presentation fields. Do not copy the full profile into the offline file.
  const slides = [];
  function add(id, group, title, body, notes = [], visual = "plain") {
    slides.push({
      id,
      group: t(group),
      title: t(title),
      body: t(body),
      notes: notes.map(t),
      visual,
    });
  }
  add(
    "intro",
    "Présentation|Introduction",
    src.name,
    src.introduction.role,
    [src.introduction.school, src.introduction.region],
    "signature",
  );
  if (src.portrait)
    add(
      "story",
      "Mon parcours|My journey",
      src.portrait.title,
      src.portrait.paragraphs[0],
      [src.portrait.paragraphs[1]],
      "radio",
    );
  if (src.training)
    add(
      "training",
      "Formation|Education",
      src.training.course,
      src.training.text,
      [src.training.school, src.training.cohort, src.training.campus],
      "terminal",
    );
  if (src.experiences?.length) {
    const e = src.experiences[0];
    add(
      "work",
      e.period,
      e.title,
      e.summary,
      [e.position, e.place, e.note].filter(Boolean),
      "portal",
    );
  }
  const item = (id) => src.projects.find((p) => p.id === id);
  for (const id of src.training?.blocks || []) {
    const ref = item(id.projects[0]);
    add(
      id.key,
      id.key + " · " + t(id.name),
      id.action,
      id.description,
      ref?.skills || [],
      ref?.context?.visual,
    );
  }
  if (src.story?.length)
    add(
      "lab",
      "HOME.BZH",
      "De la G6.0 à la G6.1|From G6.0 to G6.1",
      src.story.at(-1),
      src.production.map(
        (n, i) => ["PowerEdge", "OptiPlex", "ASUS"][i] + " × " + n,
      ),
      "infra",
    );
  add("tour", "HOME.BZH", "PowerEdge R740xd", src.chapters[0][4], [], "model");
  if (src.enterprise)
    add(
      "business",
      "Entrepreneuriat|Entrepreneurship",
      src.enterprise.title,
      src.business[0],
      src.enterprise.activities.map((a) => a[0]),
      "portal",
    );
  if (src.articles?.length)
    add(
      "watch",
      "Veille technologique|Technology watch",
      src.watchFocus || src.articles[0].title,
      src.watchIntro || src.articles[0].intro,
      [src.articles[0].test],
      "ai",
    );
  if (src.security?.achievement) {
    const a = src.security.achievement;
    add(
      "contest",
      "Cybersécurité|Cybersecurity",
      a.event,
      t(a.rank) + " " + t(a.label),
      [a.detail],
      "terminal",
    );
  }
  if (src.portrait)
    add(
      "future",
      "Projet professionnel|Career plan",
      "Après le BTS|After graduation",
      src.portrait.direction,
      [],
      "globe",
    );
  add(
    "contact",
    "Contact",
    src.name,
    src.contact.email,
    [base && src.contact.linkedin ? "LinkedIn" : t("Profil|Profile")],
    "qr",
  );
  for (const e of src.experiences?.slice(1) || [])
    add(
      "job" + slides.length,
      e.period,
      e.title,
      e.summary,
      [e.position, e.place],
      "people",
    );
  for (const x of src.projects)
    add(
      "case-" + x.id,
      x.category,
      x.title,
      x.work,
      x.skills,
      x.context?.visual,
    );
  const data = {
    en,
    slides,
    counts: src.production,
    chapters: src.chapters.map((c) => [
      c[0],
      t(c[1]),
      t(c[3]).replace("\\n", " "),
      t(c[4]),
    ]),
    image: media("out/bundle/profile-code.png"),
    poster: media("out/render/poster9.webp"),
    home: en ? "en.html" : "index.html",
  };
  const payload = JSON.stringify(data).replaceAll("<", "\\u003c");
  const license =
    text("node_modules/three/LICENSE") +
    "\n" +
    text("node_modules/react/LICENSE") +
    "\n" +
    text("node_modules/react-dom/LICENSE");
  const html =
    '<!doctype html><html lang="' +
    (en ? "en" : "fr") +
    '"><head><link rel="icon" href="data:,"/><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><meta name="robots" content="noindex,nofollow"/><title>ZHH · ' +
    t("Présentation|Presentation") +
    "</title><style>" +
    text("deck/style.css") +
    '</style></head><body><div id="root"></div><script type="application/json" id="data">' +
    payload +
    "</script><script>" +
    code +
    "</script><!--" +
    license.replaceAll("--", "—") +
    "--></body></html>";
  writeFileSync(
    "out/" + (en ? "presentation-en" : "presentation") + ".html",
    html,
  );
}
