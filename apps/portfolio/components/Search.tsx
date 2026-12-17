import { useEffect, useRef, useState } from "react";
import { base, fold, tr } from "../lib/model";
type Result = {
  aliases?: string;
  category: string;
  title: string;
  terms: string;
  path: string;
};
export function Search({ en }: { en: boolean }) {
  const t = tr(en);
  const modal = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [query, filter] = useState("");
  const [entries, save] = useState<Result[]>([]);
  const [error, setError] = useState(false);
  const pending = useRef(false);
  async function open() {
    if (!modal.current?.open) modal.current?.showModal();
    field.current?.focus();
    if (entries.length || pending.current) return;
    pending.current = true;
    setError(false);
    try {
      const response = await fetch(
        base + "/bundle/search-" + (en ? "en" : "fr") + ".json",
        { credentials: "omit" },
      );
      if (!response.ok) throw Error("Search index");
      const items: Result[] = await response.json();
      if (
        !Array.isArray(items) ||
        !items.length ||
        items.some(
          (x) =>
            !/^([a-z0-9-]+\/)?[a-z0-9-]+\.html(\?bloc=E[567])?(#[a-z0-9-]+)?$/.test(
              x.path,
            ),
        )
      )
        throw Error("Search target");
      save(items);
    } catch {
      setError(true);
    } finally {
      pending.current = false;
    }
  }
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        e.key !== "/" ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        document.querySelector("dialog[open]")
      )
        return;
      if (
        (e.target as HTMLElement)?.closest(
          "input,textarea,select,[contenteditable=true]",
        )
      )
        return;
      e.preventDefault();
      trigger.current?.click();
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  const terms = fold(query).trim().split(/\s+/).filter(Boolean);
  const found = entries.filter((item) =>
    terms.every((term) =>
      fold([item.title, item.category, item.terms].join(" ")).includes(term),
    ),
  );
  const score = (item: Result) => {
    const needle = terms.join(" "),
      title = fold(item.title);
    if (title.startsWith(needle)) return 4;
    if (title.includes(needle)) return 3;
    if (
      fold(item.aliases || "")
        .split(/\s+/)
        .includes(needle)
    )
      return 2;
    return 0;
  };
  const sorted = terms.length
    ? [...found].sort((a, b) => score(b) - score(a))
    : found;
  return (
    <>
      <button
        id="find"
        aria-label={t("Rechercher dans le portfolio|Search the portfolio")}
        aria-haspopup="dialog"
        type="button"
        ref={trigger}
        title={t("Rechercher (touche /)|Search (press /)")}
        onClick={open}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="10" cy="10" r="7" />
          <path d="M15 15l7 7" />
        </svg>
      </button>
      <dialog
        id="finder"
        ref={modal}
        aria-labelledby="finder-title"
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close();
        }}
        onClose={() => filter("")}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            modal.current?.close();
            return;
          }
          const active = document.activeElement;
          const links = Array.from(modal.current?.querySelectorAll("a") || []);
          if (!links.length) return;
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            const i =
              links.findIndex((el) => el === active) +
              (e.key === "ArrowDown" ? 1 : -1);
            if (i < 0) field.current?.focus();
            else links[Math.min(i, links.length - 1)].focus();
          }
          if (e.key === "Enter" && active === field.current) {
            e.preventDefault();
            links[0].click();
          }
        }}
      >
        <div className="finder-inner">
          <div>
            <h2 id="finder-title">{t("Rechercher|Search")}</h2>
            <button
              aria-label={t("Fermer|Close")}
              onClick={() => modal.current?.close()}
            >
              ×
            </button>
          </div>
          <input
            ref={field}
            type="search"
            aria-label={t("Mot-clé|Keyword")}
            value={query}
            onChange={(e) => filter(e.target.value)}
            placeholder={t(
              "Formation, projet, technologie…|Course, project, technology…",
            )}
            name="portfolio-search"
            maxLength={70}
            autoComplete="off"
          />
          {error ? (
            <button onClick={open}>
              {t("Index indisponible. Réessayer|Index unavailable. Try again")}
            </button>
          ) : (
            <>
              <p role="status">
                {!entries.length
                  ? t("Chargement…|Loading…")
                  : !sorted.length
                    ? t(
                        "Aucun résultat. Essaie un autre terme.|No results. Try another term.",
                      )
                    : t("Résultats|Results") + " · " + sorted.length}
              </p>
              <div className="hits">
                {sorted.map((item) => (
                  <a
                    key={item.path + item.title}
                    onClick={() => modal.current?.close()}
                    href={base + "/" + item.path}
                  >
                    <span>{item.title}</span>
                    <small>{item.category}</small>
                  </a>
                ))}
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
