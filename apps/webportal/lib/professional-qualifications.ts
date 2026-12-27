export type ProfessionalQualification = {
  kind: "certification" | "applied-skills" | "qualification";
  title: string;
  issuer: string;
  holder: string;
  awardedOn: string;
  lastVerifiedOn: string;
  status: string;
  credentialId: string;
  description: string;
  verificationUrl?: string;
  badge?: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
};

export const MICROSOFT_LEARN_PROFILE_URL =
  "https://learn.microsoft.com/fr-fr/users/zacharyhounsahounkpa-6772/";

// Renseigner verificationUrl après avoir vérifié la fiche individuelle sans connexion.
export const PROFESSIONAL_QUALIFICATIONS: readonly ProfessionalQualification[] = [
  {
    kind: "applied-skills",
    title: "Microsoft Applied Skills — Administrer Active Directory Domain Services",
    issuer: "Microsoft",
    holder: "Zachary HOUNSA-HOUNKPA",
    awardedOn: "2026-12-19",
    lastVerifiedOn: "2026-12-27",
    status: "Active",
    credentialId: "9520422F9F53CF99",
    description:
      "Cette qualification valide, par une évaluation pratique, les compétences d’administration des services de domaine Active Directory (AD DS), de gestion des identités et des infrastructures Windows Server.",
    verificationUrl:
      "https://learn.microsoft.com/fr-fr/users/zacharyhounsahounkpa-0734/credentials/9520422f9f53cf99",
    badge: {
      src: "/qualifications/microsoft-applied-skills.png",
      alt: "Badge Microsoft Applied Skills",
      width: 93,
      height: 93,
    },
  },
];

// Chaque module terminé correspond à un badge de formation du profil vérifié.
export const MICROSOFT_LEARN_TRAINING = {
  lastVerifiedOn: "2026-12-27",
  paths: [
    { title: "Services de domaine Active Directory", completedOn: "2026-12-27" },
    { title: "Déploiement, configuration et administration de Windows Server", completedOn: "2026-12-27" },
  ],
  domains: [
    {
      title: "Active Directory et gestion des identités",
      modules: [
        "Introduction à AD DS",
        "Déploiement et gestion des contrôleurs de domaine",
        "Gestion des rôles FSMO",
        "Création et gestion des objets Active Directory",
        "Fonctionnalités avancées d’AD DS",
        "DNS et Active Directory",
        "Base de données Active Directory et SYSVOL",
        "Services de certificats Active Directory (AD CS)",
        "Objets de stratégie de groupe (GPO)",
      ],
    },
    {
      title: "Windows Server",
      modules: [
        "Déploiement de Windows Server",
        "Configuration après installation",
        "Outils d’administration",
        "Éditions, maintenance et activation",
        "Administration sécurisée",
        "Just Enough Administration (JEA)",
      ],
    },
    {
      title: "Azure et infrastructures hybrides",
      modules: [
        "Planification et déploiement des VM Windows Server IaaS",
        "Administration distante des VM IaaS",
        "Sauvegarde et récupération hybrides",
        "Identité hybride avec Windows Server",
        "Disponibilité des machines virtuelles",
        "Groupes de sécurité réseau",
      ],
    },
    {
      title: "Hyper-V",
      modules: [
        "Configuration et administration d’Hyper-V",
        "Configuration et gestion des machines virtuelles",
        "Sécurisation des charges de travail",
        "Implémentation de Hyper-V Replica",
      ],
    },
    {
      title: "Conteneurs",
      modules: ["Exécution de conteneurs sur Windows Server"],
    },
  ],
} as const;
