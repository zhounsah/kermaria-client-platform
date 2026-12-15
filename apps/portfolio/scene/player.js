import { pose, clamp, buildRig } from "./director.js";
import { diagram } from "./labels.js";
// The standard portfolio handlers run separately from the director.
const $ = (s) => document.querySelector(s),
  data = JSON.parse(document.querySelector("#tour-data").textContent),
  { production: counts, chapters, base, en } = data;
const duration = 117,
  chapterOf = (t) => chapters.reduce((a, x, i) => (t >= x[0] ? i : a), 0),
  langText = (s, eng = en) => s.split("|")[+eng] || s.split("|")[0];
const tour = $("#tour"),
  viewport = $("#space"),
  screen3 = $("#model"),
  seek = $("#seek"),
  clock = $("#clock"),
  rm = matchMedia("(prefers-reduced-motion: reduce)"),
  soundtrack = $("#music");
const paths = {
  play: "M5 3V21L21 12Z",
  pause: "M5 3H10V21H5ZM14 3H19V21H14Z",
  replay: "M5 4V8A9 9 0 1 1 3 14H6A6 6 0 1 0 8 9L12 12H2V2Z",
  mute: "M3 9H7L13 4V20L7 15H3ZM16 8L19 11L22 8L23 10L20 13L23 16L22 18L19 15L16 18L15 16L18 13L15 10Z",
  music:
    "M3 9H7L13 4V20L7 15H3ZM15 9Q18 12 15 15L17 16Q21 12 17 8ZM18 5Q24 12 18 19L20 20Q27 12 20 4Z",
};
function icon(key) {
  return (
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
    paths[key] +
    '"/></svg>'
  );
}
let rig = null,
  time = 0,
  playing = false,
  then = 0,
  raf = 0,
  index = -1,
  second = -1,
  sound = false,
  drag = null,
  stills = [],
  compact = false;
try {
  rig = buildRig(screen3, counts);
} catch (err) {
  console.warn("3D unavailable", err.message);
}
function fallback() {
  $("#mark").hidden = true;
  rig = null;
  screen3.hidden = true;
  $(".gear").hidden = true;
  $("#still").hidden = false;
  stills = chapters.map(
    (_, i) =>
      base + (i >= 10 ? "/bundle/poster" : "/render/poster") + i + ".webp",
  );
  index = -1;
}
if (!rig) fallback();
const stops = chapters.map((c, i) =>
  i === 0 ? 0 : c[0] + (i === 1 ? 3.95 : i === 9 ? 3.2 : 5.7),
);
const parts = chapters.map((c, i) => {
  let b = document.createElement("button");
  b.dataset.num = String(i).padStart(2, "0");
  b.addEventListener("click", () => go(i));
  $("#chapters").append(b);
  return b;
});
const format = (t) =>
  String(Math.floor(t / 60)).padStart(2, "0") +
  ":" +
  String(Math.floor(t % 60)).padStart(2, "0");
