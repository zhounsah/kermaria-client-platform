// Private rehearsal kit. Deliberately separate from the public build.
import fs from "node:fs";
import path from "node:path";
import { readSituations } from "./situations.mjs";
const [questions, destination, evidenceFile, practiceFile] =
  process.argv.slice(2);
if (!questions || !destination)
  throw Error("Provide a private question bank and output directory");
for (const item of [
  questions,
  destination,
  ...(evidenceFile ? [evidenceFile] : []),
  ...(practiceFile ? [practiceFile] : []),
]) {
  const relative = path.relative(
    fs.realpathSync("../.."),
    fs.realpathSync(item),
  );
  if (!relative.startsWith(".." + path.sep) && !path.isAbsolute(relative))
    throw Error("Keep private files outside the checkout");
}
const p = JSON.parse(
  fs.readFileSync(
    path.join(process.env.PORTFOLIO_CONTENT || "generated", "profile.json"),
    "utf8",
  ),
);
const tr = (s) => s.split("|")[0];
const bank = fs.readFileSync(questions, "utf8").trim().split(/\r?\n/);
const names = Object.fromEntries(
  p.e5.groups.flatMap(([, rows], i) =>
    rows.map((n, j) => ["CDEFGH"[i] + (j + 1), tr(n)]),
  ),
);
const resources = evidenceFile
  ? JSON.parse(fs.readFileSync(evidenceFile, "utf8"))
  : {};
const seen = new Set();
if (bank.length !== p.e5.cases.length * 9)
  throw Error("Expected 8 questions per case");
const cases = p.e5.cases.map((c, index) => {
  const project = p.projects.find((v) => v.id === c.id);
  const topic = c.subject || project;
  const start = bank.indexOf(c.id);
  if (start < 0 || start % 9 !== 0)
    throw Error("Missing questions for " + c.id);
  const facts = [
    c.subject?.context || project.study.context,
    c.subject?.action || project.role,
    c.validation,
    c.review,
  ];
  const prompts = bank.slice(start + 1, start + 9).map((line, i) => {
    const [q, a] = line.split("|");
    if (!q || seen.has(q) || (!a && !facts[i]))
      throw Error("Duplicate or missing question for " + c.id);
    seen.add(q);
    return {
      id: c.id + "-" + i,
      q,
      a: a || tr(facts[i]),
      level: [0, 0, 1, 1, 2, 2, 1, 2][i],
      mode: i < 4 ? "base" : i < 6 ? "tech" : "job",
    };
  });
  return {
    resources: resources[c.id] || null,
    id: c.id,
    n: index + 1,
    title: tr(topic.title),
    role: tr(c.mode),
    org: tr(c.org),
    units: project?.context?.units || ["E5"],
    year: c.workplaceYear,
    period: c.periodLabel ? tr(c.periodLabel) : c.start + " – " + c.end,
    matches: c.matches.map(([id, n, k]) => ({ id, why: tr(n), k })),
    pending: c.pending ? tr(c.pending) : "",
    jury: !!c.jury,
    proofs: c.productions.map((t, i) => ({
      name: tr(t),
      body: tr(c.proofs[i]),
      type: c.proofTypes?.[i] || "summary",
    })),
    prompts,
  };
});
if (
  seen.size !== p.e5.cases.length * 8 ||
  Object.keys(resources).some((id) => !cases.some((c) => c.id === id))
)
  throw Error("Check exercise bank");
if (practiceFile) {
  const scenarios = readSituations(
    process.env.PORTFOLIO_CONTENT || "generated",
    p,
  );
  const extra = JSON.parse(
    fs.readFileSync(practiceFile, "utf8").replace(/^\uFEFF/, ""),
  );
  if (!scenarios.length || !Array.isArray(extra) || extra.length !== 40)
    throw Error("Expected four practice scenarios and forty questions");
  for (const s of scenarios) {
    const rows = extra.filter((q) => q.caseId === s.id);
    if (rows.length !== 10 || new Set(rows.map((q) => q.level)).size !== 3)
      throw Error("Check practice coverage for " + s.id);
    const id = "lab-" + s.id;
    const prompts = rows.map(({ q, answer, hint, trap, level }, i) => {
      if (
        ![q, answer, hint, trap].every(
          (x) => typeof x === "string" && x.trim(),
        ) ||
        ![1, 2, 3].includes(level) ||
        seen.has(q)
      )
        throw Error("Check practice prompt " + s.id + " " + i);
      seen.add(q);
      return {
        id: id + "-" + i,
        q,
        a: answer,
        hint,
        trap,
        level: level - 1,
        mode: "tech",
      };
    });
    cases.push({
      id,
      n: cases.length + 1,
      unit: s.unit,
      title: s.unit + " · " + tr(s.title),
      role: "Exercice proposé",
      org: "Laboratoire",
      units: [s.unit],
      period: "Entraînement",
      matches: [],
      jury: false,
      context: tr(s.lead),
      limit: tr(s.limit),
      resources: {
        tip: tr(s.role) + " " + tr(s.observed),
        status: tr(s.limit),
      },
      proofs: s.steps.map((step) => ({
        name: tr(step.title),
        body: [step.action, step.check, step.stop].map(tr).join(" "),
        type: "exercise",
      })),
      prompts,
    });
  }
}
const template = fs.readFileSync("scripts/rehearsal.html", "utf8");
const html = template.replace("__PRIVATE_BANK__", () =>
  JSON.stringify({ cases, names }).replaceAll("<", "\\u003c"),
);
fs.writeFileSync(
  path.join(
    destination,
    practiceFile ? "Oral-SISR-prive.html" : "Oral-E5-prive.html",
  ),
  html,
);
console.log(cases.length, "records", seen.size, "questions");
