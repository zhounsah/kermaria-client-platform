import { catalog, sections, names } from "./catalog.mjs";
import { engine } from "./engine.js";
import { clamp, smooth, mix } from "./kit.js";
const $ = (q) => document.querySelector(q);
const data = JSON.parse($("#data").textContent),
  en = document.documentElement.lang === "en",
  t = (s) => s.split("|")[+en] || s.split("|")[0];
const canvas = $("canvas"),
  surface = $(".stage"),
  slider = $("#time"),
  audio = $("audio"),
  tool = $(".tools"),
  tracks = [...document.querySelectorAll("nav a")];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const endTitles = [
  "Mes générations|My timeline",
  "Visiter le R740xd|Explore the R740xd",
  "Voir l’étude|See the proposal",
  "Comparer les PC|Compare builds",
  "Voir le projet|View project",
  "Lire le cas|Read the case",
];
const home = (data.source || "../") + (en ? "en" : "index") + ".html",
  project = (id) =>
    (data.source || "../") + (en ? "en" : "fr") + "/" + id + ".html";
if (data.source) $(".brand").href = home;
const period = [6, 6, 6, 5.5, 6, 9],
  modes = [
    [],
    [],
    [],
    ["Intel", "AMD"],
    [
      "Machines virtuelles|Virtual machines",
      "Sauvegarde|Backup",
      "Accès|Access",
    ],
    [],
  ];
let rig = null,
  route = -1,
  choice = 0,
  steps = [],
  pins = [],
  buttons = [],
  labels = innerWidth > 550,
  selected = -1,
  now = 0,
  duration = 0,
  playing = false,
  muted = true,
  phase = 0,
  raf = 0,
  last = 0,
  transition = null,
  drag = null,
  stopped = false;
function optionsLabel() {
  const show = route === 3 && !!data.prices;
  $("#budget").hidden = !show;
  if (show)
    $("#budget").textContent =
      new Intl.NumberFormat(en ? "en-IE" : "fr-FR", {
        style: "currency",
        currency: "EUR",
      }).format((choice ? data.prices.amd : data.prices.intel) / 100) +
      " · " +
      t(
        choice
          ? "Alternative · sept. 2026|Alternative · Sep 2026"
          : "Choix retenu · sept. 2026|Selected · Sep 2026",
      );
}
const controls = { az: 0, el: 0, zoom: 1 };
function reset() {
  Object.assign(controls, { az: 0, el: 0, zoom: 1 });
}
const format = (x) =>
  String(Math.floor(x / 60)).padStart(2, "0") +
  ":" +
  String(Math.floor(x % 60)).padStart(2, "0");
