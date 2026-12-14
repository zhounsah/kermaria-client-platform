import { Frame } from "./Frame";
import type { cvSource } from "../lib/source";
import { base, tr } from "../lib/model";
export function CV({ p, en }: { p: ReturnType<typeof cvSource>; en: boolean }) {
  const t = tr(en),
    url = (e: boolean) => base + (e ? "/resume.html" : "/cv.html");
  return (
    <Frame
      p={p}
      en={en}
      url={url(en)}
      alt={url(!en)}
      title={p.name + " · CV"}
      desc={t(p.description)}
    >
      <section className="cv">
        <div className="tag">
          {t("Systèmes et réseaux · Bretagne|Systems and networks · Brittany")}
        </div>
        <h1>{p.name}</h1>
        <p>{t(p.intro)}</p>
        <p>
          {p.contact.email} · {p.contact.tel}
          <br />
          {p.contact.linkedin}
        </p>
        <div className="actions">
          <button className="pill" onClick={() => window.print()}>
            {t("Imprimer / Enregistrer en PDF|Print / Save PDF")}
          </button>
          <a
            href={base + "/bundle/" + (en ? "resume" : "cv") + ".pdf"}
            download
          >
            {t("Télécharger le PDF|Download PDF")}
          </a>
          <a
            href={base + "/bundle/" + (en ? "resume" : "cv") + "-ats.pdf"}
            download
          >
            {t("PDF simple pour candidature|Plain résumé PDF")}
          </a>
        </div>
        <h2>{t("Parcours et formation|Experience and education")}</h2>
        {p.career.map(([d, title, text]) => (
          <div className="row" key={title}>
            <small>{t(d)}</small>
            <h3>{t(title)}</h3>
            <p>{t(text)}</p>
          </div>
        ))}
        <h2>{t("Projets et compétences|Projects and skills")}</h2>
        {p.projects.slice(0, 3).map((x) => (
          <div key={x.id} className="row">
            <small>{x.skills.map(t).join(" · ")}</small>
            <h3>{t(x.title)}</h3>
            <p>{t(x.work)}</p>
          </div>
        ))}
        <h2>Zachary IT</h2>
        <p>{t(p.business)}</p>
      </section>
    </Frame>
  );
}
