import Head from "next/head";
import { useEffect, useState, type ReactNode } from "react";
import {
  home,
  tr,
  base,
  type Profile,
  type PublicIdentity,
} from "../lib/model";
export function Frame({
  p,
  en,
  children,
  url,
  alt,
  title,
  desc,
}: {
  p: Profile | PublicIdentity;
  en: boolean;
  children: ReactNode;
  url: string;
  alt: string;
  title: string;
  desc: string;
}) {
  const t = tr(en),
    [day, setDay] = useState(false);
  useEffect(() => {
    const light = localStorage.getItem("zhh.theme") === "light";
    document.body.classList.toggle("dark", !light);
    if (light) requestAnimationFrame(() => setDay(true));
  }, []);
  const canonical = (s: string) =>
    "https://zacharyhounsa.ovh" +
    s.slice(base.length).replace("/index.html", "/");
  const [expanded, expand] = useState(false);
  const section = (id: string) => (url === home(en) ? "" : home(en)) + "#" + id;
  const nav = [
    ["about", "À propos|About"],
    ["path", "Parcours|Journey"],
    ...(("hasTraining" in p ? p.hasTraining : p.training)
      ? [["formation", "Formation|Studies"]]
      : []),
    ["projects", "Projets|Projects"],
    ["skills", "Compétences|Skills"],
    ["story", "HOME.BZH"],
    ["tour", "3D"],
    ["zit", "Zachary IT"],
    ...(("hasSecurity" in p ? p.hasSecurity : p.security)
      ? [["cyber", "Cyber"]]
      : []),
    ["watch", "Veille|Notes"],
    ["contact", "Contact"],
  ];
  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={desc} />
        <meta
          name="robots"
          content={base ? "noindex,nofollow" : "index,follow"}
        />
        <link rel="icon" href={base + "/zhh.svg"} />
        <link rel="canonical" href={canonical(url)} />
        <link rel="alternate" hrefLang="fr" href={canonical(en ? alt : url)} />
        <link rel="alternate" hrefLang="en" href={canonical(en ? url : alt)} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={desc} />
        <meta property="og:url" content={canonical(url)} />
        <meta
          property="og:image"
          content={canonical(
            base + (en ? "/bundle/intro-en.jpg" : "/bundle/intro-fr.jpg"),
          )}
        />
      </Head>
      <a href="#home" className="skip">
        {t("Aller au contenu|Skip to content")}
      </a>
      <header
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            expand(false);
            document.getElementById("menuTrigger")?.focus();
          }
        }}
      >
        <a className="logo" href={home(en)} translate="no">
          ZHH
        </a>
        <nav id="nav" data-open={expanded}>
          {nav.map(([id, text]) => (
            <a key={id} href={section(id)} onClick={() => expand(false)}>
              {t(text)}
            </a>
          ))}
          <a href={base + (en ? "/resume.html" : "/cv.html")}>CV</a>
        </nav>
        <aside>
          <a
            id="lang"
            href={alt}
            onClick={(e) => {
              e.currentTarget.hash = location.hash;
              e.currentTarget.search = location.search;
            }}
            hrefLang={en ? "fr" : "en"}
          >
            {en ? "EN / fr" : "FR / en"}
          </a>
          <button
            aria-pressed={day}
            id="theme"
            aria-label={t("Thème clair|Light theme")}
            onClick={() => {
              document.body.classList.toggle("dark", day);
              localStorage.setItem("zhh.theme", day ? "dark" : "light");
              setDay(!day);
            }}
          >
            ◐
          </button>
          <button
            id="menuTrigger"
            aria-controls="nav"
            aria-expanded={expanded}
            onClick={() => expand(!expanded)}
          >
            {expanded ? t("Fermer|Close") : "Menu"}
          </button>
        </aside>
      </header>
      <main id="home">{children}</main>
      <footer id="contact">
        <a href={"mailto:" + p.contact.email}>{p.contact.email}</a>
        {p.contact.tel && (
          <a href={"tel:" + p.contact.tel.replaceAll(" ", "")}>
            {p.contact.tel}
          </a>
        )}
        {p.contact.linkedin && <a href={p.contact.linkedin}>LinkedIn ↗</a>}
        {p.contact.github && <a href={p.contact.github}>GitHub ↗</a>}
        <a href={base + (en ? "/resume.html" : "/cv.html")}>
          {t("Mon CV|Résumé")}
        </a>
        <a href={section("home")}>↑ ZHH</a>
      </footer>
    </>
  );
}