function button(txt, handler) {
  const el = document.createElement("button");
  el.type = "button";
  el.textContent = txt;
  el.onclick = handler;
  return el;
}
function symbol(el, key, name) {
  el.setAttribute("aria-label", name);
  el.title = name;
  el.querySelector("path").setAttribute("d", data.icons[key]);
}
function updateButtons() {
  const label = t(
    playing
      ? "Pause"
      : now >= duration
        ? "Revoir|Replay"
        : now > 0
          ? "Reprendre|Resume"
          : "Lancer la visite|Play tour",
  );
  $("#play").dataset.playing = $("#action").dataset.playing = String(playing);
  const id = playing ? "pause" : "play";
  symbol($("#play"), id, label);
  $("#action").replaceChildren($("#play svg").cloneNode(true), label);
  $("#mute").setAttribute("aria-pressed", String(!muted));
  symbol($("#mute"), muted ? "mute" : "sound", t("Musique|Music"));
  $("#prev").disabled = selected === 0;
  $("#next").disabled = selected === steps.length - 1;
}
function sound() {
  if (!playing || muted) {
    audio.pause();
    return;
  }
  // Don't restart a non-seekable stream on each animation frame.
  if (
    now === 0 ||
    (audio.seekable.length &&
      audio.seekable.end(audio.seekable.length - 1) >= now)
  ) {
    audio.currentTime = now;
  }
  audio.play().catch((err) => {
    if (err.name !== "AbortError") {
      muted = true;
      updateButtons();
    }
  });
}
function pause() {
  playing = false;
  last = 0;
  sound();
  updateButtons();
}
function run() {
  if (playing) {
    pause();
    return;
  }
  if (now >= duration) {
    now = 0;
    selected = -1;
  }
  transition = null;
  playing = true;
  last = 0;
  reset();
  updateButtons();
  sound();
  draw();
  queue();
}
function center(el) {
  const list = el.parentElement;
  if (list.scrollWidth > list.clientWidth)
    list.scrollLeft +=
      el.getBoundingClientRect().left -
      list.getBoundingClientRect().left -
      (list.clientWidth - el.clientWidth) / 2;
}
function explain(i) {
  selected = i;
  const trigger = $("#incident");
  trigger.hidden = route !== 5;
  if (!trigger.hidden)
    trigger.textContent = t(
      i === 4
        ? "Rétablir le bureau|Restore desktop"
        : "Simuler la coupure|Simulate outage",
    );
  optionsLabel();
  const [short, title, copy, year] = steps[i].map((v) => t(v));
  $("#overline").textContent =
    year ||
    t(names[route]) +
      "   /   " +
      String(i + 1).padStart(2, "0") +
      "   " +
      short;
  $("#title").textContent = title;
  $("#description").textContent = copy;
  buttons.forEach((b, j) => b.setAttribute("aria-current", String(j === i)));
  center(buttons[i]);
  updateButtons();
  if (!rig) {
    const key =
      sections[route] +
      (en && route === 5 ? "-en" : "") +
      "-" +
      i +
      (choice ? "-" + choice : "");
    $("#still").src = data.stills?.[key] || "./frame-" + key + ".webp";
  }
}
function pose() {
  const n = now / period[route],
    i = Math.min(steps.length - 1, Math.floor(n));
  return reduced.matches ? i : i === 0 ? 0 : i - 1 + smooth(n - i, 0, 0.37);
}
function positionPins() {
  const zones = [];
  const w = surface.clientWidth,
    h = surface.clientHeight;
  for (const { node, el, step } of pins) {
    const active = String(step === selected);
    if (el.dataset.on !== active) el.dataset.on = active;
    if (!labels || w < 240 || (route === 3 && step === 2 && selected >= 5)) {
      el.hidden = true;
      continue;
    }
    const point = rig.project(node);
    if (
      !point ||
      point[0] < 6 ||
      point[1] < 20 ||
      point[0] > w - 6 ||
      point[1] > h - 8
    ) {
      el.hidden = true;
      continue;
    }
    el.hidden = false;
    if (
      route === 3 &&
      step === 1 &&
      el.textContent !== (choice ? "B550M" : "B760M")
    )
      el.textContent = choice ? "B550M" : "B760M";
    const ew = el.offsetWidth,
      eh = el.offsetHeight;
    const x = clamp(point[0] - ew / 2, 4, w - ew - 4),
      y = point[1] - eh - 12;
    if (
      y < 3 ||
      zones.some(
        (r) =>
          r.x < x + ew + 3 &&
          x < r.x + r.w + 3 &&
          r.y < y + eh + 5 &&
          y < r.y + r.h + 5,
      )
    ) {
      el.hidden = true;
      continue;
    }
    zones.push({ x, y, w: ew, h: eh });
    el.style.transform =
      "translate(" + Math.round(x) + "px," + Math.round(y) + "px)";
  }
}
function draw() {
  if (route < 0) return;
  const i = Math.min(steps.length - 1, Math.floor(now / period[route]));
  if (i !== selected) explain(i);
  if (rig) {
    const progress = transition ? transition.at : pose();
    const drift =
      reduced.matches || !playing
        ? 0
        : 0.115 * Math.sin((now / period[route]) * Math.PI);
    rig.frame(progress, reduced.matches ? 0 : phase, choice, controls, drift);
    positionPins();
  }
  slider.value = now;
  slider.style.setProperty("--pos", (100 * now) / duration + "%");
  if ($("#now").textContent !== format(now))
    $("#now").textContent = format(now);
  const clockLabel = format(now) + " · " + t(steps[i][0]);
  if (slider.getAttribute("aria-valuetext") !== clockLabel)
    slider.setAttribute("aria-valuetext", clockLabel);
}
function tick(clock) {
  raf = 0;
  if (document.hidden) return;
  if (playing) {
    if (last)
      now = Math.min(duration, now + Math.min(0.5, (clock - last) / 1000));
    phase = now;
    last = clock;
    if (now >= duration) pause();
  }
  if (transition) {
    const a = smooth(clock - transition.since, 0, transition.length);
    transition.at = mix(transition.start, transition.end, a);
    if (a >= 1) transition = null;
  }
  draw();
  if (playing || transition) queue();
}
function queue() {
  if (!raf) raf = requestAnimationFrame(tick);
}
function jump(i) {
  const start = transition?.at ?? pose();
  pause();
  reset();
  i = clamp(i, 0, steps.length - 1);
  now = (i + (i === 0 ? 0 : 0.42)) * period[route];
  phase = now;
  transition = null;
  if (rig && !reduced.matches && start !== i && Math.abs(start - i) < 2.1) {
    transition = {
      at: start,
      start,
      end: i,
      since: performance.now(),
      length: 1000,
    };
    queue();
  }
  draw();
}
$("#incident").onclick = () => jump(selected === 4 ? 5 : 4);
function menu() {
  const deck = $("#stops");
  deck.replaceChildren();
  buttons = steps.map(([label], i) => {
    const b = button(t(label), () => jump(i));
    b.dataset.step = String(i + 1).padStart(2, "0");
    deck.appendChild(b);
    return b;
  });
  const options = $("#options");
  options.replaceChildren();
  modes[route].forEach((label, i) => {
    const b = button(t(label), () => selectMode(i));
    b.setAttribute("aria-pressed", String(i === choice));
    options.appendChild(b);
  });
  $("#ask").hidden = route !== 4;
}
function selectMode(i) {
  pause();
  transition = null;
  choice = i;
  steps = catalog(data, choice)[route];
  $("#notice").textContent = "";
  document
    .querySelectorAll("#options button")
    .forEach((el, j) => el.setAttribute("aria-pressed", String(i === j)));
  if (route === 3 && selected < 2) {
    now = period[route] * 2.42;
    reset();
  }
  if (route === 4) {
    now = 0;
    phase = 0;
    reset();
    buttons.forEach((b, j) => (b.textContent = t(steps[j][0])));
  }
  selected = -1;
  draw();
}
function fallback() {
  if (stopped) return;
  stopped = true;
  if (rig) {
    rig.destroy();
    rig = null;
  }
  transition = null;
  pins = [];
  $("#pins").replaceChildren();
  tool.hidden = true;
  canvas.hidden = true;
  $("#still").hidden = false;
  $("#status").textContent = t(
    "Vues fixes · 3D indisponible|Stills · 3D unavailable",
  );
  selected = -1;
  draw();
}
function resize() {
  rig?.resize();
  if (selected >= 0) center(buttons[selected]);
  if (route >= 0) center(tracks[route]);
  draw();
}
function open() {
  const index = sections.indexOf(location.hash.slice(1));
  if (route >= 0) pause();
  route = index < 0 ? 1 : index;
  now = 0;
  selected = -1;
  choice = 0;
  phase = 0;
  transition = null;
  last = 0;
  drag = null;
  reset();
  tracks.forEach((a, i) => {
    if (i === route) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  $("#switcher").value = sections[route];
  $("#language").hash = sections[route];
  const link = [
    home + "#story",
    home + "#tour",
    project("studio-rsv"),
    project("studio-rsv"),
    project("kermaria-ai"),
    data.shop ? project(data.shop) : home + "#projects",
  ][route];
  $("#case").href = link;
  $("#case").textContent = t(endTitles[route]) + " ↗";
  $("#back").href = home + "#immersions";
  document.title = t(names[route]) + " · ZHH 3D";
  document.body.dataset.scene = sections[route];
  window.scrollTo(0, 0);
  $("#prompt").value = "";
  $("#notice").textContent = "";
  steps = catalog(data, 0)[route];
  duration = period[route] * steps.length;
  slider.max = duration;
  $("#length").textContent = format(duration);
  menu();
  $("#pins").replaceChildren();
  if (rig) {
    try {
      const list = rig.load(route, en);
      pins = list.map((item) => {
        const el = button(t(item.label), () => jump(item.step));
        el.className = "pin";
        $("#pins").appendChild(el);
        return { ...item, el };
      });
    } catch {
      fallback();
    }
  }
  $("#tags").setAttribute("aria-pressed", String(labels));
  resize();
  document.body.dataset.ready = rig ? "3d" : "poster";
}
function orbit(deltaX = 0, deltaY = 0, zoom = 1) {
  if (playing) pause();
  controls.az += deltaX;
  controls.el = clamp(controls.el + deltaY, -1, 1);
  controls.zoom = clamp(controls.zoom * zoom, 0.72, 1.9);
  draw();
}
$("#action").onclick = $("#play").onclick = run;
$("#prev").onclick = () => jump(selected - 1);
$("#next").onclick = () => jump(selected + 1);
$("#mute").onclick = () => {
  muted = !muted;
  updateButtons();
  sound();
};
$("#left").onclick = () => orbit(-0.34);
$("#right").onclick = () => orbit(0.34);
$("#minus").onclick = () => orbit(0, 0, 0.84);
$("#plus").onclick = () => orbit(0, 0, 1.18);
$("#tags").onclick = () => {
  labels = !labels;
  $("#tags").setAttribute("aria-pressed", String(labels));
  draw();
};
$("#reset").onclick = () => {
  pause();
  reset();
  draw();
};
$("#focus").hidden = !document.fullscreenEnabled;
$("#focus").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    $("#focus").hidden = true;
  }
};
document.addEventListener("fullscreenchange", () =>
  $("#focus").setAttribute(
    "aria-pressed",
    String(!!document.fullscreenElement),
  ),
);
slider.oninput = () => {
  pause();
  transition = null;
  reset();
  phase = now = Number(slider.value);
  draw();
};
canvas.onpointerdown = (e) => {
  if (!e.isPrimary) return;
  pause();
  drag = [e.clientX, e.clientY];
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove = (e) => {
  if (!drag || !e.isPrimary) return;
  orbit((drag[0] - e.clientX) * 0.009, (e.clientY - drag[1]) * 0.007);
  drag = [e.clientX, e.clientY];
};
canvas.onlostpointercapture = () => (drag = null);
canvas.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  pause();
  fallback();
  document.body.dataset.ready = "poster";
});
document.addEventListener("keydown", (e) => {
  if (
    e.ctrlKey ||
    e.altKey ||
    e.metaKey ||
    e.target.matches("input,textarea,select") ||
    e.defaultPrevented
  )
    return;
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    jump(selected + (e.key === "ArrowLeft" ? -1 : 1));
  } else if (e.key === " " && !e.target.closest("a,button")) {
    e.preventDefault();
    run();
  } else if (e.key === "Home" || e.key === "End") {
    e.preventDefault();
    jump(e.key === "Home" ? 0 : steps.length - 1);
  }
});
$("#ask").onsubmit = (e) => {
  e.preventDefault();
  const prompt = $("#prompt")
    .value.toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  const categories = [
    [1, /sauveg|copie|restau|restore|backup|recover|fichier|file/],
    [2, /droit|acces|access|user|compte|permission|groupe/],
    [0, /\bvm[s]?\b|machine|serveur|server|hyper-?v|invent/],
  ];
  const key = categories.find(([, re]) => re.test(prompt))?.[0] ?? -1;
  if (key === -1) {
    pause();
    $("#notice").textContent = t(
      "Choisis un exemple sur les VM, les sauvegardes ou les accès.|Choose a VM, backup or access example.",
    );
    return;
  }
  $("#prompt").blur();
  selectMode(key);
  $("#notice").textContent = t(
    "Exemple simulé · " +
      t(modes[4][key]) +
      "|Simulation · " +
      t(modes[4][key]),
  );
  run();
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
  else resize();
});
reduced.addEventListener("change", () => {
  transition = null;
  pause();
  draw();
});
$("#switcher").onchange = (e) => {
  location.hash = e.target.value;
};
addEventListener("hashchange", open);
new ResizeObserver(resize).observe(surface);
try {
  rig = engine(canvas, data.counts, data.brand);
} catch {
  fallback();
}
$("#status").textContent = rig
  ? t("3D · Glisser pour pivoter|3D · Drag to orbit")
  : t("Vues fixes · 3D indisponible|Stills · 3D unavailable");
open();
