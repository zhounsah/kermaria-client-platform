import { useState } from "react";
import { tr } from "../lib/model";

export function Broadcasts({
  refs,
  en,
}: {
  refs: [string, string][];
  en: boolean;
}) {
  const t = tr(en);
  const episodes = refs.flatMap(([label, link]) => {
    const id = link.match(
      /^https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})$/,
    )?.[1];
    return id ? [{ id, label: t(label), link }] : [];
  });
  const [selected, select] = useState("");
  const current = episodes.find((e) => e.id === selected);
  if (!episodes.length) return null;
  return (
    <section className="broadcasts" aria-labelledby="shows">
      <h2 id="shows">{t("Les émissions de la radio|Radio shows")}</h2>
      <p>
        {t(
          "Choisis une émission pour charger le lecteur YouTube. Tu peux aussi suivre les liens directs plus bas.|Select a show to load the YouTube player, or use the direct links below.",
        )}
      </p>
      {episodes.map(({ id, label }) => (
        <button
          type="button"
          key={id}
          aria-pressed={selected === id}
          onClick={() => select(id === selected ? "" : id)}
        >
          <span aria-hidden="true">{selected === id ? "×" : "▶"}</span>
          {label}
        </button>
      ))}
      {current && (
        <div className="episode">
          <iframe
            key={current.id}
            title={current.label}
            src={"https://www.youtube-nocookie.com/embed/" + current.id}
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
          <a href={current.link} rel="noreferrer">
            {t("Ouvrir sur YouTube|Watch on YouTube")} ↗
          </a>
          <button
            type="button"
            onClick={() => {
              document
                .querySelector<HTMLButtonElement>(
                  ".broadcasts button[aria-pressed=true]",
                )
                ?.focus();
              select("");
            }}
          >
            {t("Fermer le lecteur|Close player")}
          </button>
        </div>
      )}
    </section>
  );
}
