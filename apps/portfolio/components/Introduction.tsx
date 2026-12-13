import { base, tr, type Profile } from "../lib/model";

const icons = {
  projects: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  cv: "M5 3h9l5 5v13H5z M14 3v6h5 M9 13h6 M9 17h4",
  contact: "M2 5h20v14H2z M2 6l10 8L22 6",
  next: "M12 3v17 M5 13l7 7 7-7",
  link: "M5 19 19 5 M6 5h13v13",
};
function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}

export function Introduction({ p, en }: { p: Profile; en: boolean }) {
  const t = tr(en);
  const { name, contact, introduction } = p;
  const [first, ...rest] = name.split(" ");
  return (
    <section id="about" aria-labelledby="identity">
      <div className="personal">
        <div className="identity-meta">
          <span>{t(introduction.school)}</span>
          <span>{t(introduction.region)}</span>
        </div>
        <p className="hello">{t("Bonjour, je suis|Hello, I’m")}</p>
        <h1 id="identity" translate="no">
          {first} <span>{rest.join(" ")}</span>
        </h1>
        <p className="profession">{t(introduction.role)}</p>
        <p className="personal-copy">{t(introduction.text)}</p>
        <div className="personal-actions">
          <a href="#projects">
            <Icon name="projects" />
            {t("Mes projets|My projects")}
          </a>
          <a href={base + (en ? "/resume.html" : "/cv.html")}>
            <Icon name="cv" />
            {t("Voir mon CV|My résumé")}
          </a>
          <a href="#contact">
            <Icon name="contact" />
            {t("Me contacter|Contact me")}
          </a>
        </div>
        <div className="profiles">
          {contact.linkedin && (
            <a href={contact.linkedin}>
              LinkedIn <Icon name="link" />
            </a>
          )}
          {contact.github && (
            <a href={contact.github}>
              GitHub <Icon name="link" />
            </a>
          )}
        </div>
      </div>
      <a className="to-path" href="#path">
        {t("Mon parcours|My journey")}
        <Icon name="next" />
      </a>
    </section>
  );
}
