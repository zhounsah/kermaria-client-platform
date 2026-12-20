import { base, tr } from "../lib/model";
const visits = [
  [
    "boutique",
    "Dans les coulisses d’une boutique|Behind the shop counter",
    "00:54",
  ],
  ["studio", "À l’intérieur du studio|Inside the studio", "00:42"],
  ["pc", "Le PC de production|The production PC", "00:55"],
  ["histoire", "Du Lenovo au PowerEdge|From Lenovo to PowerEdge", "00:42"],
  ["reseau", "Les coulisses de HOME.BZH|Inside HOME.BZH", "00:54"],
  ["ia", "Une question à Kermaria AI|Ask Kermaria AI", "00:36"],
];
export function Immersions({
  en,
  project,
  store,
}: {
  en: boolean;
  project?: string;
  store?: boolean;
}) {
  const t = tr(en);
  const url = base + "/bundle/immersion-" + (en ? "en" : "fr") + ".html#";
  if (project) {
    const scenes: Record<string, string[]> = {
      "studio-rsv": ["studio", "pc"],
      radio: ["studio"],
      migration: ["histoire", "reseau"],
      "kermaria-ai": ["ia"],
      sauvegardes: ["reseau"],
      reseau: ["reseau"],
      observabilite: ["reseau"],
    };
    const ids = store ? ["boutique"] : scenes[project];
    return ids ? (
      <div className="visit-links">
        {visits
          .filter(([id]) => ids.includes(id))
          .map(([id, title]) => (
            <a href={url + id} key={id}>
              <span aria-hidden="true">▶</span>
              {t(title)} · 3D
            </a>
          ))}
      </div>
    ) : null;
  }
  return (
    <div id="immersions" className="experiences">
      <small className="tag">
        {t("Visites interactives|Interactive tours")}
      </small>
      <h3>{t("Mes projets en 3D|My projects in 3D")}</h3>
      <div className="visit-grid">
        {visits.map(([id, title, duration]) => (
          <a key={id} href={url + id} className={"visit-card visit-" + id}>
            <img
              loading="lazy"
              decoding="async"
              src={
                base +
                "/bundle/frame-" +
                id +
                (en && id === "boutique" ? "-en-" : "-") +
                (id === "histoire" ? 6 : id === "pc" ? 9 : 0) +
                ".webp"
              }
              alt=""
              width="820"
              height="526"
            />
            <div>
              <span className="tour-badge">
                <span aria-hidden="true">▶</span> {duration}
              </span>
              <b>{t(title)}</b>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
