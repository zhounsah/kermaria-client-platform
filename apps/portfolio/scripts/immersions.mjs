import { build } from "esbuild";
import fs from "node:fs";
import { join, resolve } from "node:path";
import { names, sections } from "../immersion/catalog.mjs";
function shell(en, content, css) {
  const tr = (s) => s.split("|")[+en] || s.split("|")[0];
  const icons = {
    play: "M7 4L20 12 7 20Z",
    pause: "M8 5V19M16 5V19",
    prev: "M15 5L8 12 15 19",
    next: "M9 5L16 12 9 19",
    minus: "M5 12H19",
    plus: "M12 5V19M5 12H19",
    reset: "M3 4v6h6M3.3 10a9 9 0 1 1 2.2 8",
    left: "M8 5L3 10 8 15M3 10h11q7 0 7 9",
    right: "M16 5L21 10 16 15M21 10h-11q-7 0-7 9",
    focus: "M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15",
    tags: "M4 12a8 8 0 1 1 16 0 8 8 0 1 1-16 0M10 12a2 2 0 1 1 4 0 2 2 0 1 1-4 0",
    sound: "M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18",
    mute: "M3 9H7L12 5V19L7 15H3ZM16 10L21 15M21 10L16 15",
    close: "M6 6L18 18M6 18L18 6",
  };
  function icon(id, label) {
    return `<button id="${id}" title="${tr(label)}" aria-label="${tr(label)}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[id]}"/></svg></button>`;
  }
  const home = en ? "en" : "index";
  const title = tr("Immersion 3D|3D tours");
  return `<!doctype html><html lang="${en ? "en" : "fr"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
 <title>${title} · ZHH</title><link rel="icon" href="../zhh.svg"><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#070c17"><style>${css}</style></head>
 <body><main>
 <header><a class="brand" href="../${home}.html" aria-label="${tr("ZHH · Accueil du portfolio|ZHH · Portfolio home")}"><i></i>ZHH</a>
 <nav aria-label="${tr("Visites|Tours")}">${sections.map((key, i) => `<a id="${key}" href="#${key}">${tr(names[i])}</a>`).join("")}</nav><select id="switcher" aria-label="${tr("Changer de visite|Change tour")}">${sections.map((key, i) => `<option value="${key}">${tr(names[i])}</option>`).join("")}</select>
 <div class="utils"><a id="language" href="immersion-${en ? "fr" : "en"}.html">${en ? "FR" : "EN"}</a>${icon("focus", "Plein écran|Fullscreen")}<a id="back" class="exit" href="../${home}.html#story">${tr("Retour|Back")} ↗</a></div></header>
 <section class="view">
 <div class="exhibit"><div class="stage"><div class="grid"></div><canvas aria-hidden="true"></canvas><img id="still" alt="" hidden><div id="pins"></div></div>
 <div class="hud"><small id="status"></small><div class="tools">${icon("tags", "Repères cliquables|Clickable labels")}${icon("left", "Tourner à gauche|Rotate left")}${icon("right", "Tourner à droite|Rotate right")}${icon("minus", "Dézoomer|Zoom out")}${icon("plus", "Zoomer|Zoom in")}${icon("reset", "Recentrer|Reset view")}</div></div></div>
 <div class="text">
 <div class="kicker"><i></i><span id="overline"></span></div>
 <div aria-live="polite" aria-atomic="true"><h1 id="title">${title}</h1><p id="description"></p></div>
 <div id="options"></div><button id="incident" hidden></button><small id="budget" hidden></small>
 <form autocomplete="off" hidden id="ask"><label for="prompt">${tr("Question locale · aucun envoi|Local question · never sent")}</label><div><input id="prompt" autocomplete="off" maxlength="160" placeholder="${tr("Ex. Combien de VM ?|E.g. How many VMs?")}"><button type="submit" aria-label="${tr("Illustrer la demande|Illustrate question")}">→</button></div><p role="status" id="notice"></p></form>
 <div class="actions"><button id="action"></button><a id="case" href="../${home}.html#story"></a></div>
 </div>
 </section>
 <footer><div class="bar">${icon("prev", "Étape précédente|Previous step")}${icon("play", "Lecture|Play")}${icon("next", "Étape suivante|Next step")}<span role="timer" aria-live="off" id="now">00:00</span><input aria-label="${tr("Position dans la visite|Tour position")}" type="range" min="0" max="100" step="0.05" value="0" id="time"><span id="length"></span>${icon("mute", "Musique|Music")}</div>
 <div id="stops" role="group" aria-label="${tr("Étapes|Stages")}"></div></footer>
 <noscript>${tr("Active JavaScript pour parcourir les chapitres.|Enable JavaScript to explore the chapters.")}</noscript>
 </main><audio preload="none" src="../render/score.mp3"></audio><script type="application/json" id="data">${JSON.stringify({ ...content, icons }).replaceAll("<", "\\u003c")}</script><script type="module" src="./immersion.js"></script></body></html>`;
}
export async function makeTours(p, folder) {
  const store = p.projects.find((item) => item.storeTour && item.walkthrough);
  const content = {
    brand: store?.category,
    shop: store?.id,
    counts: p.production,
    dates: p.date,
    eras: p.milestones,
    prices: p.projects.find((project) => project.studio)?.studio,
  };
  const css = fs.readFileSync("immersion/style.css", "utf8");
  const js = await build({
    entryPoints: ["immersion/player.js"],
    bundle: true,
    minify: true,
    write: false,
    target: "es2021",
    format: "iife",
    legalComments: "eof",
    platform: "browser",
  });
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(join(folder, "immersion.js"), js.outputFiles[0].contents);
  for (const en of [false, true])
    fs.writeFileSync(
      join(folder, "immersion-" + (en ? "en" : "fr") + ".html"),
      shell(en, content, css),
    );
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === resolve("scripts/immersions.mjs")
) {
  await makeTours(
    JSON.parse(fs.readFileSync("generated/profile.json", "utf8")),
    process.argv[2] || "out/bundle",
  );
}
