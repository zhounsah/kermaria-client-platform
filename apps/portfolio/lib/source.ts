import { readFileSync } from "node:fs";
import type { Profile, Article } from "./model";
export const source = () =>
  JSON.parse(readFileSync("generated/profile.json", "utf8")) as Omit<
    Profile,
    "articles"
  > & { articles?: Article[] };

export function homeSource() {
  const p = source();
  const terms = new Map<string, Set<string>>();
  for (const lang of ["fr", "en"]) {
    const index: { path: string; terms: string }[] = JSON.parse(
      readFileSync("public/bundle/search-" + lang + ".json", "utf8"),
    );
    for (const entry of index) {
      if (!entry.path.startsWith(lang + "/")) continue;
      const id = entry.path.slice(3, -5);
      const words = terms.get(id) ?? new Set<string>();
      for (const word of entry.terms.toLowerCase().split(/\s+/))
        words.add(word);
      terms.set(id, words);
    }
  }
  return {
    ...p,
    ...(p.articles
      ? {
          articles: p.articles.map(({ id, track, date, title, intro }) => ({
            id,
            track,
            date,
            title,
            intro,
          })),
        }
      : {}),
    projects: p.projects.map(
      ({
        id,
        title,
        category,
        context,
        lead,
        role,
        skills,
        work,
        result,
        studio,
        topics,
        keywords,
      }) => ({
        id,
        title,
        category,
        ...(context ? { context } : {}),
        ...(keywords ? { keywords } : {}),
        ...(topics ? { topics } : {}),
        searchText: [...(terms.get(id) || [])].join(" "),
        ...(studio ? { studio } : {}),
        lead,
        role,
        skills,
        work,
        result,
      }),
    ),
  };
}
export function cvSource() {
  const p = source();
  return {
    name: p.name,
    contact: p.contact,
    hasTraining: !!p.training,
    hasSecurity: !!p.security,
    career: p.career,
    date: p.date,
    ...(p.resume && p.training && p.education && p.experiences && p.enterprise
      ? {
          resume: {
            ...p.resume,
            school: p.training.school,
            campus: p.training.campus,
            cohort: p.training.cohort,
            education: p.education,
            experiences: p.experiences,
            brandName: p.enterprise.title,
            brandDate: p.enterprise.since,
            cases: p.resume.cases.map(([id, text]) => ({
              id,
              text,
              title: p.projects.find((project) => project.id === id)!.title,
            })),
          },
        }
      : {}),
    matrix: p.projects.map(({ id, title, context, skills }) => ({
      id,
      title,
      skills,
      ...(context ? { context } : {}),
    })),
    description: p.bio[0],
    intro: p.cvIntro ?? String(p.chapters[0][4]),
    business: p.cvBusiness ?? p.business[0],
    projects: p.projects
      .slice(0, 3)
      .map(({ id, skills, title, work }) => ({ id, skills, title, work })),
  };
}
