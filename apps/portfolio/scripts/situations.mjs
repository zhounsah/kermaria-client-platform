import { existsSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
const entries = [
  ["systemes", "E6"],
  ["multisite", "E6"],
  ["identites", "E7"],
  ["patrimoine", "E7"],
];
const fields = ["title", "lead", "context", "role", "observed", "limit"];
function requireCondition(ok, reason) {
  if (!ok) throw Error("Invalid practice case: " + reason);
}
function shape(obj, keys) {
  requireCondition(
    obj &&
      typeof obj === "object" &&
      !Array.isArray(obj) &&
      Object.keys(obj).sort().join("|") === [...keys].sort().join("|"),
    "fields",
  );
}
function bilingual(s) {
  requireCondition(
    typeof s === "string" &&
      s.split("|").length === 2 &&
      s.split("|").every((x) => x.trim().length > 0),
    "translation",
  );
  requireCondition(
    !/(?:https?:|file:|[\\<>@]|\b[A-Z]+-SRV-\d+|\b(?:\d+\.){3}\d+|\.home\.bzh|localhost|[\x00-\x1F])/i.test(
      s,
    ),
    "private or unsupported content",
  );
}
export function readSituations(folder, p) {
  const source = join(folder, "situations.json");
  if (!existsSync(source)) return [];
  const data = JSON.parse(readFileSync(source, "utf8").replace(/^\uFEFF/, ""));
  requireCondition(
    Array.isArray(data) && data.length === entries.length,
    "count",
  );
  for (const [i, d] of data.entries()) {
    shape(d, ["id", "unit", ...fields, "projects", "steps", "questions"]);
    const [id, unit] = entries[i];
    requireCondition(
      d.id === id &&
        d.unit === unit &&
        p.training?.blocks.some((b) => b.key === unit),
      "id or unit",
    );
    fields.forEach((key) => bilingual(d[key]));
    requireCondition(
      Array.isArray(d.projects) &&
        d.projects.length >= 3 &&
        d.projects.length <= 5 &&
        new Set(d.projects).size === d.projects.length &&
        d.projects.every((key) => p.projects.some((x) => x.id === key)),
      "project links",
    );
    for (const [list, keys] of [
      [d.steps, ["title", "action", "check", "stop"]],
      [d.questions, ["q", "a"]],
    ]) {
      requireCondition(Array.isArray(list) && list.length === 4, "item count");
      for (const row of list) {
        shape(row, keys);
        keys.forEach((k) => bilingual(row[k]));
      }
      requireCondition(
        [0, 1].every(
          (lang) =>
            new Set(
              list.map((row) =>
                row[keys[0]].split("|")[lang].trim().toLowerCase(),
              ),
            ).size === list.length,
        ),
        "duplicate",
      );
    }
  }
  return data;
}
export function attachSituations(p, situations) {
  for (const b of p.training?.blocks || []) {
    const relevant = situations.filter((s) => s.unit === b.key);
    delete b.practice;
    if (relevant.length)
      b.practice = relevant.map(({ id, title }) => ({ id, title }));
  }
}
export function writeSituations(p, situations, target) {
  const labels = Object.fromEntries(
    [...new Set(situations.flatMap((s) => s.projects))].map((id) => [
      id,
      p.projects.find((x) => x.id === id).title,
    ]),
  );
  for (const lang of ["fr", "en"]) {
    const filename = join(target, "situations-" + lang + ".html");
    if (!situations.length) {
      rmSync(filename, { force: true });
      continue;
    }
    const template = readFileSync("scripts/situations.html", "utf8");
    requireCondition(
      template.split("__DATA__").length === 2,
      "one placeholder",
    );
    const data = JSON.stringify({ lang, situations, labels }).replaceAll(
      "<",
      "\\u003c",
    );
    writeFileSync(
      filename,
      template
        .replace('<html lang="fr">', '<html lang="' + lang + '">')
        .replace("__DATA__", () => data),
    );
  }
}
