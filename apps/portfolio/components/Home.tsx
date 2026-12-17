import { useEffect } from "react";
import { Enterprise, Journal, Security } from "./Journal";
import { Journey } from "./Journey";
import { Introduction } from "./Introduction";
import { Lab } from "./Lab";
import { Frame } from "./Frame";
import { Tour } from "./Tour";
import { Gallery } from "./Gallery";
import { Projects } from "./Projects";
import { home, tr, base, type Profile } from "../lib/model";
function Story({ p, en }: { p: Profile; en: boolean }) {
  const t = tr(en);
  useEffect(() => {
    const open = () => {
      if (location.hash === "#generations") {
        const d = document.querySelector<HTMLDetailsElement>("#generations");
        if (d) d.open = true;
      }
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);
  return (
    <section id="story">
      <div className="tag">
        {t("Projet personnel · HOME.BZH|Personal project · HOME.BZH")}
      </div>
      <h2>
        {t(
          "Du premier PC à trois hôtes Hyper-V|From my first PC to three Hyper-V hosts",
        )}
      </h2>
      <div className="storygrid">
        <div>
          <h3>{t("De la G5 à la G6.1|From G5 to G6.1")}</h3>
          {p.story.map((x) => (
            <p key={x}>{t(x)}</p>
          ))}
          {p.projects.some((x) => x.id === "migration") && (
            <a
              className="discover migration-guide"
              href={base + (en ? "/en" : "/fr") + "/migration.html"}
            >
              {t("Explorer le plan de bascule|Explore the migration plan")} ↗
            </a>
          )}
          {p.projects.some((x) => x.studio) && (
            <a className="discover migration-guide" href="#immersions">
              {t("Parcourir les cinq visites 3D ↓|Browse all five 3D tours ↓")}
            </a>
          )}
          <a className="discover" href="#tour">
            {t("Visiter le PowerEdge en 3D ↓|Explore the PowerEdge in 3D ↓")}
          </a>
        </div>
        <Lab en={en} counts={p.production} captions={p.labCaptions} />
      </div>
      <details className="lab-history" id="generations">
        <summary>
          {t(
            "Revoir les étapes du laboratoire, de G1 à G6.1|Explore lab milestones from G1 to G6.1",
          )}
        </summary>
        <ol className="chrono">
          {p.milestones.map(([time, text]) => (
            <li key={time}>
              <small>{t(time)}</small>
              <p>{t(text)}</p>
            </li>
          ))}
        </ol>
      </details>
      <Gallery en={en} photos={p.photos} />
    </section>
  );
}
function Infra({ p, en }: { p: Profile; en: boolean }) {
  const t = tr(en),
    total = p.production.reduce((a, b) => a + b, 0);
  return (
    <section id="infra">
      <div className="tag">
        {t("Infrastructure personnelle|Personal infrastructure")} · {t(p.date)}
      </div>
      <h2>{t("Mon environnement Hyper-V|My Hyper-V environment")}</h2>
      <div className="metrics">
        {p.metrics.map(([val, label]) => (
          <div key={label}>
            <b>{val}</b>
            <span>{t(label)}</span>
          </div>
        ))}
      </div>
      <div className="panels">
        <div>
          <h3>
            {total} {t("VM de production|production VMs")}
          </h3>
          <div className="units" aria-hidden="true">
            {p.production.flatMap((n, i) =>
              Array.from({ length: n }, (_, j) => (
                <i
                  key={i + "-" + j}
                  style={{
                    background: ["var(--accent)", "#fc661d", "#118478"][i],
                  }}
                />
              )),
            )}
          </div>
          <div className="prodkey">
            {p.production.map((n, i) => (
              <b key={i}>
                {n} · {["PowerEdge", "OptiPlex", "ASUS"][i]}
              </b>
            ))}
          </div>
          <p>{t(p.ops[0])}</p>
          <a href="#prod">{t("Répartition en 3D ↑|View in 3D ↑")}</a>
        </div>
        <div>
          <h3>{t("Du réseau aux services|From network to services")}</h3>
          {p.ops.slice(1).map((l) => (
            <p key={l}>{t(l)}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
function Slides({ en }: { en: boolean }) {
  const t = tr(en);
  const file = base + (en ? "/presentation-en.html" : "/presentation.html");
  return (
    <>
      <a className="pill start-show" href={file}>
        {t("Mode présentation|Presentation mode")}
      </a>
      <a href={file} download>
        {t("Diaporama hors ligne ↓|Offline slides ↓")}
      </a>
    </>
  );
}
export function Home({ p, en }: { p: Profile; en: boolean }) {
  const t = tr(en);
  return (
    <Frame
      p={p}
      en={en}
      url={home(en)}
      alt={home(!en)}
      title={p.name + " · " + t("Systèmes et réseaux|Systems and networks")}
      desc={t(p.introduction.role) + ". " + t(p.introduction.text)}
    >
      <Introduction p={p} en={en} />
      <Journey p={p} en={en}>
        <div className="actions">
          <a href={base + (en ? "/resume.html" : "/cv.html")}>
            {t("Consulter mon CV|View my résumé")}
          </a>
          <Slides en={en} />
        </div>
      </Journey>
      <Projects list={p.projects} en={en} groups={p.skillGroups} />
      <Story p={p} en={en} />
      <Tour en={en} production={p.production} chapters={p.chapters} />
      <Infra p={p} en={en} />
      <Enterprise p={p} en={en} />
      <Security p={p} en={en} />
      <Journal p={p} en={en} />
    </Frame>
  );
}
