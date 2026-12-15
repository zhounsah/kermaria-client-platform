import { useEffect, useState } from "react";
import Script from "next/script";
import { base, tr, type Profile } from "../lib/model";
export function Tour({
  en,
  chapters,
  production,
}: {
  en: boolean;
  chapters: Profile["chapters"];
  production: number[];
}) {
  const [loadScene, enable] = useState(false);
  useEffect(() => {
    const section = document.getElementById("tour")!;
    const onHash = () => {
      if (
        /^#(baies|stockage|eclate|prod|cpu|raid|facade|memoire|tour|nvme|air|boot|hyperv)$/.test(
          location.hash,
        )
      )
        enable(true);
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          enable(true);
          io.disconnect();
        }
      },
      { rootMargin: "500px" },
    );
    io.observe(section);
    return () => {
      io.disconnect();
      window.removeEventListener("hashchange", onHash);
    };
  }, []);
  const t = tr(en),
    title = t(String(chapters[0][3])).split("\n");
  return (
    <>
      <section className="theatre" id="tour" aria-label="PowerEdge R740xd">
        <div id="space">
          <canvas id="model" aria-hidden="true"></canvas>
          <canvas id="mark" aria-hidden="true"></canvas>
          <img
            id="still"
            loading="lazy"
            alt=""
            hidden
            width="1280"
            height="800"
            src={base + "/render/poster0.webp"}
          />
          <button id="overhead" hidden aria-pressed="false">
            {t("Vue du dessus|Top view")}
          </button>
          <div className="gear">
            <button
              id="prevAngle"
              aria-label={t("Tourner à gauche|Rotate left")}
            >
              ↶
            </button>
            <button
              id="nextAngle"
              aria-label={t("Tourner à droite|Rotate right")}
            >
              ↷
            </button>
            <button id="zoomOut" aria-label={t("Dézoomer|Zoom out")}>
              −
            </button>
            <button id="zoomIn" aria-label={t("Zoomer|Zoom in")}>
              +
            </button>
            <button id="recenter" aria-label={t("Recentrer|Reset view")}>
              ◎
            </button>
          </div>
          <div className="legend">
            <span></span>
            <b id="readout"></b>
          </div>
        </div>
        <div id="copy">
          <div id="kicker"></div>
          <h2 id="headline" aria-live="polite">
            {title[0]} <span>{title[1]}</span>
          </h2>
          <p id="subtitle">{t(String(chapters[0][4]))}</p>
          <div className="choices">
            <button id="action">{t("Chargement…|Loading…")}</button>
            <button id="learn" aria-haspopup="dialog">
              {t("En détail|Learn more")}
            </button>
          </div>
        </div>
        <div className="deck">
          <div className="bar">
            <button
              id="before"
              aria-label={t("Étape précédente|Previous chapter")}
            >
              ‹
            </button>
            <button id="play" aria-label={t("Lecture|Play")}></button>
            <button id="after" aria-label={t("Étape suivante|Next chapter")}>
              ›
            </button>
            <span
              id="clock"
              role="timer"
              aria-live="off"
              aria-label={t("Temps écoulé|Elapsed time")}
            >
              00:00
            </span>
            <input
              type="range"
              min="0"
              max="117"
              step="0.05"
              id="seek"
              defaultValue="0"
              aria-label={t("Position dans la visite|Tour position")}
            />
            <span className="len">01:57</span>
            <button id="sound" aria-label={t("Son|Sound")}></button>
            <button id="full" aria-label={t("Plein écran|Full screen")}>
              ⛶
            </button>
          </div>
          <div
            id="chapters"
            role="group"
            aria-label={t("Chapitres|Chapters")}
          ></div>
        </div>
        <dialog id="more" aria-labelledby="modalName">
          <button id="shut" aria-label={t("Fermer|Close")}>
            ×
          </button>
          <small id="modalIndex"></small>
          <h2 id="modalName"></h2>
          <p id="explain"></p>
          <a id="related"></a>
        </dialog>
      </section>
      <audio id="music" preload="none" src={base + "/render/score.mp3"} />
      <script
        type="application/json"
        id="tour-data"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({ en, chapters, production, base }).replaceAll(
            "<",
            "\\u003c",
          ),
        }}
      />
      {loadScene && (
        <Script
          type="module"
          src={base + "/bundle/tour.js"}
          strategy="afterInteractive"
        />
      )}
    </>
  );
}