function toolbar() {
  let s = playing ? "pause" : time >= duration ? "replay" : "play",
    a = langText(
      playing
        ? "Pause"
        : time >= duration
          ? "Revoir|Replay"
          : time === 0
            ? "Lancer la visite|Start tour"
            : "Reprendre|Resume",
    );
  $("#action").innerHTML = icon(s) + a;
  $("#play").innerHTML = icon(s);
  $("#play").setAttribute("aria-label", a);
  $("#learn").textContent = langText("En détail|Learn more");
  $("#sound").innerHTML = icon(sound ? "music" : "mute");
  $("#sound").setAttribute("aria-pressed", String(sound));
  $("#sound").title = langText(
    sound ? "Couper le son|Mute" : "Activer la musique|Enable music",
  );
  $("#before").disabled = index === 0;
  $("#after").disabled = index === parts.length - 1;
}
function centerChapter() {
  const list = $("#chapters"),
    active = parts[index];
  if (!active) return;
  const r = active.getBoundingClientRect(),
    box = list.getBoundingClientRect();
  if (r.left < box.left || r.right > box.right)
    list.scrollLeft += r.left + r.width / 2 - box.left - box.width / 2;
}
function copy(i) {
  const enter = index !== i && playing;
  index = i;
  let item = chapters[i];
  $("#copy").classList.toggle("home", !i);
  $("#kicker").textContent = langText(item[2]);
  let [a, b] = langText(item[3]).split("\n");
  const title = document.createElement("span");
  title.textContent = b;
  $("#headline").replaceChildren(a + " ", title);
  $("#subtitle").textContent = langText(item[4]);
  $("#readout").textContent = langText(item[5]);
  if (enter) {
    $("#copy").classList.remove("inview");
    requestAnimationFrame(() => $("#copy").classList.add("inview"));
  }
  parts.forEach((b, j) => {
    b.innerText = langText(chapters[j][1]);
    b.setAttribute("aria-current", String(i === j));
  });
  centerChapter();
  $("#overhead").hidden = !rig || i < 2 || i > 4;
  if (!rig) {
    $("#still").src = stills[i];
    $("#readout").textContent =
      langText("Vue fixe · |Still · ") + langText(item[5]);
  }
  toolbar();
}
function draw(playback = false) {
  const i = chapterOf(time);
  const changed = index !== i;
  if (changed) copy(i);
  // Reduced motion holds a still pose until the next chapter or a manual change.
  if (rig && (!playback || !rm.matches || changed)) {
    const at = rm.matches ? stops[i] : time;
    rig.frame(at);
    $("#overhead").setAttribute("aria-pressed", String(rig.overhead));
    const c = $("#mark"),
      ctx = c.getContext("2d");
    ctx.setTransform(
      c.width / screen3.clientWidth,
      0,
      0,
      c.height / screen3.clientHeight,
      0,
      0,
    );
    diagram(ctx, screen3.clientWidth, screen3.clientHeight, at, compact, {
      en,
      rig,
      chapters,
      counts,
      chapterOf,
      rm,
    });
  }
  seek.value = time;
  seek.style.setProperty("--pct", (100 * time) / duration + "%");
  if (changed || second !== Math.floor(time)) {
    const elapsed = format(time);
    second = Math.floor(time);
    if (clock.textContent !== elapsed) clock.textContent = elapsed;
    seek.setAttribute(
      "aria-valuetext",
      elapsed + " · " + langText(chapters[i][1]),
    );
  }
}
function size() {
  compact = innerWidth <= 900;
  if (rig)
    rig.resize(
      screen3.clientWidth || 1,
      screen3.clientHeight || 1,
      Math.min(devicePixelRatio, 2, 2000 / Math.max(1, screen3.clientWidth)),
      compact,
    );
  $("#mark").width = screen3.width;
  $("#mark").height = screen3.height;
  draw();
  centerChapter();
}
function resetCamera() {
  if (rig) Object.assign(rig.control, { az: 0, el: 0, zoom: 1, top: false });
}
function syncSound() {
  if (!sound || !playing) {
    soundtrack.pause();
    return;
  }
  soundtrack.currentTime = time;
  soundtrack.play().catch((e) => {
    if (e.name !== "AbortError") {
      sound = false;
      toolbar();
    }
  });
}
function tick(t) {
  if (!playing) return;
  if (then) time = Math.min(duration, time + (t - then) / 1000);
  then = t;
  if (
    sound &&
    !soundtrack.paused &&
    soundtrack.readyState >= 3 &&
    Math.abs(soundtrack.currentTime - time) > 0.08
  )
    time = soundtrack.currentTime;
  draw(true);
  if (time >= duration) pause();
  else raf = requestAnimationFrame(tick);
}
function pause() {
  playing = false;
  cancelAnimationFrame(raf);
  then = 0;
  syncSound();
  toolbar();
}
function toggle() {
  if (playing) return pause();
  resetCamera();
  if (time >= duration) time = 0;
  playing = true;
  then = 0;
  syncSound();
  draw();
  toolbar();
  raf = requestAnimationFrame(tick);
}
function go(i) {
  let resume = playing;
  pause();
  resetCamera();
  i = clamp(i, 0, parts.length - 1);
  time = resume ? chapters[i][0] : stops[i];
  draw();
  toolbar();
  if (resume) toggle();
}
function orientation(dx, dy, fac = 1) {
  if (!rig) return;
  if (playing) pause();
  if (rig.control.top && (dx || dy)) {
    rig.control.top = false;
    rig.control.az = -pose(time)[1];
    rig.control.el = 1.39 - pose(time)[2];
  }
  rig.control.az += dx;
  rig.control.el += dy;
  rig.control.zoom = clamp(rig.control.zoom * fac, 0.72, 1.9);
  draw();
}

