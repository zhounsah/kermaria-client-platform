import { useChoice } from "../lib/use-choice";
import { useState, type ReactNode } from "react";
import {
  link,
  tr,
  type Profile,
  base,
  type Programme,
  type Portrait,
} from "../lib/model";
import { PortraitArt } from "./PortraitArt";

function Personal({ info, en }: { info: Portrait; en: boolean }) {
  const t = tr(en);
  const [topic, select] = useState(0);
  return (
    <div className="personal-story">
      <div className="personal-text">
        <div className="tag">{t("Qui je suis|About me")}</div>
        <h3>{t(info.title)}</h3>
        {info.paragraphs.map((l) => (
          <p key={l}>{t(l)}</p>
        ))}
      </div>
      <div className="interest">
        <div
          className="interest-picker"
          role="group"
          aria-label={t("Centres d’intérêt|Interests")}
        >
          {info.interests.map(([title], i) => (
            <button
              type="button"
              key={title}
              aria-pressed={i === topic}
              onClick={() => select(i)}
            >
              {t(title)}
            </button>
          ))}
        </div>
        <PortraitArt index={topic} />
        <div aria-live="polite">
          <p>{t(info.interests[topic][1])}</p>
        </div>
      </div>
    </div>
  );
}
function ProgrammePanel({
  p,
  en,
  info,
}: {
  p: Profile;
  en: boolean;
  info: Programme;
}) {
  const t = tr(en),
    [selected, show] = useChoice(
      "bloc",
      info.blocks.map((b) => b.key),
      "blocs",
    );
  const current = info.blocks[selected];
  return (
    <section id="formation" className="training">
      <div className="tag">
        {t("Formation en alternance|Apprenticeship")} · {info.cohort}
      </div>
      <h2>{t(info.course)}</h2>
      <p className="degree-title">{t(info.fullname)}</p>
      {p.hasDossier && (
        <div className="actions evidence-links">
          <a
            className="pill"
            href={base + "/bundle/e5-" + (en ? "en" : "fr") + ".html"}
          >
            {t("Tableau E5 et fiches|E5 overview and records")} ↗
          </a>
          <a href={base + "/bundle/e5-" + (en ? "en" : "fr") + ".pdf"}>
            {t("Dossier E5 en PDF|E5 portfolio PDF")} ↓
          </a>
        </div>
      )}
      <div className="degree-lines">
        <div>
          <h3>{t(info.school)}</h3>
          <span>{t(info.campus)}</span>
          <p>{t(info.text)}</p>
        </div>
        <div>
          <h3>{t("Du campus à l’entreprise|From campus to work")}</h3>
          <p>{t(info.alternance)}</p>
        </div>
      </div>
      <div className="course-blocks" id="blocs">
        <div role="group" aria-label={t("Enseignements|Course units")}>
          {info.blocks.map((b, i) => (
            <button
              key={b.key}
              type="button"
              aria-pressed={selected === i}
              aria-controls="unit"
              onClick={() => show(i)}
            >
              <b>{b.key}</b>
              <span>{t(b.name)}</span>
              <span aria-hidden="true">→</span>
            </button>
          ))}
        </div>
        <div id="unit" aria-live="polite">
          <small>
            {current.key} · {current.ref}
          </small>
          <h3>{t(current.action)}</h3>
          <p>{t(current.description)}</p>
          {current.practice?.length ? (
            <div className="practice-cards">
              <strong>{t("Mises en situation guidées|Guided practice")}</strong>
              {current.practice.map(({ id, title }, i) => (
                <a
                  key={id}
                  href={
                    base +
                    "/bundle/situations-" +
                    (en ? "en" : "fr") +
                    ".html#" +
                    id
                  }
                >
                  <span aria-hidden="true">0{i + 1}</span>
                  <b>{t(title)}</b>
                  <span aria-hidden="true">↗</span>
                </a>
              ))}
              <p>
                {t(
                  "Scénarios d’entraînement à partir de mes réalisations.|Practice scenarios based on my projects.",
                )}
              </p>
            </div>
          ) : null}
          <p className="examples-note">
            {t(
              "Sélection de travaux liés au bloc|Selected examples for this unit",
            )}
          </p>
          <div className="evidence-links">
            {current.projects.map((id) => {
              const proj = p.projects.find((x) => x.id === id);
              return (
                proj && (
                  <a key={id} href={link(en, id)}>
                    {t(proj.title)} ↗
                  </a>
                )
              );
            })}
          </div>
        </div>
      </div>
      <div className="references">
        {info.sources.map(([label, href]) => (
          <a key={href} href={href}>
            {t(label)} ↗
          </a>
        ))}
      </div>
      {p.education && (
        <div className="diplomas">
          <h3>{t("Diplômes obtenus|Qualifications")}</h3>
          {p.education.map(([year, title, text]) => (
            <div key={year}>
              <small>{year}</small>
              <strong>{t(title)}</strong>
              <span>{t(text)}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function Journey({
  p,
  en,
  children,
}: {
  p: Profile;
  en: boolean;
  children: ReactNode;
}) {
  const t = tr(en);
  return (
    <>
      <section id="path" className="journey">
        <h2>{t("Mon parcours|My journey")}</h2>
        {p.portrait ? (
          <Personal info={p.portrait} en={en} />
        ) : (
          <div className="bio">
            {p.bio.map((s) => (
              <p key={s}>{t(s)}</p>
            ))}
          </div>
        )}
        {children}
        {p.experiences ? (
          <div id="experience">
            <h3>{t("Expériences professionnelles|Work experience")}</h3>
            <ol className="work-history">
              {p.experiences.map((e, i) => (
                <li key={e.title}>
                  <div className="work-date">
                    <small>{t(e.period)}</small>
                    <span>{t(e.place)}</span>
                  </div>
                  <div className="work-role">
                    <h4>{t(e.title)}</h4>
                    <b>{t(e.position)}</b>
                  </div>
                  <div>
                    <p>{t(e.summary)}</p>
                    <p>{t(e.note)}</p>
                    {e.project && (
                      <a href={link(en, e.project)}>
                        {t("Voir la réalisation|View project")} ↗
                      </a>
                    )}
                    {e.url && e.label && <a href={e.url}>{t(e.label)} ↗</a>}
                  </div>
                  <i aria-hidden="true">{String(i + 1).padStart(2, "0")}</i>
                </li>
              ))}
            </ol>
          </div>
        ) : (
          p.career.map(([d, title, text]) => (
            <div className="row" key={title}>
              <small>{t(d)}</small>
              <h3>{t(title)}</h3>
              <p>{t(text)}</p>
            </div>
          ))
        )}
      </section>
      {p.training && <ProgrammePanel info={p.training} p={p} en={en} />}
      {p.portrait && (
        <section id="future" className="future">
          <div className="tag">{t("Projet professionnel|Career goals")}</div>
          <h2>{t("Après le BTS|After graduation")}</h2>
          <p>{t(p.portrait.direction)}</p>
          <a href="#projects">
            {t("Explorer mes réalisations|Explore my projects")} ↓
          </a>
        </section>
      )}
    </>
  );
}
