import { readFileSync } from "node:fs";
import type { Profile } from "./model";
export const source = () =>
  JSON.parse(readFileSync("generated/profile.json", "utf8")) as Profile;

export function homeSource() {
  const p = source();
  return {
    ...p,
    projects: p.projects.map(
      ({ id, title, category, context, lead, role, skills, work, result }) => ({
        id,
        title,
        category,
        ...(context ? { context } : {}),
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
    career: p.career,
    description: p.bio[0],
    intro: p.cvIntro ?? String(p.chapters[0][4]),
    business: p.cvBusiness ?? p.business[0],
    projects: p.projects
      .slice(0, 3)
      .map(({ id, skills, title, work }) => ({ id, skills, title, work })),
  };
}
