import { Immersions } from "../../components/Immersions";
import { Studio } from "../../components/Studio";
import { Broadcasts } from "../../components/Broadcasts";
import { Walkthrough } from "../../components/Walkthrough";
import type { GetStaticProps, GetStaticPaths } from "next";
import { source } from "../../lib/source";
import { Reading, type ReadingProps } from "../../components/Journal";
import { Frame } from "../../components/Frame";
import { Cover } from "../../components/Cover";
import {
  base,
  link,
  home,
  tr,
  sheetPath,
  practice,
  keyFor,
  type Project,
  type PublicIdentity,
} from "../../lib/model";
export const getStaticPaths: GetStaticPaths = () => ({
  paths: [
    ...source().projects,
    ...(source().articles || []).map((a) => ({ id: "veille-" + a.id })),
  ].flatMap(({ id }) =>
    ["fr", "en"].map((locale) => ({ params: { locale, slug: id } })),
  ),
  fallback: false,
});
type Props = {
  p: PublicIdentity;
  en: boolean;
  item: Project;
  next: Pick<Project, "id" | "title">;
  siblings: Pick<Project, "id" | "title">[];
  index: number;
  immersive: boolean;
  inDossier: boolean;
};
export const getStaticProps: GetStaticProps<Props | ReadingProps> = ({
  params,
}) => {
  const { name, contact, projects, training, articles, security, e5 } =
    source();
  const article = articles?.find((a) => "veille-" + a.id === params?.slug);
  if (article) {
    const project = projects.find((p) => p.id === article.related);
    if (!project) return { notFound: true };
    return {
      props: {
        p: { name, contact, hasTraining: !!training, hasSecurity: !!security },
        en: params?.locale === "en",
        article,
        related: { id: project.id, title: project.title },
      },
    };
  }
  const index = projects.findIndex((x) => x.id === params?.slug);
  if (index < 0) return { notFound: true };
  const { id, title } = projects[(index + 1) % projects.length];
  return {
    props: {
      p: { name, contact, hasTraining: !!training, hasSecurity: !!security },
      en: params?.locale === "en",
      item: projects[index],
      next: { id, title },
      siblings: projects[index].series
        ? projects
            .filter(
              (entry, i) =>
                i !== index && entry.series === projects[index].series,
            )
            .map(({ id, title }) => ({ id, title }))
        : [],
      index,
      inDossier: !!e5?.cases.some((c) => c.id === projects[index].id),
      immersive: projects.some((x) => x.studio),
    },
  };
};
export default function Detail(props: Props | ReadingProps) {
  if ("article" in props) return <Reading {...props} />;
  const { p, en, item, next, index } = props;
  const t = tr(en),
    s = item.study,
    context = item.context;
  return (
    <Frame
      p={p}
      en={en}
      title={
        t(item.title) + " · " + t("Étude de cas|Case study") + " · " + p.name
      }
      desc={t(item.lead)}
      url={link(en, item.id)}
      alt={link(!en, item.id)}
    >
      <section className="detail">
        <div className="case-bar">
          <a href={home(en) + "#projects"}>← {t("Réalisations|Projects")}</a>
          <a className="print-case" href={sheetPath(en, item.id)} download>
            {t("Fiche PDF ↓|Download PDF ↓")}
          </a>
        </div>
        <div className="print-sign">
          {p.name} · {t("Fiche de réalisation|Project brief")}
        </div>
        <div className="storygrid">
          <div>
            <small>
              {t(item.category)}
              {context ? " · " + t(context.when) : ""}
            </small>
            <h1>{t(item.title)}</h1>
            <p>{t(item.lead)}</p>
            {context && (
              <div className="case-status">
                <b>{t(practice(item))}</b>
                <span>{t(context.status)}</span>
              </div>
            )}
            {props.immersive && (
              <Immersions en={en} project={item.id} store={item.storeTour} />
            )}
          </div>
          <Cover item={item} index={index} />
        </div>
        {item.studio && <Studio en={en} estimate={item.studio} />}
        <div className="case-body">
          <div className="case-menu">
            {props.siblings.length > 0 && (
              <nav className="case-related" aria-label={t(item.series || "")}>
                <h2>{t(item.series || "")}</h2>
                <div className="case-labels">
                  {props.siblings.map((other) => (
                    <a key={other.id} href={link(en, other.id)}>
                      {t(other.title)} ↗
                    </a>
                  ))}
                </div>
              </nav>
            )}
            {item.relatedCase && (
              <div className="case-related">
                <h2>{t("À découvrir aussi|Related project")}</h2>
                <div className="case-labels">
                  <a href={link(en, item.relatedCase)}>
                    {t(
                      item.studio
                        ? "Les émissions de la radio|Radio shows"
                        : "Le nouveau studio|The new studio",
                    )}{" "}
                    ↗
                  </a>
                </div>
              </div>
            )}
            <div>
              <h2>{t("Compétences|Skills")}</h2>
              <div className="case-labels">
                {item.skills.map((sk) => (
                  <a
                    key={sk}
                    href={
                      home(en) +
                      "?skill=" +
                      encodeURIComponent(keyFor(sk)) +
                      "#skills"
                    }
                  >
                    {t(sk)}
                  </a>
                ))}
              </div>
            </div>
            {!!context?.units.length && (
              <div>
                <h2>{t("Liens avec le BTS|Course links")}</h2>
                <div className="case-labels">
                  {context.units.map((unit) => (
                    <a
                      key={unit}
                      href={
                        unit === "E5" && props.inDossier
                          ? base +
                            "/bundle/e5-" +
                            (en ? "en" : "fr") +
                            ".html#" +
                            item.id
                          : home(en) + "?bloc=" + unit + "#blocs"
                      }
                    >
                      {unit === "E5" && props.inDossier
                        ? t("Fiche E5|E5 record")
                        : unit + " · " + t("Formation|Studies")}{" "}
                      ↗
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="case-text">
            {item.walkthrough && (
              <Walkthrough en={en} model={item.walkthrough} />
            )}
            {s && (
              <div>
                <h2>{t(s.heading)}</h2>
                <p>{t(s.context)}</p>
              </div>
            )}
            <div>
              <h2>{t("Mon rôle|My role")}</h2>
              <p>{t(item.role)}</p>
            </div>
            <div>
              <h2>{t("Démarche|Approach")}</h2>
              <p>{t(item.work)}</p>
              {s && <p>{t(s.decision)}</p>}
            </div>
            {s && (
              <div className="case-proof">
                <h2>{t(s.trace)}</h2>
                <dl>
                  {s.rows.map(([label, detail]) => (
                    <div key={label}>
                      <dt>{t(label)}</dt>
                      <dd>{t(detail)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
            <div>
              <h2>{t("Bilan|Outcome")}</h2>
              <p>{t(item.result)}</p>
              {s && <p>{t(s.lesson)}</p>}
            </div>
            {item.id === "radio" && s && <Broadcasts refs={s.refs} en={en} />}
            {!!s?.refs.length && (
              <div>
                <h2>{t("Documents et démonstrations|Documents and demos")}</h2>
                <div className="references">
                  {s.refs.map(([label, href]) => (
                    <a key={href} href={href} rel="noreferrer">
                      {t(label)} ↗
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="actions">
          {item.link && (
            <a href={home(en) + "#" + item.link}>
              {t("Explorer la rubrique|Explore section")}
            </a>
          )}
          {item.id !== next.id && (
            <a href={link(en, next.id)}>{t(next.title)} →</a>
          )}
          <a href={home(en) + "#projects"}>
            {t("Tous les projets|All projects")}
          </a>
        </div>
      </section>
    </Frame>
  );
}
