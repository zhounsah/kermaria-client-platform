export type Project = {
  id: string;
  title: string;
  category: string;
  lead: string;
  role: string;
  work: string;
  result: string;
  skills: string[];
  link?: string;
};
export type Programme = {
  school: string;
  campus: string;
  course: string;
  cohort: string;
  fullname: string;
  text: string;
  alternance: string;
  sources: [string, string][];
  blocks: {
    key: string;
    ref: string;
    name: string;
    action: string;
    description: string;
    projects: string[];
  }[];
};
export type Experience = {
  period: string;
  place: string;
  title: string;
  position: string;
  summary: string;
  note: string;
  url?: string;
  label?: string;
};
export type Portrait = {
  title: string;
  paragraphs: string[];
  interests: [string, string][];
  direction: string;
};
export type Profile = {
  portrait?: Portrait;
  training?: Programme;
  experiences?: Experience[];
  education?: [string, string, string][];

  introduction: { school: string; region: string; role: string; text: string };
  cvBusiness?: string;
  cvIntro?: string;
  name: string;
  bio: string[];
  career: string[][];
  story: string[];
  milestones: string[][];
  business: string[];
  contact: {
    email: string;
    tel: string;
    github: string;
    linkedin: string;
    web: string;
    address: string;
  };
  photos: string[][];
  production: number[];
  metrics: string[][];
  ops: string[];
  projects: Project[];
  watch: string[][];
  chapters: (string | number)[][];
  date: string;
};
export const base = process.env.NEXT_PUBLIC_PORTFOLIO_BASE || "";
export const home = (en: boolean) =>
  base + "/" + (en ? "en" : "index") + ".html";
export const link = (en: boolean, id: string) =>
  base + "/" + (en ? "en" : "fr") + "/" + id + ".html";
export function tr(en: boolean) {
  return (s: string) => {
    const [fr, english] = s.split("|");
    return en && english ? english : fr;
  };
}
