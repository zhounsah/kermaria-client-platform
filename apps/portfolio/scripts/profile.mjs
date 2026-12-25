import ts from "typescript";
import { resolve } from "node:path";
import { readFileSync, realpathSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";

// The DEV installer checks this flag before accepting an export. An explicit
// path can still refer to the sample, including through a link or a copy.
export function readBuildProfile(source) {
  const sample = resolve("example");
  const folder = resolve(source || sample);
  const readProfile = (dir) =>
    JSON.parse(
      readFileSync(resolve(dir, "profile.json"), "utf8").replace(/^\uFEFF/, ""),
    );
  const profile = readProfile(folder);
  const example =
    realpathSync(folder) === realpathSync(sample) ||
    isDeepStrictEqual(profile, readProfile(sample));
  return { folder, profile, example };
}

// Check the input against the same types used by the pages. Keep the candidate
// in memory and report only line numbers and codes, never personal field values.
function checkShape(profile) {
  const virtual = resolve("portfolio-input.virtual.ts");
  const text =
    'import type { Profile, Article } from "./lib/model";\n' +
    "const input = " +
    JSON.stringify(profile, null, 2) +
    ' satisfies Omit<Profile, "articles"> & { articles?: Article[] };';
  const options = {
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    target: ts.ScriptTarget.ESNext,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    types: ["node"],
  };
  const host = ts.createCompilerHost(options);
  const get = host.getSourceFile.bind(host);
  host.getSourceFile = (name, ...args) =>
    resolve(name) === virtual
      ? ts.createSourceFile(name, text, options.target, true)
      : get(name, ...args);
  const program = ts.createProgram([virtual], options, host);
  const file = program.getSourceFile(virtual);
  if (!file) throw Error("Missing profile check");
  const problems = [
    ...program.getSyntacticDiagnostics(file),
    ...program.getSemanticDiagnostics(file),
  ];
  if (problems.length)
    throw Error(
      "Profile mismatch at " +
        problems
          .slice(0, 8)
          .map(
            (d) =>
              "line " +
              file.getLineAndCharacterOfPosition(d.start || 0).line +
              " (TS" +
              d.code +
              ")",
          )
          .join(", "),
    );
}

export function inspectProfile(profile) {
  checkShape(profile);
  if (
    profile.chapters.length !== 12 ||
    profile.chapters.some(
      (c, i) =>
        c.length !== 7 ||
        typeof c[0] !== "number" ||
        c[0] < 0 ||
        c[0] >= 117 ||
        (!i ? c[0] !== 0 : c[0] <= profile.chapters[i - 1][0]) ||
        c.slice(1).some((l) => typeof l !== "string"),
    )
  )
    throw Error("Invalid 3D chapters");
  if (
    profile.resume &&
    (!profile.training ||
      !profile.education ||
      !profile.experiences?.length ||
      !profile.enterprise)
  )
    throw Error("Incomplete résumé sources");
  if (profile.portrait && profile.portrait.interests.length !== 3)
    throw Error("Expected three illustrated interests");
  if (profile.training && !profile.training.blocks.length)
    throw Error("Missing course blocks");
  const pages = profile.projects.map((p) => p.id);
  if (!pages.length || pages.length !== new Set(pages).size)
    throw Error("Duplicate or empty project collection");
  for (const experience of profile.experiences || []) {
    if (experience.project && !pages.includes(experience.project))
      throw Error("Unknown experience project");
  }
  const chapters = [
    "story",
    "projects",
    "watch",
    "skills",
    "infra",
    "path",
    "contact",
    "tour",
    "about",
    "zit",
    "baies",
    "stockage",
    "eclate",
    "prod",
    "cpu",
    "raid",
    "facade",
    "memoire",
  ];
  if (profile.training) chapters.push("formation");
  if (profile.portrait) chapters.push("future");
  if (profile.security) chapters.push("cyber");
  if (profile.photos.length) chapters.push("photos");
  if (profile.experiences?.length) chapters.push("experience");
  for (const project of profile.projects) {
    if (
      project.relatedCase &&
      (!pages.includes(project.relatedCase) ||
        project.id === project.relatedCase)
    )
      throw Error("Invalid related case");
    if (
      project.studio &&
      ![project.studio.amd, project.studio.intel, project.studio.network].every(
        (cost) => Number.isSafeInteger(cost) && cost > 0,
      )
    )
      throw Error("Studio estimates must be positive whole cents");
    if (project.link && !chapters.includes(project.link))
      throw Error("Unknown case anchor");
    if (project.walkthrough && !project.walkthrough.steps.length)
      throw Error("Empty diagram");
    if (!project.study) continue;
    if (project.study.rows.length === 0)
      throw Error("Missing project evidence");
    for (const field of [
      project.lead,
      project.work,
      project.role,
      project.result,
      project.study.context,
      project.study.lesson,
      project.study.decision,
    ]) {
      if (
        field.split("|").length !== 2 ||
        field.split("|").some((v) => !v.trim())
      )
        throw Error("Incomplete translation for " + project.id);
    }
  }
  // This is a last-resort check. Editorial review of content and pictures is still required.
  const input = JSON.stringify(profile);
  if (
    /(?:[a-z]+-srv-\d+\b|(?:^|[^0-9])(?:192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d+\.\d+|\b10\.\d+\.\d+\.\d+|\b127\.0\.0\.1|\blocalhost\b|[a-z]:\\\\\\\\(?:Users|Pictures|Documents)\\\\|-----BEGIN [^"]*PRIVATE KEY|\b(?:SERVICE_AUTH_TOKEN|SQL_PASSWORD|PAYPAL_CLIENT_SECRET)\b)/i.test(
      input,
    )
  )
    throw Error("Private reference in portfolio input");
}