$("#action").onclick = $("#play").onclick = toggle;
$("#before").onclick = () => go(index - 1);
$("#after").onclick = () => go(index + 1);
$("#overhead").onclick = () => {
  pause();
  const top = !rig.overhead;
  resetCamera();
  rig.control.top = top;
  draw();
};
$("#prevAngle").onclick = () => orientation(-0.42, 0);
$("#nextAngle").onclick = () => orientation(0.42, 0);
$("#zoomIn").onclick = () => orientation(0, 0, 1.15);
$("#zoomOut").onclick = () => orientation(0, 0, 1 / 1.15);
$("#recenter").onclick = () => {
  resetCamera();
  draw();
};
screen3.onpointerdown = (e) => {
  if (playing) pause();
  drag = [e.clientX, e.clientY];
  screen3.setPointerCapture(e.pointerId);
};
screen3.onpointermove = (e) => {
  if (!drag) return;
  orientation((drag[0] - e.clientX) * 0.009, (e.clientY - drag[1]) * 0.007);
  drag = [e.clientX, e.clientY];
};
screen3.onlostpointercapture = () => (drag = null);
$("#sound").onclick = () => {
  sound = !sound;
  syncSound();
  toolbar();
};
$("#full").hidden = !document.fullscreenEnabled;
function reportFullscreen() {
  $("#full").setAttribute(
    "aria-pressed",
    String(document.fullscreenElement === tour),
  );
}
reportFullscreen();
document.addEventListener("fullscreenchange", reportFullscreen);
rm.addEventListener("change", () => draw());
$("#full").onclick = async () => {
  try {
    if (document.fullscreenElement === tour) await document.exitFullscreen();
    else await tour.requestFullscreen();
  } catch {
    // Embedded browsers can advertise fullscreen while denying the request.
    reportFullscreen();
    $("#full").hidden = !document.fullscreenElement;
  }
};
seek.oninput = () => {
  pause();
  time = Number(seek.value);
  resetCamera();
  draw();
  toolbar();
};
$("#learn").onclick = () => {
  pause();

  $("#modalIndex").textContent = langText(chapters[index][2]);
  $("#modalName").textContent = langText(chapters[index][3]).replace("\n", " ");
  $("#explain").textContent = langText(chapters[index][6]);
  let rel = (index === 1 || index === 6) && document.getElementById("photos");
  $("#related").textContent = langText(
    rel
      ? "Voir les photos ↗|View photos ↗"
      : "Voir l’infrastructure ↗|View infrastructure ↗",
  );
  $("#related").href = rel ? "#photos" : "#infra";
  $("#more").showModal();
};
$("#related").onclick = () => {
  if (document.fullscreenElement) document.exitFullscreen();
  $("#more").close();
};
$("#shut").onclick = () => $("#more").close();
$("#more").onclick = (e) => {
  if (e.target === $("#more")) $("#more").close();
};

document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
new IntersectionObserver(
  (es) => {
    if (es[0].intersectionRatio < 0.2 && playing) pause();
  },
  { threshold: 0.2 },
).observe(tour);
tour.addEventListener("keydown", (e) => {
  if (
    $("#more").open ||
    e.target === seek ||
    e.defaultPrevented ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    e.shiftKey
  )
    return;
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    e.preventDefault();
    go(index + (e.key === "ArrowRight" ? 1 : -1));
  }
});
new ResizeObserver(size).observe(viewport);
screen3.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  pause();
  fallback();
  draw();
});
size();
function openView() {
  const hashes = {
    "#nvme": 4,
    "#air": 5,
    "#boot": 8,
    "#hyperv": 10,
    "#baies": 2,
    "#stockage": 2,
    "#eclate": 9,
    "#prod": 11,
    "#cpu": 6,
    "#raid": 3,
    "#facade": 1,
    "#memoire": 7,
  };
  if (location.hash in hashes) {
    pause();
    go(hashes[location.hash]);
    if (location.hash === "#baies" && rig) {
      rig.control.top = true;
      draw();
    }
    tour.scrollIntoView({ block: "start", behavior: "instant" });
  }
}
addEventListener("hashchange", openView);
openView();
