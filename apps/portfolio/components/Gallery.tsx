import { useRef, useState } from "react";
import { base, tr } from "../lib/model";
export function Gallery({ photos, en }: { photos: string[][]; en: boolean }) {
  const [active, set] = useState(0),
    dialog = useRef<HTMLDialogElement>(null),
    t = tr(en);
  if (!photos.length) return null;
  const step = (d: number) => set((active + d + photos.length) % photos.length);
  return (
    <div id="photos">
      <div className="tag">{t("Carnet photo|Photo journal")}</div>
      <h2>{t("Dans mon laboratoire|Inside my home lab")}</h2>
      <div className="album">
        {photos.map(([date, title, caption], i) => (
          <button
            key={title}
            className="shot"
            aria-haspopup="dialog"
            onClick={() => {
              set(i);
              dialog.current?.showModal();
            }}
          >
            <img
              src={base + "/bundle/photo" + i + ".webp"}
              loading="lazy"
              alt=""
              width={i === 1 ? 810 : 1440}
              height={i === 1 ? 1440 : 810}
            />
            <span className="plus" aria-hidden="true">
              ↗
            </span>
            <span className="label">
              <small>{date}</small>
              <b>{title}</b>
              <span className="sr">{t(caption)}</span>
            </span>
          </button>
        ))}
      </div>
      <dialog
        id="viewer"
        ref={dialog}
        aria-labelledby="pictureTitle"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        <div className="visor">
          <button
            aria-label={t("Fermer|Close")}
            id="dismiss"
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
          <img
            width="1440"
            height="810"
            loading="lazy"
            alt={t(photos[active][2])}
            src={base + "/bundle/photo" + active + ".webp"}
          />
          <div className="foot">
            <button
              aria-label={t("Précédente|Previous")}
              onClick={() => step(-1)}
            >
              ←
            </button>
            <div aria-live="polite">
              <b id="pictureTitle">{photos[active][1]}</b>
              <div id="legend">
                {t(photos[active][2])} · {photos[active][0].split("/ ")[1]}
              </div>
            </div>
            <button aria-label={t("Suivante|Next")} onClick={() => step(1)}>
              →
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
