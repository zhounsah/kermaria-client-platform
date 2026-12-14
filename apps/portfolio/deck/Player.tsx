import { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { SymbolArt } from "../components/Cover";
import { Model } from "./Model";

type Slide = {
  id: string;
  group: string;
  title: string;
  body: string;
  notes: string[];
  visual: string;
};
export type Data = {
  en: boolean;
  slides: Slide[];
  image: string;
  poster: string;
  home: string;
  chapters: [number, string, string, string][];
  counts: number[];
};
const data: Data = JSON.parse(document.getElementById("data")!.textContent!);
const { en, slides } = data;
const byId = new Map(slides.map((s) => [s.id, s]));
const l = (fr: string, english: string) => (en ? english : fr);
const presets = [
  {
    name: l("Soutenance", "School presentation"),
    duration: 10,
    ids: [
      "intro",
      "story",
      "training",
      "work",
      "E5",
      "E6",
      "E7",
      "tour",
      "watch",
      "future",
      "contact",
    ],
  },
  {
    name: l("Entretien", "Job interview"),
    duration: 5,
    ids: [
      "intro",
      "work",
      "case-lincoln",
      "case-debian-ad",
      "lab",
      "business",
      "future",
      "contact",
    ],
  },
  {
    name: l("Visite technique", "Technical walkthrough"),
    duration: 8,
    ids: [
      "intro",
      "lab",
      "tour",
      "case-observabilite",
      "case-sauvegardes",
      "case-reseau",
      "contact",
    ],
  },
];
const valid = (ids: string[]) => ids.filter((id) => byId.has(id));
const clock = (s: number) =>
  [Math.floor(s / 60), s % 60].map((v) => String(v).padStart(2, "0")).join(":");
const key = "zhh.presentation.v1." + (en ? "en" : "fr");
function defaults() {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
    if (
      Array.isArray(saved.ids) &&
      valid(saved.ids).length &&
      Number.isInteger(saved.duration) &&
      saved.duration >= 1 &&
      saved.duration <= 120
    )
      return {
        ids: Array.from(new Set(valid(saved.ids))),
        duration: saved.duration,
      };
  } catch {
    /* Offline mode can disable storage. */
  }
  return { ids: valid(presets[0].ids), duration: 10 };
}
function Timer({ minutes }: { minutes: number }) {
  const [seconds, update] = useState(0),
    [running, run] = useState(true);
  const total = useRef(0);
  useEffect(() => {
    if (!running) return;
    const start = performance.now();
    const id = setInterval(
      () =>
        update(Math.floor((total.current + performance.now() - start) / 1000)),
      250,
    );
    return () => {
      clearInterval(id);
      total.current += performance.now() - start;
    };
  }, [running]);
  return (
    <button
      id="timer"
      className={seconds >= minutes * 60 ? "late" : ""}
      aria-pressed={running}
      onClick={() => run(!running)}
    >
      <span className="visually-hidden">
        {l("Chronomètre, activer ou mettre en pause", "Timer, toggle pause")}
      </span>
      <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12">
        <path
          d={running ? "M2 1h3v10H2z M7 1h3v10H7z" : "M2 1l9 5-9 5z"}
          fill="currentColor"
        />
      </svg>{" "}
      {clock(seconds)} / {clock(minutes * 60)}
    </button>
  );
}
function Page({ slide }: { slide: Slide }) {
  if (slide.visual === "model") return <Model data={data} />;
  return (
    <div className={"page " + slide.visual}>
      <div className="copy">
        <small>{slide.group}</small>
        <h1 id="slide-title">{slide.title}</h1>
        <p>{slide.body}</p>
        <div className="notes">
          {slide.notes.map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
      </div>
      {slide.visual === "qr" ? (
        <img src={data.image} width="384" height="384" alt={slide.notes[0]} />
      ) : (
        slide.visual !== "signature" && (
          <svg
            viewBox="0 0 400 244"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            <SymbolArt visual={slide.visual} variant={3} />
          </svg>
        )
      )}
    </div>
  );
}
function App() {
  const [cfg, save] = useState(defaults);
  const { ids, duration } = cfg;
  const [index, go] = useState<number | null>(null);
  const [extra, pick] = useState("");
  const [query, search] = useState("");
  const [localOK, storage] = useState(true);
  const playing = index !== null;
  useEffect(() => {
    if (playing) window.scrollTo(0, 0);
  }, [playing, index]);
  const move = (pos: number, delta: number) => {
    const updated = [...ids];
    updated.splice(pos + delta, 0, updated.splice(pos, 1)[0]);
    save({ ...cfg, ids: updated });
  };
  function finish() {
    go(null);
    if (document.fullscreenElement) void document.exitFullscreen();
  }
  function launch() {
    if (!ids.length) return;
    try {
      localStorage.setItem(key, JSON.stringify(cfg));
    } catch {
      storage(false);
    }
    go(0);
    if (document.fullscreenEnabled)
      void document.documentElement.requestFullscreen().catch(() => {});
  }
  useEffect(() => {
    if (!playing) return;
    const press = (e: KeyboardEvent) => {
      if (e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.key === "Escape") {
        finish();
        return;
      }
      if ((e.target as HTMLElement)?.matches("input,select,textarea")) return;
      if (
        [
          "ArrowRight",
          "PageDown",
          "ArrowLeft",
          "PageUp",
          "Home",
          "End",
        ].includes(e.key)
      ) {
        e.preventDefault();
        go((i) =>
          e.key === "Home"
            ? 0
            : e.key === "End"
              ? ids.length - 1
              : Math.max(
                  0,
                  Math.min(
                    ids.length - 1,
                    (i ?? 0) +
                      (["ArrowRight", "PageDown"].includes(e.key) ? 1 : -1),
                  ),
                ),
        );
      }
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [playing, ids.length]);
  const candidates = slides.filter(
    (s) =>
      !ids.includes(s.id) &&
      (s.group + s.title).toLowerCase().includes(query.toLowerCase()),
  );
  const choice = candidates.some((s) => s.id === extra)
    ? extra
    : candidates[0]?.id;
  return playing ? (
    <main className="show">
      <header>
        <strong>ZHH</strong>
        <Timer minutes={duration} />
        <button id="finish" onClick={finish}>
          {l("Quitter", "Exit")}
        </button>
      </header>
      <article aria-live="polite" key={ids[index]}>
        <Page slide={byId.get(ids[index])!} />
      </article>
      <footer>
        <button
          id="prev"
          disabled={!index}
          onClick={() => go(index - 1)}
          aria-label={l("Précédent", "Previous")}
        >
          ←
        </button>
        <progress value={index + 1} max={ids.length} />
        <span>
          {index + 1} / {ids.length}
        </span>
        <button
          id="next"
          disabled={index >= ids.length - 1}
          onClick={() => go(index + 1)}
          aria-label={l("Suivant", "Next")}
        >
          →
        </button>
      </footer>
    </main>
  ) : (
    <main className="setup">
      <header>
        <strong>ZHH</strong>
        {location.protocol !== "file:" && (
          <a id="return" href={data.home + "#path"}>
            ← {l("Retour au portfolio", "Back to portfolio")}
          </a>
        )}
      </header>
      <div className="editor">
        <section>
          <small>{slides[0].title}</small>
          <h1>{l("Ma présentation", "My presentation")}</h1>
          <p>
            {l(
              "Choisis un fil conducteur, ajuste la durée et prépare ta sélection. Les flèches et les touches de changement de page permettent de naviguer.",
              "Choose a theme, set your time and make your selection. Use the arrow keys or Page Up and Page Down to navigate.",
            )}
          </p>
          <div className="presets">
            {presets.map((pr) => (
              <button
                key={pr.name}
                aria-pressed={ids.join() === valid(pr.ids).join()}
                onClick={() =>
                  save({ duration: pr.duration, ids: valid(pr.ids) })
                }
              >
                {pr.name} · {pr.duration} min
              </button>
            ))}
          </div>
          <label>
            {l("Durée cible en minutes", "Target duration in minutes")}
            <input
              type="number"
              min={1}
              max={120}
              value={duration || ""}
              onChange={(e) =>
                save({
                  ...cfg,
                  duration: Math.min(
                    120,
                    Math.max(0, Math.trunc(+e.target.value)),
                  ),
                })
              }
            />
          </label>
          <button
            id="launch"
            onClick={launch}
            disabled={!ids.length || !duration}
          >
            ▶ {l("Démarrer", "Start")} · {ids.length} {l("vues", "slides")}
          </button>
          <p className="hint">
            {localOK
              ? l(
                  "La sélection est enregistrée sur cet appareil au démarrage si le navigateur le permet.",
                  "When you start, your selection is saved on this device if the browser allows it.",
                )
              : l(
                  "Stockage local indisponible. La sélection reste valable dans cet onglet.",
                  "Local storage is unavailable. You can still use this tab.",
                )}
          </p>
        </section>
        <section className="playlist">
          <h2>{l("Ordre de passage", "Running order")}</h2>
          <ol>
            {ids.map((id, i) => {
              const title = byId.get(id)!.title;
              return (
                <li key={id}>
                  <b>{String(i + 1).padStart(2, "0")}</b>
                  <span>{title}</span>
                  <button
                    className="up"
                    aria-label={l("Monter ", "Move up ") + title}
                    disabled={i === 0}
                    onClick={() => move(i, -1)}
                  >
                    ↑
                  </button>
                  <button
                    className="down"
                    aria-label={l("Descendre ", "Move down ") + title}
                    disabled={i === ids.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    ↓
                  </button>
                  <button
                    className="remove"
                    aria-label={l("Retirer ", "Remove ") + title}
                    onClick={() =>
                      save({ ...cfg, ids: ids.filter((x) => x !== id) })
                    }
                  >
                    ×
                  </button>
                </li>
              );
            })}
          </ol>
          <label>
            {l("Ajouter un sujet", "Add a topic")}
            <input
              name="filter"
              type="search"
              autoComplete="off"
              placeholder={l("Filtrer les sujets…", "Filter topics…")}
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <div className="add">
            <select
              aria-label={l("Sujets disponibles", "Available topics")}
              value={choice || ""}
              onChange={(e) => pick(e.target.value)}
            >
              {!choice && (
                <option value="">
                  {l("Aucun autre sujet", "No more topics")}
                </option>
              )}
              {candidates.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
            <button
              disabled={!choice}
              id="add"
              onClick={() => {
                save({ ...cfg, ids: [...ids, choice] });
                search("");
              }}
            >
              + {l("Ajouter", "Add")}
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
