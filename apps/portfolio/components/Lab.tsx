import { SymbolArt } from "./Cover";
import { useEffect, useRef, useState } from "react";
import { base, tr } from "../lib/model";
import { HostDiagram } from "./HostDiagram";
type View = {
  go: (i: number) => void;
  rotate: (d: number) => void;
  destroy: () => void;
};
const scenes = ["G5", "G6.0", "G6.1", "Réseau|Network", "Copies|Backups"];
export function Lab({
  counts,
  en,
  captions,
}: {
  counts: number[];
  en: boolean;
  captions?: string[];
}) {
  const t = tr(en);
  const [index, show] = useState(2),
    [available, ready] = useState(false),
    [error, fail] = useState(false);
  const surface = useRef<HTMLCanvasElement>(null),
    view = useRef<View | null>(null);
  const descriptions = captions ?? [
    "Un hôte et un NAS.|One host and a NAS.",
    "Le portable devient le deuxième hôte.|The laptop becomes the second host.",
    "Le serveur rejoint les deux hôtes. Un bloc représente une VM de production.|The server joins both hosts. Each tile represents a production VM.",
    "Réseau et accès de secours.|Network and backup connection.",
    "Sauvegardes locales et copies externes.|Local backups and off-site copies.",
  ];
  useEffect(() => {
    let stopped = false;
    const el = surface.current!;
    const lost = () => {
      fail(true);
      ready(false);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        if (
          !el.getContext("webgl2", {
            alpha: true,
            antialias: true,
            powerPreference: "low-power",
          })
        ) {
          lost();
          return;
        }
        const file = base + "/bundle/lab.js";
        import(/* webpackIgnore: true */ file)
          .then((module) => {
            if (stopped) return;
            view.current = module.createLab(el, counts);
            ready(true);
          })
          .catch(() => {
            if (!stopped) lost();
          });
      },
      { rootMargin: "220px" },
    );
    observer.observe(el.parentElement!);
    el.addEventListener("webglcontextlost", lost);
    return () => {
      stopped = true;
      observer.disconnect();
      el.removeEventListener("webglcontextlost", lost);
      view.current?.destroy();
      view.current = null;
    };
  }, [counts]);
  useEffect(() => {
    if (available) view.current?.go(index);
  }, [index, available]);
  return (
    <div className="lab-view">
      <div
        role="group"
        aria-label={t("Vues du laboratoire|Lab views")}
        className="lab-modes"
      >
        {scenes.map((label, i) => (
          <button
            type="button"
            key={label}
            id={["g5", "g60", "g61", "lab-net", "lab-copy"][i]}
            aria-pressed={i === index}
            onClick={() => show(i)}
          >
            {t(label)}
          </button>
        ))}
      </div>
      <div className="lab-stage">
        <canvas
          ref={surface}
          aria-hidden="true"
          className={available ? "ready" : ""}
        />
        {!available &&
          (index < 3 ? (
            <HostDiagram stage={index} />
          ) : (
            <div className="lab-poster">
              <svg
                viewBox="0 0 400 244"
                fill="none"
                stroke="#e0eaff"
                strokeWidth="2"
                aria-hidden="true"
              >
                <SymbolArt
                  visual={index === 3 ? "network" : "storage"}
                  variant={1}
                />
              </svg>
            </div>
          ))}
      </div>
      <div className="lab-caption" aria-live="polite">
        {index === 2 && (
          <div className="lab-keys">
            <span>OptiPlex · {counts[1]}</span>
            <span>R740xd · {counts[0]}</span>
            <span>ASUS · {counts[2]}</span>
          </div>
        )}
        <p>{t(descriptions[index])}</p>
      </div>
      <div className="lab-controls">
        <small>
          {t(
            error
              ? "Aperçu statique|Static preview"
              : "Schéma illustratif|Illustration",
          )}
        </small>
        {available && (
          <div role="group" aria-label={t("Rotation|Rotate")}>
            <button
              type="button"
              onClick={() => view.current?.rotate(-0.27)}
              aria-label={t("Tourner à gauche|Rotate left")}
            >
              ↶
            </button>
            <button
              type="button"
              onClick={() => view.current?.rotate(0)}
              aria-label={t("Vue initiale|Default view")}
            >
              ◎
            </button>
            <button
              type="button"
              onClick={() => view.current?.rotate(0.27)}
              aria-label={t("Tourner à droite|Rotate right")}
            >
              ↷
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
