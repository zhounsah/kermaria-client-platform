import { useChoice } from "../lib/use-choice";

import { Frame } from "./Frame";
import {
  base,
  home,
  link,
  tr,
  type Profile,
  type PublicIdentity,
  type Project,
  type Article,
} from "../lib/model";

type Props = { p: Profile; en: boolean };
export function Enterprise({ p, en }: Props) {
  const t = tr(en),
    info = p.enterprise;
  return (
    <section id="zit">
      <div className="tag">
        {t("Entrepreneuriat|Entrepreneurship")}
        {info && " · " + t(info.since)}
      </div>
      <div className="company-intro">
        <div>
          <h2>{info?.title || "Zachary IT"}</h2>
          {p.business.map((paragraph) => (
            <p key={paragraph}>{t(paragraph)}</p>
          ))}
          <a className="visit" href={p.contact.web} rel="noreferrer">
            {t("Visiter le site professionnel|Visit my business website")} ↗
          </a>
        </div>
        {info?.image && (
          <div className="business-preview">
            <div aria-hidden="true">
              <i />
              <i />
              <i />
              {new URL(p.contact.web).hostname}
            </div>
            <img
              src={base + "/bundle/business.webp"}
              width={1440}
              height={940}
              loading="lazy"
              alt={t(
                "Page d’accueil publique de Zachary IT|Zachary IT public homepage",
              )}
            />
          </div>
        )}
      </div>
      {info && (
        <>
          <div className="activities">
            {info.activities.map(([name, body], i) => (
              <div key={name}>
                <small>0{i + 1}</small>
                <h3>{t(name)}</h3>
                <p>{t(body)}</p>
              </div>
            ))}
          </div>
          <div className="ecosystem">
            <div>
              <h3>{t("Les projets Kermaria|Kermaria projects")}</h3>
              <p>
                {t(
                  "Je définis le besoin et les critères de recette. Pour les projets logiciels, je confie la programmation à des agents IA. Les fiches précisent ce qui fonctionne déjà et ce qui reste à tester.|I define the requirements and acceptance criteria. For software projects I delegate coding to AI agents. Each case study explains what works and what still needs testing.",
                )}
              </p>
              <address>{p.contact.address}</address>
            </div>
            <div>
              {info.products.map((id) => {
                const project = p.projects.find((x) => x.id === id);
                return (
                  project && (
                    <a href={link(en, id)} key={id}>
                      <b>{t(project.title)}</b>
                      <span>{t(project.context?.status || "")}</span> ↗
                    </a>
                  )
                );
              })}
            </div>
          </div>
        </>
      )}
    </section>
  );
}

