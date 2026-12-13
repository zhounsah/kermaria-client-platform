import { useState } from "react";
import { tr, link, type Project } from "../lib/model";
export function Art({ index }: { index: number }) {
  return (
    <svg
      aria-hidden="true"
      className="graphic"
      viewBox="0 0 400 244"
      style={{
        background: ["#1546eb", "#ff5e19", "#151926", "#00675f"][index % 4],
      }}
    >
      <g
        fill="none"
        stroke={index % 4 === 1 ? "#151926" : "#d5faff"}
        strokeWidth="1.5"
      >
        {Array.from({ length: 26 }, (_, j) => {
          switch (index % 3) {
            case 0:
              return (
                <path
                  key={j}
                  d={
                    "M-20 " +
                    (j * 7 + 40) +
                    " C120 " +
                    (j * 7 + 40) +
                    " 150 " +
                    (300 - j * 13 + index * 6) +
                    " 420 " +
                    j * 8
                  }
                />
              );
            case 1:
              return (
                <ellipse
                  key={j}
                  cx="200"
                  cy="122"
                  rx="98"
                  ry={28 + index * 2}
                  transform={"rotate(" + j * 7 + " 200 122)"}
                />
              );
            default:
              return (
                <rect
                  key={j}
                  x={85 + j * 2}
                  y={8 + j * 4}
                  width="155"
                  height="120"
                  rx={8 + index}
                  transform="skewX(-18) translate(50)"
                />
              );
          }
        })}
      </g>
    </svg>
  );
}
export function Projects({ list, en }: { list: Project[]; en: boolean }) {
  const t = tr(en),
    [tag, select] = useState(""),
    [skill, choose] = useState(list[0].skills[0]);
  const tags = [...new Set(list.map((x) => x.category))],
    skills = [...new Set(list.flatMap((p) => p.skills))];
  return (
    <>
      <section id="projects">
        <h2>{t("Réalisations|Projects")}</h2>
        <div className="filters">
          {["", ...tags].map((c) => (
            <button key={c} aria-pressed={tag === c} onClick={() => select(c)}>
              {c ? t(c) : t("Tout|All")}
            </button>
          ))}
        </div>
        <div className="grid">
          {list.map(
            (p, i) =>
              (!tag || tag === p.category) && (
                <a key={p.id} href={link(en, p.id)} className="project">
                  <Art index={i} />
                  <small>{t(p.category)} ↗</small>
                  <h3>{t(p.title)}</h3>
                  <p>{t(p.lead)}</p>
                </a>
              ),
          )}
        </div>
      </section>
      <section id="skills">
        <h2>{t("Compétences en pratique|Skills in practice")}</h2>
        <div className="filters">
          {skills.map((s) => (
            <button
              key={s}
              onClick={() => choose(s)}
              aria-pressed={s === skill}
            >
              {t(s)}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          {list
            .filter((p) => p.skills.includes(skill))
            .map((p) => (
              <a key={p.id} href={link(en, p.id)} className="row">
                <small>{t(skill)}</small>
                <h3>{t(p.title)} ↗</h3>
                <p>{t(p.work)}</p>
              </a>
            ))}
        </div>
      </section>
    </>
  );
}
