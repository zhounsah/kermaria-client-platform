import { existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const kinds = {
  plan: "Étude ou plan|Study or plan",
  test: "Compte rendu d’essai|Test report",
  note: "Documentation",
  record: "Relevé|Record",
  account: "Témoignage personnel|Personal account",
  mixed: "Procédure et témoignage|Procedure and account",
  public: "Production consultable|Public work",
  summary: "Synthèse|Summary",
};
function evidenceProfile(p) {
  return p.e5.cases.map((c) => {
    const units = p.projects.find((x) => x.id === c.id)?.context?.units || [
      "E5",
    ];
    const parts = c.productions.map((title, i) => {
      const type = c.proofTypes?.[i] ?? "summary";
      if (!Object.hasOwn(kinds, type)) throw Error("Unknown evidence type");
      const links = c.evidenceLinks?.[i] || [];
      for (const href of links)
        for (const path of href.split("|")) {
          if (
            !/^(?:\.\.\/(?:[a-z-]+\/)?[a-z0-9-]+\.html(?:#[a-z0-9-]+)?|https:\/\/zacharyhounsa\.ovh\/conducteur\.pdf)$/.test(
              path,
            )
          )
            throw Error("Invalid evidence link");
        }
      return {
        title,
        type,
        links,
        codes: c.matches.filter((m) => m[2] === i + 1).map((m) => m[0]),
      };
    });
    if (
      [c.evidenceLinks, c.proofTypes].some(
        (a) => a && a.length !== parts.length,
      )
    )
      throw Error("Unmatched proof metadata");
    return { id: c.id, units, parts };
  });
}
function renderDossier(p, en, css, jury) {
  const { groups, cases } = p.e5;
  const letters = "CDEFGH";
  const tr = (v) => v.split("|")[+en] || v.split("|")[0];
  const escape = (s) =>
    s
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  const t = (v) => escape(tr(v));
  const period = (c) =>
    c.periodLabel
      ? t(c.periodLabel)
      : en
        ? c.start + " – " + c.end
        : "Du " + c.start + " au " + c.end;
  if (
    groups.length !== 6 ||
    groups.some(([, items], i) => items.length !== [6, 3, 3, 3, 3, 4][i]) ||
    !cases.length ||
    new Set(cases.map((c) => c.id)).size !== cases.length
  )
    throw Error("E5 structure");
  const entries = cases.map((c) => {
    const item = c.subject
      ? {
          title: c.subject.title,
          study: { context: c.subject.context, decision: "" },
          role: "",
          work: c.subject.action,
          context: { units: ["E5"] },
        }
      : p.projects.find((pr) => pr.id === c.id);
    if (
      !item?.study ||
      !/^[a-z0-9-]+$/.test(c.id) ||
      (!c.periodLabel?.trim() && (!c.start || !c.end)) ||
      c.proofs.length !== c.productions.length ||
      (c.subject && !["watch", "future"].includes(c.subject.anchor)) ||
      !item.context?.units.includes("E5") ||
      (c.workplaceYear !== undefined && ![1, 2].includes(c.workplaceYear)) ||
      (c.matches.length ? c.pending !== undefined : !c.pending?.trim()) ||
      !c.productions.length
    )
      throw Error("E5 case");
    for (const [code, description, proof] of c.matches) {
      if (
        !/^[C-H][1-6]$/.test(code) ||
        !groups[letters.indexOf(code[0])][1][+code[1] - 1] ||
        !Number.isInteger(proof) ||
        !c.productions[proof - 1] ||
        !description.trim()
      )
        throw Error("E5 evidence");
    }
    return { ...c, item };
  });
  const heading = t("Mes réalisations E5|My E5 projects");
  const list = groups
    .map(
      ([group], i) => `<div><b>${letters[i]}</b><span>${t(group)}</span></div>`,
    )
    .join("");

  const reference = groups
    .map(
      ([group, skills], i) =>
        `<section><h2>${letters[i]} · ${t(group)}</h2><ol>${skills
          .map((s, j) => {
            const key = letters[i] + (j + 1);
            const related = entries.filter((c) =>
              c.matches.some((m) => m[0] === key),
            );
            return `<li>${t(s)}<div>${related.map((c) => `<a href="#${c.id}">${t(c.item.title)}</a>`).join(" ") || t("À documenter|Evidence pending")}</div></li>`;
          })
          .join("")}</ol></section>`,
    )
    .join("");
  const nav = `<header><nav><a href="#summary">ZHH / E5</a><a href="../${en ? "en" : "index"}.html#formation">${t("Portfolio")}</a><a id="language" href="e5-${en ? "fr" : "en"}.html" hreflang="${en ? "fr" : "en"}">${en ? "FR" : "EN"}</a><a href="e5-${en ? "en" : "fr"}.pdf" download>PDF ↓</a></nav></header>`;
  const cohortNames = [
    "Formation et autres projets|Training and other projects",
    "Entreprise · première année|Workplace · year one",
    "Entreprise · deuxième année|Workplace · year two",
  ];
  const tables = cohortNames
    .map((name, year) => {
      const items = entries.filter((c) => (c.workplaceYear ?? 0) === year);
      if (!items.length) return "";
      return ` <table data-year="${year}"><caption>${t(name)}</caption><thead><tr><th scope="col">${t("Réalisation et période|Project and period")}</th>${groups.map(([name], i) => `<th scope="col" aria-label="${letters[i]} · ${t(name)}">${letters[i]}</th>`).join("")}</tr></thead><tbody>${items.map((c) => `<tr><th scope="row"><a href="#${c.id}">${t(c.item.title)} ↓</a><span class="dates">${year ? "" : t(c.org) + " · "}${period(c)}</span></th>${[...letters].map((k) => (c.matches.some(([code]) => code.startsWith(k)) ? `<td class="marked" aria-label="${t("Proposée|Proposed")}">✓</td>` : "<td>–</td>")).join("")}</tr>`).join("")}</tbody></table>`;
    })
    .join("");
  const meta = evidenceProfile(p);
  const detail = (c, x, n) => {
    const part = meta.find((i) => i.id === c.id).parts[n];
    const links = part.links
      .map(
        (href, j) =>
          `<a href="${t(href)}">${t("Consulter|Open")} ${part.links.length > 1 ? j + 1 : ""} ↗</a>`,
      )
      .join(" ");
    return `<li><details data-kind="${part.type}" data-codes="${part.codes.join(" ")}" id="${c.id}-p${n + 1}"><summary>${t(x)}<small>${t(kinds[part.type])}</small></summary><p>${t(c.proofs[n])}</p>${links}</details><span>${t(x)}</span></li>`;
  };
  const filters = `<section class="e-index" id="pieces">
  <h2>${t("Retrouver une pièce|Find evidence")}</h2>
  <p>${t("Les fiches distinguent les comptes rendus, les documents et mes observations. Le filtre jury signale les fiches disposant d’un extrait chiffré.|Records distinguish reports, documents and personal observations. The jury filter identifies cases with an encrypted extract.")}</p>
  <div class="e-fields">
  <label>${t("Rechercher|Search")}<input type="search" id="e-q" maxlength="90" placeholder="Veeam, Kerberos…"></label>
  <label>${t("Compétence|Skill")}<select id="e-code"><option value="">${t("Toutes|All")}</option>${groups.map(([, ss], i) => ss.map((s, j) => `<option value="${letters[i]}${j + 1}">${letters[i]}${j + 1} · ${t(s)}</option>`).join("")).join("")}</select></label>
  <label>${t("Nature|Type")}<select id="e-type"><option value="">${t("Toutes|All")}</option>${Object.entries(
    kinds,
  )
    .filter(([id]) => meta.some((m) => m.parts.some((r) => r.type === id)))
    .map(([id, k]) => `<option value="${id}">${t(k)}</option>`)
    .join("")}</select></label>
  <label>${t("Accès|Access")}<select id="e-a"><option value="">${t("Tout|All")}</option><option value="jury">${t("Fiche avec extrait jury|Record with jury extract")}</option><option value="public">${t("Lien public|Public link")}</option><option value="pending">${t("Fiche en attente|Pending record")}</option></select></label>
  </div>
  <div class="e-actions"><span role="status" id="e-stats"></span><button type="button" id="e-clear">${t("Réinitialiser|Reset")}</button></div>
  <div class="e-results" tabindex="0" role="region" aria-label="${t("Liste des pièces|Evidence list")}"></div></section>`;
  const summary = `<section class="page" id="summary"><div class="tag">${t(p.name)} · ${t(p.training.school)} · ${t(p.training.course)} · ${t(p.training.cohort)}</div><h1>${heading}</h1>
 <p>${t("Chaque fiche précise mon rôle, les résultats observés et les limites des vérifications.|Each record describes my role, observed results and the limits of the checks.")}</p>
 <div class="progress"><a class="e-jump" href="#pieces">${t("Index des pièces ↓|Evidence index ↓")}</a><div><b>${entries.length}</b> ${t("réalisations documentées|documented projects")}</div>${jury ? '<a class="jury" href="jury.html">' + t("Espace jury|Jury area") + " ↗</a>" : ""}</div><div class="legend">${list}</div>
 ${tables}
 <p>${t("Les périodes situent les travaux sans mesurer le temps passé.|Dates indicate when the work took place, not time spent.")}</p><p>${t("Colonnes de l’annexe 6. Les coches indiquent les rapprochements proposés. Un tiret signifie qu’aucun lien n’est retenu.|Annex 6 columns. A tick marks a proposed match. A dash means no match is claimed.")}</p>
 <div class="note">
 ${[1, 2].map((year) => (entries.some((c) => c.workplaceYear === year) ? "" : `<p><b>${t(cohortNames[year])}</b> — ${t("Aucune fiche pour le moment.|No records yet.")}</p>`)).join("")}
 <p>${t("Document de travail fondé sur le modèle de la session 2026. La version applicable à ma promotion reste à confirmer.|Working draft based on the 2026 template. My cohort’s version is yet to be confirmed.")}</p></div>
 <details id="reference"><summary>${t("Consulter les 22 sous-compétences de l’annexe|View all 22 subskills")}</summary>${reference}</details>${filters}</section>`;
  const sections = [
    "Contexte et objectifs|Context and objectives",
    "Environnement technique|Technical environment",
    "Réalisation|Implementation",
    "Tests et validation|Testing and validation",
    "Productions associées|Supporting material",
    "Compétences mobilisées|Competencies used",
    "Bilan personnel|Personal reflection",
  ];
  const records = entries
    .map((c, i) => {
      let { item } = c;
      const parts = [
        `<p>${t(item.study.context)}</p>`,
        `<p>${t(c.tools)}</p>`,
        `<p>${t(item.role)} ${t(item.work)}</p><p>${t(item.study.decision)}</p>`,
        `<p>${t(c.validation)}</p>`,
        `<p class="extract-hint">${t("Ouvre un intitulé pour consulter la synthèse de la pièce.|Open a title to read a summary of the supporting item.")}</p><ol class="proof">${c.productions.map((x, n) => detail(c, x, n)).join("")}</ol>`,
        c.pending
          ? `<p class="pending">${t(c.pending)}</p>`
          : c.matches
              .map(([code, explanation, proof]) => {
                const [main, subs] = groups[letters.indexOf(code[0])];
                return `<div class="match"><small>${code[0]} · ${t(main)}</small><strong>${t(subs[+code[1] - 1])}</strong><p>${t(explanation)}</p><p><b>${t("Pièce|Item")} ${proof}</b> · <a href="#${c.id}-p${proof}" class="proof-link">${t(c.productions[proof - 1])}</a></p></div>`;
              })
              .join(""),
        `<p>${t(c.review)}</p>`,
      ];
      return `<article class="page" id="${c.id}"><div class="tag">E5 / ${String(i + 1).padStart(2, "0")} · ${t(p.name)}</div><h2>${t(item.title)}</h2>
 <div class="meta"><div><b>${t("Cadre|Setting")}</b>${t(c.setting)}</div><div><b>${t("Organisation")}</b>${t(c.org)}</div><div><b>${t("Période|Period")}</b>${period(c)}</div><div><b>${t("Modalité|Format")}</b>${t(c.mode)}</div></div><p class="basis">${t(c.basis)}</p>
 ${parts.map((part, n) => `<div class="block"><h3><span>0${n + 1}</span>${t(sections[n])}</h3>${part}</div>`).join("")}
 <div class="actions">${jury && c.jury ? `<a class="jury" href="jury.html#${c.id}">${t("Extrait réservé au jury|Jury extract (French)")} ↗</a>` : ""}<a href="#pieces">↑ ${t("Pièces|Evidence")}</a><a href="#summary">↑ ${t("Tableau de synthèse|Overview")}</a><a href="${c.subject ? `../${en ? "en" : "index"}.html#${c.subject.anchor}` : `../${en ? "en" : "fr"}/${c.id}.html`}">${t("Voir la réalisation|View project")} ↗</a></div></article>`;
    })
    .join("");
  return `<!DOCTYPE html><html lang="${en ? "en" : "fr"}"><head><meta charset="utf-8"><link rel="icon" href="../zhh.svg"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>E5 · ${heading} · ${t(p.name)}</title><style>${css}</style></head><body>${nav}<main>${summary}${records}</main><script>
${readFileSync("scripts/evidence.js.txt", "utf8")}
</script></body></html>`;
}
export function generateDossier(profile, folder, content) {
  if (!profile.e5) return;
  const encrypted = join(content, "jury.enc");
  const jury = existsSync(encrypted);
  if (jury) {
    const ciphertext = readFileSync(encrypted, "ascii").trim();
    if (!/^[a-zA-Z0-9+/]{64,}={0,2}$/.test(ciphertext))
      throw Error("Invalid jury payload");
    const script = readFileSync("scripts/unlock.js.txt", "utf8")
      .replaceAll("\r", "")
      .replace("__ENCRYPTED__", ciphertext)
      .replace("__EVIDENCE__", () =>
        JSON.stringify(
          evidenceProfile(profile).map(({ id, units, parts }) => ({
            id,
            units,
            codes: [...new Set(parts.flatMap((p) => p.codes))],
          })),
        ).replaceAll("<", "\\u003c"),
      );
    const digest = createHash("sha256").update(script).digest("base64");
    writeFileSync(
      join(folder, "jury.html"),
      readFileSync("scripts/jury.html", "utf8")
        .replace("__HASH__", digest)
        .replace("__SCRIPT__", () => script),
    );
  }
  const css = readFileSync("styles/e5.css", "utf8");
  for (const en of [false, true])
    writeFileSync(
      join(folder, en ? "e5-en.html" : "e5-fr.html"),
      renderDossier(profile, en, css, jury),
    );
}
