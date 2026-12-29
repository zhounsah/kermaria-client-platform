import { notFound } from "next/navigation";
import { AssistanceAudiencePage, type AssistanceAudience } from "@/components/AssistancePages";
import { buildPublicMetadata, CONTENT_UNAVAILABLE_ROBOTS } from "@/lib/public-metadata";
import { getBillingV2FormulesCatalog } from "@/lib/internal-api";
import { assistanceOffersFor } from "@/lib/assistance-offers";
import { buildPublicCommercialCatalog } from "@/lib/public-commercial-catalog";

type Props = { params: Promise<{ public: string }> };
function audienceOf(value: string): AssistanceAudience | null { return value === "particuliers" || value === "professionnels" ? value : null; }
export async function generateMetadata({ params }: Props) {
  const audience = audienceOf((await params).public);
  if (!audience) return {};
  const result = await getBillingV2FormulesCatalog();
  // La page affiche les paliers sélectionnables du service unique Assistance.
  // Utiliser exactement la même projection que le comparateur.
  const catalog = buildPublicCommercialCatalog(result.data);
  const available = assistanceOffersFor(catalog.services, audience).length > 0;
  const professional = audience === "professionnels";
  return buildPublicMetadata({
    title: professional
      ? "Maintenance informatique pour TPE et PME à Guichen"
      : "Assistance informatique pour particuliers à Guichen",
    description: professional
      ? "Comparez les abonnements par poste pour votre entreprise. Assistance à distance, suivi préventif et contrôle des sauvegardes selon la formule."
      : "De 1 à 4 ordinateurs au foyer. Comparez les tarifs, le temps d’aide à distance et les contrôles d’entretien inclus dans chaque abonnement.",
    path: `/assistance-maintenance/${audience}`,
    ...(available ? {} : { robots: CONTENT_UNAVAILABLE_ROBOTS }),
  });
}
export default async function Page({ params }: Props) {
  const audience = audienceOf((await params).public);
  if (!audience) notFound();
  return <AssistanceAudiencePage audience={audience} />;
}
