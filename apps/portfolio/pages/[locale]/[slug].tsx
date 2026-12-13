import type { GetStaticProps, GetStaticPaths } from "next";
import { source } from "../../lib/source";
import { Frame } from "../../components/Frame";
import { Art } from "../../components/Projects";
import { link, home, tr, type Profile } from "../../lib/model";
export const getStaticPaths: GetStaticPaths = () => ({
  paths: source().projects.flatMap(({ id }) =>
    ["fr", "en"].map((locale) => ({ params: { locale, slug: id } })),
  ),
  fallback: false,
});
export const getStaticProps: GetStaticProps = ({ params }) => {
  const p = source(),
    index = p.projects.findIndex((x) => x.id === params?.slug);
  if (index < 0) return { notFound: true };
  return { props: { p, en: params?.locale === "en", index } };
};
export default function Detail({
  p,
  en,
  index,
}: {
  p: Profile;
  en: boolean;
  index: number;
}) {
  const t = tr(en),
    item = p.projects[index],
    next = p.projects[(index + 1) % p.projects.length];
  return (
    <Frame
      p={p}
      en={en}
      title={t(item.title) + " · " + p.name}
      desc={t(item.lead)}
      url={link(en, item.id)}
      alt={link(!en, item.id)}
    >
      <section className="detail">
        <a href={home(en) + "#projects"}>{t("← Réalisations|← Projects")}</a>
        <div className="storygrid">
          <div>
            <small>{t(item.category)}</small>
            <h1>{t(item.title)}</h1>
            <p>{t(item.lead)}</p>
          </div>
          <Art index={index} />
        </div>
        {[
          [t("Mon rôle|My role"), item.role],
          [t("Démarche|Approach"), item.work],
          [t("Bilan|Outcome"), item.result],
        ].map(([label, value]) => (
          <div className="case" key={label}>
            <h2>{label}</h2>
            <p>{t(value)}</p>
          </div>
        ))}
        <p>{item.skills.map(t).join(" · ")}</p>
        <div className="actions">
          {item.link && (
            <a href={home(en) + "#" + item.link}>
              {t("Explorer la rubrique|Explore section")}
            </a>
          )}
          <a href={link(en, next.id)}>{t(next.title)} →</a>
        </div>
      </section>
    </Frame>
  );
}
