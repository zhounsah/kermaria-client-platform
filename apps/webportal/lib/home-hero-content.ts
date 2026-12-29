import { HOME_HERO_LEAD } from "@/lib/public-site-editorial";

export const HOME_HERO = {
  title: "Votre informatique suit votre activité.",
  body: HOME_HERO_LEAD,
  primary: { href: "/contact", label: "Demander un devis" },
  secondary: { href: "/services", label: "Voir les services" },
} as const;
