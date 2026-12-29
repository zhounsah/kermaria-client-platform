export type AccreditationCollection = {
  id: string;
  title: string;
  holder: string;
  groups: readonly {
    id: string;
    title: string;
    awardedMonth: string;
    accreditations: readonly {
      title: string;
      badge: { src: string; width: number; height: number };
    }[];
  }[];
  completedTraining: readonly { provider: string; title: string }[];
};

export function countAccreditations(collection: AccreditationCollection) {
  return collection.groups.reduce((count, group) => count + group.accreditations.length, 0);
}

const badgeDirectory = "/qualifications/veeam";
const salesBadgeSize = { width: 2048, height: 1243 };
const technicalBadgeSize = { width: 617, height: 375 };

export const VEEAM_ACCREDITATIONS: AccreditationCollection = {
  id: "accreditations-veeam",
  title: "Accréditations Veeam",
  holder: "Zachary HOUNSA-HOUNKPA",
  groups: [
    {
      id: "vsp-2026",
      title: "Veeam Sales Professional (VSP) 2026",
      awardedMonth: "2026-12",
      accreditations: [
        {
          title: "Cyber Resilience & Recovery",
          badge: { src: `${badgeDirectory}/vsp-cyber-resilience-recovery-2026.webp`, ...salesBadgeSize },
        },
        {
          title: "On Prem & Cloud",
          badge: { src: `${badgeDirectory}/vsp-on-prem-cloud-2026.webp`, ...salesBadgeSize },
        },
        {
          title: "SaaS Cloud Protection",
          badge: { src: `${badgeDirectory}/vsp-saas-cloud-protection-2026.webp`, ...salesBadgeSize },
        },
        {
          title: "Provider Delivery",
          badge: { src: `${badgeDirectory}/vsp-provider-delivery-2026.webp`, ...salesBadgeSize },
        },
        {
          title: "Modern Apps & Kubernetes",
          badge: { src: `${badgeDirectory}/vsp-modern-apps-kubernetes-2026.webp`, ...salesBadgeSize },
        },
      ],
    },
    {
      id: "vmts-2026",
      title: "Veeam Technical Specialist (VMTS) 2026",
      awardedMonth: "2026-12",
      accreditations: [
        {
          title: "Public Cloud",
          badge: { src: `${badgeDirectory}/vmts-public-cloud-2026.png`, ...technicalBadgeSize },
        },
        {
          title: "Cybersecurity & DR",
          badge: { src: `${badgeDirectory}/vmts-cybersecurity-dr-2026.png`, ...technicalBadgeSize },
        },
        {
          title: "SaaS Protection",
          badge: { src: `${badgeDirectory}/vmts-saas-protection-2026.png`, ...technicalBadgeSize },
        },
        {
          title: "Kubernetes Data Protection",
          badge: { src: `${badgeDirectory}/vmts-kubernetes-data-protection-2026.png`, ...technicalBadgeSize },
        },
      ],
    },
  ],
  completedTraining: [
    {
      provider: "Veeam University PRO",
      title: "Veeam Backup & Replication — Configure, Manage, Recover",
    },
  ],
};