export function Security({ p, en }: Props) {
  const t = tr(en),
    info = p.security;
  if (!info) return null;
  return (
    <section id="cyber">
      <div className="tag">{t("Sécurité des systèmes|Systems security")}</div>
      <h2>{t("Mes apprentissages en cybersécurité|Learning cybersecurity")}</h2>
      {info.achievement && (
        <div className="achievement">
          <strong>{t(info.achievement.rank)}</strong>
          <div>
            <h3>{info.achievement.event}</h3>
            <span>
              {t(info.achievement.label)} · {t(info.achievement.detail)}
            </span>
          </div>
          <svg viewBox="0 0 170 100" fill="none" aria-hidden="true">
            <path d="M4 86h60V54h47V20h55" stroke="#77a6ff" strokeWidth="3" />
            <path
              d="M111 20v66H4m60-32v32m47-66h55v66h-55"
              stroke="#77a6ff"
              opacity=".48"
            />
            {[0, 1, 2].map((n) => (
              <g
                key={n}
                transform={
                  "translate(" + (20 + 47 * n) + " " + (70 - 27 * n) + ")"
                }
              >
                <circle r="12" fill="#192d51" />
                <circle r="7" stroke="#ff8d52" strokeWidth="4" />
              </g>
            ))}
          </svg>
        </div>
      )}
      <p>{t(info.overview)}</p>
      <div className="safety-topics">
        {info.topics.map(([title, text, id], i) => (
          <a key={id} href={link(en, id)}>
            <small>
              0{i + 1} / {t(title)}
            </small>
            <h3>{t(text)}</h3>
            <span>{t("Lire le cas pratique|Read the case")} ↗</span>
          </a>
        ))}
      </div>
    </section>
  );
}
function when(date: string, en: boolean) {
  return new Intl.DateTimeFormat(en ? "en-GB" : "fr-FR", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(date + "T12:00:00Z"));
}
export function Journal({ p, en }: Props) {
  const t = tr(en),
    tags = [...new Set((p.articles ?? []).map((a) => a.track))],
    keys = [
      "",
      ...tags.map((c) => p.articles?.find((a) => a.track === c)?.id || ""),
    ],
    [current, filter] = useChoice("topic", keys, "watch"),
    tag = tags[current - 1] ?? "";
  if (!p.articles?.length)
    return (
      <section id="watch">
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
    );

  return (
    <section id="watch">
      <div className="tag">{t("Veille technologique|Technology watch")}</div>
      <h2>{t(p.watchFocus || "Journal de laboratoire|Lab notes")}</h2>
      <p className="journal-intro">
        {t(
          p.watchIntro ||
            "Je pars d’une question rencontrée dans mon laboratoire, je consulte les documents de référence puis je compare ce qu’ils décrivent à ce que je peux vérifier. Chaque note précise les sources et la question qui reste ouverte.|I start with a question from my lab, consult the original documentation and compare it with what I can verify. Each entry lists its sources and an open question.",
        )}
      </p>
      <div
        className="filters"
        role="group"
        aria-label={t("Sujets de veille|Journal topics")}
      >
        {["", ...tags].map((c) => (
          <button
            type="button"
            key={c}
            aria-pressed={tag === c}
            onClick={() => filter(tags.indexOf(c) + 1)}
          >
            {c ? t(c) : t("Toutes les notes|All notes")}
          </button>
        ))}
      </div>
      <div className="reading-list" aria-live="polite">
        {p.articles
          .filter((a) => !tag || tag === a.track)
          .map((a) => (
            <a
              href={
                link(en, "veille-" + a.id) +
                (current ? "?topic=" + keys[current] : "")
              }
              key={a.id}
            >
              <div>
                <small>{t(a.track)}</small>
                <time dateTime={a.date}>{when(a.date, en)}</time>
              </div>
              <h3>{t(a.title)} ↗</h3>
              <p>{t(a.intro)}</p>
            </a>
          ))}
      </div>
    </section>
  );
}
export type ReadingProps = {
  p: PublicIdentity;
  en: boolean;
  article: Article;
  related: Pick<Project, "title" | "id">;
};
export function Reading({ p, en, article: a, related }: ReadingProps) {
  const t = tr(en),
    slug = "veille-" + a.id;
  const [hasTopic] = useChoice("topic", ["", a.id]);
  return (
    <Frame
      p={p}
      en={en}
      url={link(en, slug)}
      alt={link(!en, slug)}
      title={t(a.title) + " · " + p.name}
      desc={t(a.intro)}
    >
      <article className="reading">
        <a href={home(en) + (hasTopic ? "?topic=" + a.id : "") + "#watch"}>
          ← {t("Journal de laboratoire|Lab notes")}
        </a>
        <div className="tag">
          {t(a.track)} · <time dateTime={a.date}>{when(a.date, en)}</time>
        </div>
        <h1>{t(a.title)}</h1>
        <p className="journal-intro">{t(a.intro)}</p>
        <div className="reading-content">
          {a.parts.map(([title, paragraph]) => (
            <div key={title}>
              <h2>{t(title)}</h2>
              <p>{t(paragraph)}</p>
            </div>
          ))}
          <blockquote>{t(a.test)}</blockquote>
          <h2>{t("Sources consultées|References")}</h2>
          <ul>
            {a.refs.map(([label, url]) => (
              <li key={url}>
                <a rel="noreferrer" href={url}>
                  {t(label)} ↗
                </a>
              </li>
            ))}
          </ul>
          <div className="read-next">
            <small>{t("Projet associé|Related project")}</small>
            <a href={link(en, related.id)}>{t(related.title)} →</a>
          </div>
        </div>
      </article>
    </Frame>
  );
}
