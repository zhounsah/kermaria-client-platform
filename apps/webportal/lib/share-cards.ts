// Titres courts composés pour le format de partage 1200 × 630.
// La liste est finie. Aucune valeur libre de l’URL n’est rendue dans l’image.
export const shareCards = {
  accueil: ["Guichen • Ille-et-Vilaine", "Votre informatique", "au quotidien"],
  assistance: ["Assistance informatique", "Un suivi adapté", "à chaque poste"],
  particuliers: ["Assistance à distance", "Vos ordinateurs", "à la maison"],
  professionnels: ["Maintenance informatique", "Accompagner", "votre entreprise"],
  sauvegarde: ["Sauvegarde externalisée", "Protéger et retrouver", "vos fichiers"],
  restauration: ["Fiche pratique à imprimer", "Tester une sauvegarde", "en cinq étapes"],
  synchronisation: ["Protection des données", "Sauvegarde ou", "synchronisation ?"],
  nas: ["Stockage et sauvegarde", "Un NAS suffit-il", "pour vos fichiers ?"],
  copies: ["Guide pratique", "La sauvegarde 3-2-1", "avec un exemple"],
  messagerie: ["E-mail professionnel", "Votre messagerie", "et votre domaine"],
  migration: ["Guide pratique", "Migrer sa messagerie", "professionnelle"],
  spam: ["Guide pratique", "E-mails en spam ?", "Trois vérifications"],
  authentification: ["Messagerie professionnelle", "Comprendre SPF,", "DKIM et DMARC"],
  hebergement: ["Hébergement web et cloud", "Un serveur adapté", "à votre activité"],
  vps: ["Serveur virtuel", "VPS géré ou non géré,", "qui fait quoi ?"],
  reseau: ["Réseau et Wi-Fi", "Relier vos équipes", "et vos équipements"],
  distance: ["Accès à distance", "Retrouver ses outils", "hors du bureau"],
  offres: ["Offres et tarifs", "Comparer les services", "informatiques"],
  guides: ["Ressources", "Guides et conseils", "informatiques"],
  parcours: ["Zachary Hounsa-Hounkpa", "Votre interlocuteur", "à Guichen"],
  qualifications: ["Qualifications", "Mon parcours", "Microsoft et Veeam"],
} as const;

export type ShareTheme = keyof typeof shareCards;

const themeByPath = new Map<string, ShareTheme>([
  ["/assistance-maintenance", "assistance"],
  ["/assistance-maintenance/particuliers", "particuliers"],
  ["/assistance-maintenance/professionnels", "professionnels"],
  ["/services/support-it", "assistance"],
  ["/petite-entreprise-besoin-service-informatique", "professionnels"],
  ["/test-restauration-sauvegarde", "restauration"],
  ["/sauvegarde-ou-synchronisation", "synchronisation"],
  ["/nas-est-il-une-sauvegarde", "nas"],
  ["/sauvegarde-3-2-1", "copies"],
  ["/pourquoi-sauvegarder-ses-donnees", "sauvegarde"],
  ["/services/sauvegarde-externalisee", "sauvegarde"],
  ["/offres/dossier-securise", "sauvegarde"],
  ["/services/messagerie-professionnelle", "messagerie"],
  ["/services/domaines-messagerie", "messagerie"],
  ["/services/gestion-dns-domaines", "messagerie"],
  ["/pourquoi-emails-professionnels-arrivent-spam", "spam"],
  ["/migrer-messagerie-professionnelle-sans-perdre-emails", "migration"],
  ["/spf-dkim-dmarc-a-quoi-servent-ils", "authentification"],
  ["/vps-gere-ou-non-gere-quelle-difference", "vps"],
  ["/services/vps", "hebergement"],
  ["/services/cloud-hebergement", "hebergement"],
  ["/services/hebergement-web", "hebergement"],
  ["/services/infogerance-vps", "hebergement"],
  ["/services/reseau-securite", "reseau"],
  ["/services/unifi", "reseau"],
  ["/pourquoi-wifi-petite-entreprise-instable", "reseau"],
  ["/services/vpn-entreprise", "distance"],
  ["/services/bureau-windows-distance", "distance"],
  ["/offres/acces-distance", "distance"],
  ["/offres/bureau-windows-distance", "distance"],
  ["/vpn-ou-bureau-a-distance-que-choisir", "distance"],
  ["/acceder-fichiers-entreprise-distance", "distance"],
  ["/offres", "offres"],
  ["/tarifs", "offres"],
  ["/formules", "offres"],
  ["/ressources", "guides"],
  ["/a-propos", "parcours"],
  ["/qualifications", "qualifications"],
]);

export function getShareImage(path: string) {
  const theme = themeByPath.get(path) ?? "accueil";
  const [category, lineOne, lineTwo] = shareCards[theme];
  return {
    url: theme === "accueil" ? "/opengraph-image" : `/partage/${theme}.png`,
    type: "image/png",
    width: 1200,
    height: 630,
    alt: `Zachary IT — ${category} — ${lineOne} ${lineTwo}`,
  };
}
