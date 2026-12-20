import { Immersions } from "./Immersions";
import { useState, useEffect } from "react";
import {
  tr,
  link,
  practice,
  base,
  keyFor,
  fold,
  type Profile,
  type Project,
} from "../lib/model";
import { loadIndex } from "../lib/search-index";
import { Cover } from "./Cover";

type Props = { list: Project[]; en: boolean; groups: Profile["skillGroups"] };
type Filters = {
  category: string;
  query: string;
  selected: string;
  unit: string;
};
const initial: Filters = { category: "", query: "", selected: "", unit: "" };

export function Projects({ list, en, groups }: Props) {
  const t = tr(en);
  const allSkills = [...new Set(list.flatMap((p) => p.skills))];
  const categories = [
    ...new Set(list.flatMap((p) => [p.category, ...(p.topics || [])])),
  ];
  const units = [
    ...new Set(list.flatMap((p) => p.context?.units || [])),
  ].sort();
  const [filters, set] = useState(initial);
  const [more, expand] = useState(false);
  const { category, query, selected, unit } = filters;
  useEffect(() => {
    function sync() {
      const q = new URLSearchParams(location.search);
      function known(k: string, options: string[]) {
        return options.find((s) => keyFor(s) === q.get(k)) || "";
      }
      set({
        category: known(
          "category",
          list.flatMap((p) => [p.category, ...(p.topics || [])]),
        ),
        selected: known(
          "skill",
          list.flatMap((p) => p.skills),
        ),
        query: (q.get("q") || "").slice(0, 64),
        unit: known(
          "unit",
          list.flatMap((p) => p.context?.units || []),
        ),
      });
      expand(q.get("all") === "1");
      const hash = location.hash;
      if (q.size && ["#projects", "#skills"].includes(hash))
        requestAnimationFrame(() =>
          document.querySelector(hash)?.scrollIntoView({ behavior: "instant" }),
        );
    }
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [list]);
  function apply(change: Partial<Filters>, hash: string, showAll = more) {
    const next = { ...filters, ...change };
    if (change.query === "") setPartial(false);
    set(next);
    expand(showAll);
    const params = new URLSearchParams(location.search);
    for (const key of ["category", "q", "skill", "unit", "all"])
      params.delete(key);
    for (const [k, v] of [
      ["category", next.category],
      ["q", next.query],
      ["skill", next.selected],
      ["unit", next.unit],
      ["all", showAll ? "1" : ""],
    ])
      if (v) params.set(k, k === "q" ? v : keyFor(v));
    history.replaceState(
      history.state,
      "",
      location.pathname + (params.size ? "?" + params : "") + hash,
    );
  }
  // Keep the catalogue bilingual, including deep links with a pre-filled query.
  const [detail, setDetail] = useState<Map<string, string> | null>(null);
  const [partial, setPartial] = useState(false);
  const searching = Boolean(query.trim());
  useEffect(() => {
    if (!searching || detail) return;
    let active = true;
    Promise.all([loadIndex("fr"), loadIndex("en")])
      .then((groups) => {
        if (!active) return;
        const map = new Map<string, string>();
        for (const entry of groups.flat()) {
          const id = entry.path.match(/^(?:fr|en)\/([a-z0-9-]+)\.html$/)?.[1];
          if (id) map.set(id, (map.get(id) || "") + " " + entry.terms);
        }
        setDetail(map);
      })
      .catch(() => {
        if (active) setPartial(true);
      });
    return () => {
      active = false;
    };
  }, [searching, detail]);
  const words = fold(query).split(/\s+/).filter(Boolean);
  const results = list.filter((p) => {
    if (category && category !== p.category && !p.topics?.includes(category))
      return false;
    const text = fold(
      [
        p.title,
        p.lead,
        p.category,
        p.role,
        ...(p.keywords || []),
        detail?.get(p.id),
        ...p.skills,
      ].join(" "),
    );
    return words.every((word) => text.includes(word));
  });
  if (words.length) {
    const score = (item: Project) =>
      words.reduce(
        (n, word) =>
          n +
          (fold(item.title).includes(word)
            ? 6
            : fold([item.id, ...(item.keywords || [])].join(" ")).includes(word)
              ? 3
              : 0),
        0,
      );
    results.sort((a, b) => score(b) - score(a));
  }
  const visible = results.slice(0, more ? results.length : 6);
  const sets = groups || [
    [t("Technologies|Technologies"), allSkills.map(keyFor)] as [
      string,
      string[],
    ],
  ];
  const forSkill = (s: string) =>
    list.filter(
      (p) => p.skills.includes(s) && (!unit || p.context?.units.includes(unit)),
    ).length;
  const families = sets
    .map(([family, names]) => ({
      family,
      skills: names
        .map((n) => allSkills.find((s) => keyFor(s) === n))
        .filter((s): s is string => !!s && forSkill(s) > 0),
    }))
    .filter((a) => a.skills.length > 0);
  const focus = families.flatMap((a) => a.skills).includes(selected)
    ? selected
    : families[0]?.skills[0];
  const hits = list.filter(
    (p) =>
      p.skills.includes(focus) && (!unit || p.context?.units.includes(unit)),
  );
  return (
    <>
      <section id="projects">
        <div className="catalog-head">
          <h2>{t("Réalisations|Projects")}</h2>
          {list.some((p) => p.studio) && (
            <a className="immersive-jump" href="#immersions">
              <span aria-hidden="true">▶</span>
              {t("Visites 3D|3D tours")}
            </a>
          )}
          <label className="searchbox">
            <span>{t("Rechercher un projet|Find a project")}</span>
            <input
              type="search"
              autoComplete="off"
              name="project"
              maxLength={64}
              placeholder={t("Un sujet, un outil…|Topic or tool…")}
              value={query}
              onChange={(e) =>
                apply({ query: e.target.value }, "#projects", false)
              }
            />
          </label>
        </div>
        {searching && !detail && (
          <p role="status">
            {t(
              partial
                ? "Recherche limitée aux fiches résumées. Efface le champ pour réessayer.|Searching summaries only. Clear to retry."
                : "Recherche dans les fiches…|Searching project details…",
            )}
          </p>
        )}
        <div
          role="group"
          aria-label={t("Catégories|Categories")}
          className="filters"
        >
          {["", ...categories].map((c) => (
            <button
              type="button"
              key={c}
              aria-pressed={category === c}
              onClick={() => apply({ category: c }, "#projects", false)}
            >
              {c ? t(c) : t("Tout|All")}
            </button>
          ))}
        </div>
        <p className="resultcount" role="status">
          {results.length
            ? t("Projets affichés|Projects shown") +
              " · " +
              visible.length +
              " / " +
              results.length
            : t(
                "Aucun projet trouvé. Essaie un autre terme ou retire le filtre.|No matching project. Try a different term or clear the filter.",
              )}
        </p>
        {visible.length ? (
          <div className="grid">
            {visible.map((p) => (
              <a key={p.id} href={link(en, p.id)} className="project">
                <Cover item={p} index={list.indexOf(p)} />
                <small>{t(p.category)} ↗</small>
                <h3>{t(p.title)}</h3>
                <p>{t(p.lead)}</p>
              </a>
            ))}
          </div>
        ) : (
          <button
            className="pill"
            onClick={() =>
              apply({ category: "", query: "" }, "#projects", false)
            }
          >
            {t("Effacer les filtres|Clear filters")}
          </button>
        )}
        {results.length > 6 && (
          <button
            type="button"
            className="pill load-more"
            aria-expanded={more}
            onClick={() => {
              apply({}, "#projects", !more);
              if (more) document.getElementById("projects")?.scrollIntoView();
            }}
          >
            {more
              ? t("Réduire la sélection|Show fewer")
              : t("Afficher les autres projets|Show more projects") +
                " · " +
                (results.length - 6)}
          </button>
        )}
        {list.some((p) => p.studio) && <Immersions en={en} />}
      </section>
      <section id="skills">
        <div className="tag">
          {t("Des outils aux réalisations|Tools in context")}
        </div>
        <h2>{t("Compétences en pratique|Skills in practice")}</h2>
        <p className="matrix-intro">
          {t(
            "Choisis un outil ou un bloc du BTS pour voir où il intervient. Les mentions précisent mon rôle et le contexte de travail.|Select a tool or course unit to see where it fits. Each entry describes my role and the context.",
          )}
        </p>
        <a
          className="get-matrix"
          download
          href={base + "/bundle/" + (en ? "resume" : "cv") + "-skills.pdf"}
        >
          {t(
            "Télécharger la fiche de compétences (PDF) ↓|Download skills sheet (PDF) ↓",
          )}
        </a>
        <div className="matrix-filters">
          <div
            role="group"
            aria-label={t("Filtrer par bloc|Filter by unit")}
            className="filters"
          >
            {["", ...units].map((u) => (
              <button
                type="button"
                key={u}
                onClick={() => apply({ unit: u, selected: "" }, "#skills")}
                aria-pressed={u === unit}
              >
                {u || t("Tous les contextes|All contexts")}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="clear"
            onClick={() => apply({ unit: "", selected: "" }, "#skills")}
          >
            {t("Réinitialiser|Reset")}
          </button>
        </div>
        <div className="matrix-layout">
          <div className="families">
            {families.map(({ family, skills }) => (
              <div
                role="group"
                aria-label={t(family)}
                className="family"
                key={family}
              >
                <h3>{t(family)}</h3>
                {skills.map((s) => (
                  <button
                    type="button"
                    key={s}
                    onClick={() => apply({ selected: s }, "#skills")}
                    aria-pressed={s === focus}
                  >
                    {t(s)} <span>{forSkill(s)}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
          <label className="compact-skills">
            {t("Choisir une compétence|Select a skill")}
            <select
              value={focus}
              onChange={(e) => apply({ selected: e.target.value }, "#skills")}
            >
              {families.map(({ family, skills }) => (
                <optgroup key={family} label={t(family)}>
                  {skills.map((s) => (
                    <option key={s} value={s}>
                      {t(s)} · {forSkill(s)}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <div className="practice-list">
            <div role="status" className="practice-count">
              {t(focus || "Compétences|Skills")} · {hits.length}
            </div>
            {hits.map((p) => (
              <a key={p.id} href={link(en, p.id)} className="practice-item">
                <small>
                  {[t(practice(p)), ...(p.context?.units || [])].join(" · ")}
                </small>
                <h3>{t(p.title)} ↗</h3>
                <p>{t(p.role)}</p>
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
