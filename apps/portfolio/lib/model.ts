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
export type Profile = {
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
