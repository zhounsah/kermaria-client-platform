import type { PublicCommercialService } from "@kermaria/shared";

type QuotedService = Pick<PublicCommercialService, "id" | "name" | "requiresQuote" | "primaryCta">;

// Seul le code du service voyage. Le nom provient toujours du catalogue
// public relu côté serveur, y compris si un ancien lien a été conservé.
export function serviceEnquiryHref(service: QuotedService) {
  if (!service.requiresQuote || service.primaryCta.href !== "/contact") return null;
  return `/contact?service=${encodeURIComponent(service.id)}`;
}

export function resolveServiceEnquiry(value: unknown, services: readonly QuotedService[]) {
  if (typeof value !== "string" || !value) return null;
  const service = services.find((item) => item.id === value);
  if (!service || !serviceEnquiryHref(service)) return null;
  return {
    key: `service:${service.id}`,
    name: service.name,
    subject: `Demande de devis — ${service.name}`.slice(0, 150),
    back: { href: "/tarifs", label: "Retour aux tarifs" },
  };
}

export const RESTORE_ENQUIRY = {
  key: "test-restauration",
  name: "Test de restauration d’une sauvegarde",
  subject: "Préparer un test de restauration de sauvegarde",
  back: { href: "/test-restauration-sauvegarde", label: "Retour à la fiche de test" },
} as const;
