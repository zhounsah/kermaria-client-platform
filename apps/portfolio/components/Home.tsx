import { Introduction } from "./Introduction";
import { useState, useEffect } from "react";
import { Frame } from "./Frame";
import { Tour } from "./Tour";
import { Gallery } from "./Gallery";
import { Projects } from "./Projects";
import { home, tr, base, type Profile } from "../lib/model";
function Story({ p, en }: { p: Profile; en: boolean }) {
  const t = tr(en),
    [six, set] = useState(true);
  return (
    <section id="story">
      <div className="tag">
        {t("Projet personnel · HOME.BZH|Personal project · HOME.BZH")}
      </div>
      <h2>
        {t(
          "Du premier PC à trois hôtes Hyper-V|From my first PC to three Hyper-V hosts",
        )}
      </h2>
      <div className="storygrid">
        <div>
          <h3>{t("Le passage de la G5 à la G6|From G5 to G6")}</h3>
          {p.story.map((x) => (
            <p key={x}>{t(x)}</p>
          ))}
          <a className="discover" href="#tour">
            {t("Visiter le PowerEdge en 3D ↓|Explore the PowerEdge in 3D ↓")}
          </a>
        </div>
        <div className="blue">
          <div role="group" aria-label={t("Génération|Generation")}>
            <button id="g5" aria-pressed={!six} onClick={() => set(false)}>
              G5 · 2025
            </button>
            <button id="g6" aria-pressed={six} onClick={() => set(true)}>
              G6 · 2026
            </button>
          </div>
          <svg viewBox="0 0 540 286" aria-hidden="true">
            <defs>
              <pattern
                id="dots"
                width="15"
                height="15"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="2" cy="2" r=".9" fill="#ffffff49" />
              </pattern>
            </defs>
            <rect width="540" height="286" fill="url(#dots)" />
            <g fill="#101a30" stroke="#f6f9ff" strokeWidth="2.5">
              <rect x="106" y="33" width="54" height="106" rx="5" />
              <path d="M114 47h38m-38 7h38m-38 7h38" />
              <circle cx="146" cy="124" r="4" fill="#ff611c" />
              <rect x="323" y="44" width="135" height="84" rx="5" />
              <path d="M323 128h135l16 11H307Z" />
              <path
                d="M350 75l10 10-10 10m18 0h19"
                fill="none"
                stroke="#ff7738"
                strokeWidth="4"
              />
            </g>
            <g
              fill="#fff"
              fontFamily="Consolas,monospace"
              fontSize="16"
              textAnchor="middle"
            >
              <text x="133" y="164">
                OptiPlex 5070
              </text>
              <text x="390" y="164">
                ASUS
              </text>
            </g>
            <g className="six">
              <path
                d="M133 175v12h257v-12m-128 12v18"
                stroke="#ff9151"
                strokeWidth="3"
                fill="none"
              />
              <rect
                x="100"
                y="204"
                width="335"
                height="49"
                rx="5"
                fill="#131b31"
                stroke="#fff"
                strokeWidth="3"
              />
              <rect
                x="114"
                y="213"
                width="22"
                height="12"
                rx="2"
                fill="#7084ae"
              />
              <circle cx="118" cy="219" r="1.8" fill="#ff9044" />
              <rect
                x="140"
                y="213"
                width="22"
                height="12"
                rx="2"
                fill="#7084ae"
              />
              <circle cx="144" cy="219" r="1.8" fill="#ff9044" />
              <rect
                x="166"
                y="213"
                width="22"
                height="12"
                rx="2"
                fill="#7084ae"
              />
              <circle cx="170" cy="219" r="1.8" fill="#ff9044" />
              <rect
                x="192"
                y="213"
                width="22"
                height="12"
                rx="2"
                fill="#7084ae"
              />
              <circle cx="196" cy="219" r="1.8" fill="#ff9044" />
              <rect
                x="218"
                y="213"
                width="22"
                height="12"
                rx="2"
                fill="#7084ae"
              />
              <circle cx="222" cy="219" r="1.8" fill="#ff9044" />
              <rect
                x="244"
                y="213"
                width="22"
                height="12"
                rx="2"
                fill="#7084ae"
              />
              <circle cx="248" cy="219" r="1.8" fill="#ff9044" />
              <rect
                x="270"
                y="213"
                width="22"
                height="12"
                rx="2"
                fill="#7084ae"
              />
              <circle cx="274" cy="219" r="1.8" fill="#ff9044" />
              <rect
                x="296"
                y="213"
                width="22"
                height="12"
                rx="2"
                fill="#7084ae"
              />
              <circle cx="300" cy="219" r="1.8" fill="#ff9044" />
              <rect
                x="322"
                y="213"
                width="22"
                height="12"
                rx="2"
                fill="#7084ae"
              />
              <circle cx="326" cy="219" r="1.8" fill="#ff9044" />
              <rect
                x="348"
                y="213"
                width="22"
                height="12"
                rx="2"
                fill="#7084ae"
              />
              <circle cx="352" cy="219" r="1.8" fill="#ff9044" />
              <rect
                x="374"
                y="213"
                width="22"
                height="12"
                rx="2"
                fill="#7084ae"
              />
              <circle cx="378" cy="219" r="1.8" fill="#ff9044" />
              <rect
                x="400"
                y="213"
                width="22"
                height="12"
                rx="2"
                fill="#7084ae"
              />
              <circle cx="404" cy="219" r="1.8" fill="#ff9044" />
              <rect
                x="114"
                y="231"
                width="22"
                height="12"
                rx="2"
                fill="#7084ae"
              />
              <circle cx="118" cy="237" r="1.8" fill="#ff9044" />
              <rect
                x="140"
                y="231"
                width="22"
                height="12"
                rx="2"
                fill="#7084ae"
              />
              <circle cx="144" cy="237" r="1.8" fill="#ff9044" />
              <rect
                x="166"
                y="231"
                width="22"
                height="12"
                rx="2"
                fill="#7084ae"
              />
              <circle cx="170" cy="237" r="1.8" fill="#ff9044" />
              <rect
                x="192"
                y="231"
                width="22"
                height="12"
                rx="2"
                fill="#7084ae"
              />
              <circle cx="196" cy="237" r="1.8" fill="#ff9044" />
              <rect
                x="218"
                y="231"
                width="22"
                height="12"
                rx="2"
                fill="#7084ae"
              />
              <circle cx="222" cy="237" r="1.8" fill="#ff9044" />
              <rect
                x="244"
                y="231"
                width="22"
                height="12"
                rx="2"
                fill="#7084ae"
              />
              <circle cx="248" cy="237" r="1.8" fill="#ff9044" />
              <rect
                x="270"
                y="231"
                width="22"
                height="12"
                rx="2"
                fill="#7084ae"
              />
              <circle cx="274" cy="237" r="1.8" fill="#ff9044" />
              <rect
                x="296"
                y="231"
                width="22"
                height="12"
                rx="2"
                fill="#7084ae"
              />
              <circle cx="300" cy="237" r="1.8" fill="#ff9044" />
              <rect
                x="322"
                y="231"
                width="22"
                height="12"
                rx="2"
                fill="#7084ae"
              />
              <circle cx="326" cy="237" r="1.8" fill="#ff9044" />
              <rect
                x="348"
                y="231"
                width="22"
                height="12"
                rx="2"
                fill="#7084ae"
              />
              <circle cx="352" cy="237" r="1.8" fill="#ff9044" />
              <rect
                x="374"
                y="231"
                width="22"
                height="12"
                rx="2"
                fill="#7084ae"
              />
              <circle cx="378" cy="237" r="1.8" fill="#ff9044" />
              <rect
                x="400"
                y="231"
                width="22"
                height="12"
                rx="2"
                fill="#7084ae"
              />
              <circle cx="404" cy="237" r="1.8" fill="#ff9044" />
              <text
                x="266"
                y="277"
                fill="#fff"
                textAnchor="middle"
                fontFamily="Consolas,monospace"
                fontSize="16"
              >
                PowerEdge R740xd
              </text>
            </g>
          </svg>
          <div aria-live="polite">
            {t(
              six
                ? "3 hôtes · Ajout du PowerEdge|3 hosts · PowerEdge added"
                : "2 hôtes · OptiPlex et ASUS|2 hosts · OptiPlex and ASUS",
            )}
          </div>
        </div>
      </div>
      <ol className="chrono">
        {p.milestones.map(([time, text]) => (
          <li key={time}>
            <small>{t(time)}</small>
            <p>{t(text)}</p>
          </li>
        ))}
      </ol>
      <Gallery en={en} photos={p.photos} />
    </section>
  );
}
function Infra({ p, en }: { p: Profile; en: boolean }) {
  const t = tr(en),
    total = p.production.reduce((a, b) => a + b, 0);
  return (
    <section id="infra">
      <div className="tag">
        {t("Infrastructure personnelle|Personal infrastructure")} · {t(p.date)}
      </div>
      <h2>{t("Mon environnement Hyper-V|My Hyper-V environment")}</h2>
      <div className="metrics">
        {p.metrics.map(([val, label]) => (
          <div key={label}>
            <b>{val}</b>
            <span>{t(label)}</span>
          </div>
        ))}
      </div>
      <div className="panels">
        <div>
          <h3>
            {total} {t("VM de production|production VMs")}
          </h3>
          <div className="units" aria-hidden="true">
            {p.production.flatMap((n, i) =>
              Array.from({ length: n }, (_, j) => (
                <i
                  key={i + "-" + j}
                  style={{
                    background: ["var(--accent)", "#fc661d", "#118478"][i],
                  }}
                />
              )),
            )}
          </div>
          <div className="prodkey">
            {p.production.map((n, i) => (
              <b key={i}>
                {n} · {["PowerEdge", "OptiPlex", "ASUS"][i]}
              </b>
            ))}
          </div>
          <p>{t(p.ops[0])}</p>
          <a href="#prod">{t("Répartition en 3D ↑|View in 3D ↑")}</a>
        </div>
        <div>
          <h3>{t("Du réseau aux services|From network to services")}</h3>
          {p.ops.slice(1).map((l) => (
            <p key={l}>{t(l)}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
function Slides({ en }: { en: boolean }) {
  const [active, set] = useState(false),
    t = tr(en);
  useEffect(() => {
    if (!active) return;
    const sections = [...document.querySelectorAll("main>section,footer")];
    let i = 0;
    const jump = () => sections[i]?.scrollIntoView({ block: "start" });
    const sync = () => {
      if (!document.fullscreenElement) set(false);
    };
    document.addEventListener("fullscreenchange", sync);
    const onkey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        set(false);
        if (document.fullscreenElement) void document.exitFullscreen();
        return;
      }
      if ((e.target as HTMLElement)?.closest("dialog,input,#tour button"))
        return;
      const delta = ["ArrowRight", "PageDown"].includes(e.key)
        ? 1
        : ["ArrowLeft", "PageUp"].includes(e.key)
          ? -1
          : 0;
      if (delta) {
        e.preventDefault();
        i = Math.max(0, Math.min(sections.length - 1, i + delta));
        jump();
      }
    };
    jump();
    window.addEventListener("keydown", onkey);
    return () => {
      window.removeEventListener("keydown", onkey);
      document.removeEventListener("fullscreenchange", sync);
    };
  }, [active]);
  return (
    <button
      className={active ? "presenting" : "pill"}
      aria-pressed={active}
      onClick={() => {
        if (active && document.fullscreenElement)
          void document.exitFullscreen();
        if (!active && document.fullscreenEnabled)
          void document.documentElement.requestFullscreen().catch(() => {});
        set(!active);
      }}
    >
      {t(
        active
          ? "← → · Quitter la présentation|← → · End presentation"
          : "Mode présentation|Presentation mode",
      )}
    </button>
  );
}
export function Home({ p, en }: { p: Profile; en: boolean }) {
  const t = tr(en);
  return (
    <Frame
      p={p}
      en={en}
      url={home(en)}
      alt={home(!en)}
      title={p.name + " · " + t("Systèmes et réseaux|Systems and networks")}
      desc={t(p.introduction.role) + ". " + t(p.introduction.text)}
    >
      <Introduction p={p} en={en} />
      <section id="path">
        <h2>{t("Mon parcours|My journey")}</h2>
        <div className="bio">
          {p.bio.map((s) => (
            <p key={s}>{t(s)}</p>
          ))}
        </div>
        <div className="actions">
          <a href={base + (en ? "/resume.html" : "/cv.html")}>
            {t("Consulter mon CV|View my résumé")}
          </a>
          <Slides en={en} />
        </div>
        {p.career.map(([d, title, text]) => (
          <div className="row" key={title}>
            <small>{t(d)}</small>
            <h3>{t(title)}</h3>
            <p>{t(text)}</p>
          </div>
        ))}
      </section>
      <Projects list={p.projects} en={en} />
      <Story p={p} en={en} />
      <Tour en={en} production={p.production} chapters={p.chapters} />
      <Infra p={p} en={en} />
      <section id="zit">
        <h2>Zachary IT</h2>
        <div className="bio">
          {p.business.map((x) => (
            <p key={x}>{t(x)}</p>
          ))}
        </div>
        <p>{p.contact.address}</p>
        <a href={p.contact.web}>
          {t("Découvrir Zachary IT ↗|Explore Zachary IT ↗")}
        </a>
      </section>
      <section id="watch">
        <div className="tag">
          {t("Veille et cybersécurité|Technology and security")}
        </div>
        <h2>{t("Journal de laboratoire|Lab notes")}</h2>
        {p.watch.map(([key, title, desc]) => (
          <div className="row" key={key}>
            <small>
              {key} / {t(p.date)}
            </small>
            <h3>{t(title)}</h3>
            <p>{t(desc)}</p>
          </div>
        ))}
      </section>
    </Frame>
  );
}
