export type Practice =
  | "apprentice"
  | "familial"
  | "association"
  | "personnel"
  | "tp"
  | "binome"
  | "collectif"
  | "ia";
export type Study = {
  heading: string;
  context: string;
  decision: string;
  trace: string;
  rows: [string, string][];
  lesson: string;
  refs: [string, string][];
};
export type Walkthrough = {
  type: "migration" | "network" | "ai" | "portal" | "access" | "backup";
  heading: string;
  description: string;
  nodes: [string, string, string, string];
  steps: [string, 0 | 1 | 2 | 3, string][];
};
export type Project = {
  series?: string;
  relatedCase?: string;
  topics?: string[];
  keywords?: string[];
  storeTour?: boolean;
  studio?: {
    intel: number;
    amd: number;
    network: number;
    selected: "intel" | "amd";
  };
  walkthrough?: Walkthrough;
  context?: {
    visual: string;
    when: string;
    mode: Practice;
    participation?: string;
    units: string[];
    status: string;
  };
  study?: Study;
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
    practice?: { id: string; title: string }[];
  }[];
};
export type Experience = {
  project?: string;
  cv?: string;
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
export type Article = {
  id: string;
  track: string;
  date: string;
  title: string;
  intro: string;
  parts: [string, string][];
  refs: [string, string][];
  related: string;
  test: string;
};
export type ArticlePreview = Pick<
  Article,
  "id" | "track" | "date" | "title" | "intro"
>;
export type Resume = {
  role: string;
  about: string;
  contact: string;
  studies: string;
  apprentice: string;
  brand: string;
  skills: [string, string][];
  languages: string;
  interests: string;
  volunteering: string;
  cases: [string, string][];
};
export type Profile = {
  hasDossier?: boolean;
  resume?: Resume;
  articles?: ArticlePreview[];
  enterprise?: {
    title: string;
    since: string;
    image: boolean;
    activities: [string, string][];
    products: string[];
  };
  e5?: {
    groups: [string, string[]][];
    cases: {
      id: string;
      start?: string;
      end?: string;
      basis: string;
      workplaceYear?: 1 | 2;
      pending?: string;
      periodLabel?: string;
      jury?: boolean;
      setting: string;
      org: string;
      mode: string;
      proofs: string[];
      proofTypes?: string[];
      evidenceLinks?: string[][];
      subject?: {
        title: string;
        context: string;
        action: string;
        anchor: string;
      };
      tools: string;
      validation: string;
      productions: string[];
      matches: [string, string, number][];
      review: string;
    }[];
  };
  watchFocus?: string;
  watchIntro?: string;
  security?: {
    achievement?: {
      event: string;
      rank: string;
      label: string;
      detail: string;
    };
    overview: string;
    topics: [string, string, string][];
  };
  skillGroups?: [string, string[]][];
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
  labCaptions?: [string, string, string, string, string];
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

export const practices: Record<Practice, string> = {
  apprentice: "Alternance|Apprenticeship",
  familial: "Projet familial|Family project",
  association: "Projet associatif|Community project",
  personnel: "Pratique personnelle|Personal practice",
  tp: "Travaux pratiques|Coursework",
  binome: "Travail en binôme|Pair project",
  collectif: "Travail collectif|Teamwork",
  ia: "Pilotage avec agents IA|AI-assisted delivery",
};
export const practice = (p: Project) =>
  p.context?.participation || practices[p.context?.mode ?? "tp"];
export const keyFor = (s: string) => s.split("|")[0];
export const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export const sheetPath = (en: boolean, id: string) =>
  base + "/bundle/" + (en ? "en-" : "fr-") + id + ".pdf";
export type PublicIdentity = Pick<Profile, "name" | "contact"> & {
  hasTraining: boolean;
  hasSecurity: boolean;
};
