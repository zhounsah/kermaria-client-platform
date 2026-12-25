import type { ReactNode } from "react";
import { Frame } from "./Frame";
import type { cvSource } from "../lib/source";
import { base, home, tr, link, practices } from "../lib/model";
type Props = { p: ReturnType<typeof cvSource>; en: boolean };
function Documents({ en }: Pick<Props, "en">) {
  const t = tr(en),
    prefix = base + "/bundle/" + (en ? "resume" : "cv");
  return (
    <div
      className="cv-files"
      role="group"
      aria-label={t("Documents PDF|PDF documents")}
    >
      <a href={prefix + ".pdf"} download>
        {t("CV en PDF ↓|Download résumé ↓")}
      </a>
      <a href={prefix + "-ats.pdf"} download>
        {t("CV simplifié en PDF ↓|Simple résumé (PDF) ↓")}
      </a>
      <a href={prefix + "-public.pdf"} download>
        {t("Sans téléphone ↓|Without phone ↓")}
      </a>
      <a href={prefix + "-skills.pdf"} download>
        {t("Fiche compétences ↓|Skills sheet ↓")}
      </a>
      <button type="button" onClick={() => window.print()}>
        {t("Imprimer|Print")}
      </button>
    </div>
  );
}
function Entry({
  title,
  date,
  children,
}: {
  title: string;
  date?: string;
  children: ReactNode;
}) {
  return (
    <div className="cv-entry">
      <div>
        <h3>{title}</h3>
        {date && <small>{date}</small>}
      </div>
      {children}
    </div>
  );
}
function Mast({ p, en }: Props) {
  const t = tr(en),
    url = base
      ? p.contact.linkedin || p.contact.web
      : "https://zacharyhounsa.ovh/";
  return (
    <div className="cv-mast">
      <div>
        <div className="tag">
          {t(p.resume?.role || "Systèmes et réseaux|Systems and networks")}
        </div>
        <h1>{p.name}</h1>
        <div className="cv-contact">
          {p.resume && <span>{t(p.resume.contact)}</span>}
          <a href={"mailto:" + p.contact.email}>{p.contact.email}</a>
          {p.contact.tel && (
            <a data-phone href={"tel:" + p.contact.tel.replaceAll(" ", "")}>
              {t("Pro|Work")} · {p.contact.tel}
            </a>
          )}
          <a href="https://zacharyhounsa.ovh/">zacharyhounsa.ovh</a>
          {p.contact.github && (
            <a className="network" href={p.contact.github}>
              GitHub
            </a>
          )}
          {p.contact.linkedin && (
            <a className="network" href={p.contact.linkedin}>
              LinkedIn
            </a>
          )}
        </div>
      </div>
      <a className="cv-code" href={url}>
        <img
          src={base + "/bundle/profile-code.png"}
          width="110"
          height="110"
          alt=""
        />
        <span>
          {base && p.contact.linkedin ? "LinkedIn" : t("Profil|Profile")} ↗
        </span>
      </a>
    </div>
  );
}
function MainCV({ p, en }: Props) {
  const t = tr(en),
    d = p.resume;
  if (!d)
    return (
      <>
        <p>{t(p.intro)}</p>
        <h2>{t("Parcours et formation|Experience and education")}</h2>
        {p.career.map(([date, title, text]) => (
          <Entry date={t(date)} key={title} title={t(title)}>
            <p>{t(text)}</p>
          </Entry>
        ))}
        <h2>{t("Projets et compétences|Projects and skills")}</h2>
        {p.projects.map((project) => (
          <Entry key={project.id} title={t(project.title)}>
            <p>{t(project.work)}</p>
          </Entry>
        ))}
        <p>{t(p.business)}</p>
      </>
    );
  return (
    <>
      <p className="cv-summary">{t(d.about)}</p>
      <div className="cv-columns">
        <div className="cv-primary">
          <h2>{t("Expériences|Experience")}</h2>
          {d.experiences.slice(0, 1).map((e) => (
            <Entry
              key={e.title}
              title={t(e.title) + " · " + t(e.position)}
              date={t(e.period)}
            >
              <p>{t(d.apprentice)}</p>
              {e.project && (
                <a className="cv-read" href={link(en, e.project)}>
                  {t(
                    p.matrix.find((item) => item.id === e.project)?.title ||
                      "Voir la fiche|View case study",
                  )}{" "}
                  ↗
                </a>
              )}
            </Entry>
          ))}
          <Entry title={d.brandName} date={t(d.brandDate)}>
            <p>{t(d.brand)}</p>
          </Entry>
          {d.experiences.slice(1).map((e) => (
            <Entry
              key={e.title}
              title={t(e.title) + " · " + t(e.place)}
              date={t(e.period)}
            >
              <p>
                {t(e.position)}. {t(e.cv ?? e.summary)}
              </p>
            </Entry>
          ))}
          <h2>{t("Réalisations choisies|Selected projects")}</h2>
          {d.cases.map((item) => (
            <Entry title={t(item.title)} key={item.id}>
              <p>{t(item.text)}</p>
              <a className="cv-read" href={link(en, item.id)}>
                {t("Voir la fiche|View case study")} ↗
              </a>
            </Entry>
          ))}
        </div>
        <div className="cv-secondary">
          <h2>{t("Formation|Education")}</h2>
          <Entry title={d.school} date={d.cohort}>
            <p>
              {t(d.studies)} · {t(d.campus)}
            </p>
          </Entry>
          {d.education.slice(0, 2).map(([year, label, detail]) => (
            <Entry key={year} title={t(label)} date={year}>
              <p>{t(detail)}</p>
            </Entry>
          ))}
          <h2>{t("Compétences|Skills")}</h2>
          {d.skills.map(([title, text]) => (
            <Entry key={title} title={t(title)}>
              <p>{t(text)}</p>
            </Entry>
          ))}
          <h2>{t("Langues|Languages")}</h2>
          <p>{t(d.languages)}</p>
          <h2>{t("Engagement et intérêts|Activities and interests")}</h2>
          <p>{t(d.volunteering)}</p>
          <p>{t(d.interests)}</p>
        </div>
      </div>
    </>
  );
}
function SkillsSheet({ p, en }: Props) {
  const t = tr(en);
  return (
    <div className="cv-matrix">
      <h2>{t("Compétences par réalisation|Skills by project")}</h2>
      <p>
        {t(
          "Les rapprochements indiquent un contexte de pratique. Ils ne constituent pas une validation officielle des blocs de formation.|Connections show a context for practice. They do not certify completion of the course units.",
        )}
      </p>
      <table>
        <thead>
          <tr>
            {[
              "Projet|Project",
              "Contexte|Setting",
              "Outils et compétences|Tools and skills",
              "BTS",
            ].map((x) => (
              <th key={x}>{t(x)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {p.matrix.map((item) => (
            <tr key={item.id}>
              <th scope="row">{t(item.title)}</th>
              <td>{t(practices[item.context?.mode ?? "tp"])}</td>
              <td>{item.skills.map(t).join(", ")}</td>
              <td>{item.context?.units?.join(" · ") || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        {t(
          "E5 · Support et services    /    E6 · Systèmes et réseaux    /    E7 · Cybersécurité|E5 · Support and services    /    E6 · Systems and networking    /    E7 · Cybersecurity",
        )}
      </p>
    </div>
  );
}
export function CV({ p, en }: Props) {
  const t = tr(en),
    url = (e: boolean) => base + (e ? "/resume.html" : "/cv.html");
  return (
    <Frame
      p={p}
      en={en}
      url={url(en)}
      alt={url(!en)}
      title={p.name + t(" · CV| · Résumé")}
      desc={t(p.description)}
    >
      <section className="cv resume">
        <a className="cv-return" href={home(en) + "#path"}>
          ← {t("Parcours|Journey")}
        </a>
        <Mast p={p} en={en} />
        <Documents en={en} />
        <div className="cv-full">
          <MainCV p={p} en={en} />
        </div>
        <SkillsSheet p={p} en={en} />
      </section>
    </Frame>
  );
}
