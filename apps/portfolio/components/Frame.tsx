import { Search } from "./Search";
import Head from "next/head";
import { useEffect, useState, useRef, type ReactNode } from "react";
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

  const [pinned, pin] = useState(false);
  const [current, active] = useState(url === home(en) ? "about" : "");
  const menu = useRef<HTMLDialogElement>(null);
  const isHome = url === home(en);
  useEffect(() => {
    const light = matchMedia("(prefers-color-scheme: light)");
    function applyTheme() {
      let manual = null;
      try {
        manual = localStorage.getItem("zhh.theme");
      } catch {
        /* Preferences are optional. */
      }
      const value = manual === null ? light.matches : manual === "light";
      document.body.classList.toggle("dark", !value);
      setDay(value);
    }
    const init = requestAnimationFrame(applyTheme);
    light.addEventListener("change", applyTheme);
    return () => {
      cancelAnimationFrame(init);
      light.removeEventListener("change", applyTheme);
    };
  }, []);
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll("main>section[id],footer#contact"),
    );
    let scheduled = 0;
    function update() {
      scheduled = 0;
      pin(scrollY > 16);
      if (!isHome) return;
      const seen = sections.filter(
        (s) =>
          s.getBoundingClientRect().top <= Math.min(innerHeight * 0.35, 260),
      );
      const here = seen.at(-1)?.id || "about";
      const end =
        Math.ceil(scrollY + innerHeight) >=
        document.documentElement.scrollHeight - 4;
      active(
        end
          ? "contact"
          : here === "future"
            ? "path"
            : here === "infra"
              ? "story"
              : here,
      );
    }
    const onScroll = () => {
      if (!scheduled) scheduled = requestAnimationFrame(update);
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      cancelAnimationFrame(scheduled);
    };
  }, [isHome]);
  const canonical = (s: string) =>
    "https://zacharyhounsa.ovh" +
    s.slice(base.length).replace("/index.html", "/");
  const [expanded, expand] = useState(false);
  useEffect(() => {
    const panel = menu.current;
    if (!expanded || !panel) return;
    if (!panel.open) panel.showModal();
    panel
      .querySelector<HTMLAnchorElement>("#nav a")
      ?.focus({ preventScroll: true });
    const mobile = matchMedia("(max-width: 1060px)");
    const collapse = () => panel.close();
    if (!mobile.matches) collapse();
    mobile.addEventListener("change", collapse);
    return () => mobile.removeEventListener("change", collapse);
  }, [expanded]);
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
  const links = (
    <nav
      aria-label={t("Navigation principale|Main navigation")}
      id="nav"
      data-open={expanded}
    >
      {nav.map(([id, text]) => (
        <a
          key={id}
          aria-current={current === id ? "location" : undefined}
          href={section(id)}
          onClick={() => menu.current?.close()}
        >
          {t(text)}
        </a>
      ))}
      <a href={base + (en ? "/resume.html" : "/cv.html")}>CV</a>
    </nav>
  );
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
        <meta property="og:locale" content={en ? "en_GB" : "fr_FR"} />
        <meta property="og:type" content={isHome ? "website" : "article"} />
        <meta name="theme-color" content={day ? "#f6f7fa" : "#080d18"} />
        <link
          rel="alternate"
          hrefLang="x-default"
          href={canonical(en ? alt : url)}
        />
        {isHome && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Person",
                name: p.name,
                description: desc,
                url: canonical(url),
                sameAs: [p.contact.linkedin, p.contact.github].filter(Boolean),
              }).replaceAll("<", "\\u003c"),
            }}
          />
        )}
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
      <header className="topline" data-pinned={pinned}>
        <a className="logo" href={home(en)} translate="no">
          ZHH
        </a>
        {!expanded && links}
        <dialog
          ref={menu}
          id="menuPanel"
          aria-labelledby="menuHeading"
          onClose={() => expand(false)}
          onClick={(e) => {
            if (e.target === e.currentTarget) e.currentTarget.close();
          }}
        >
          <div className="menuBody">
            <div className="menuTop">
              <strong id="menuHeading">Navigation</strong>
              <button type="button" onClick={() => menu.current?.close()}>
                {t("Fermer|Close")} <span aria-hidden="true">×</span>
              </button>
            </div>
            {expanded && links}
          </div>
        </dialog>
        <aside>
          <Search en={en} />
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
              try {
                localStorage.setItem("zhh.theme", day ? "dark" : "light");
              } catch {
                /* Private browsing. */
              }
              setDay(!day);
            }}
          >
            ◐
          </button>
          <button
            id="menuTrigger"
            aria-controls="menuPanel"
            aria-haspopup="dialog"
            aria-expanded={expanded}
            onClick={() => expand(true)}
          >
            Menu
          </button>
        </aside>
      </header>
      <main id="home">{children}</main>
      <footer id="contact">
        <div className="contact-intro">
          <div className="tag">{t("Contact|Contact")}</div>
          <h2>{t("Parlons de vos projets|Let’s talk about your projects")}</h2>
          <p>
            {t(
              "Une question sur mon parcours, une collaboration ou un besoin informatique ? Le plus simple est de m’écrire.|A question about my background, a collaboration or an IT project? Email is the easiest way to reach me.",
            )}
          </p>
        </div>
        <a href={"mailto:" + p.contact.email}>{p.contact.email}</a>
        {p.contact.tel && (
          <a href={"tel:" + p.contact.tel.replaceAll(" ", "")}>
            {t("Tél. pro|Work phone")} · {p.contact.tel}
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
