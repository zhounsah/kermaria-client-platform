import { AssistanceHub } from "@/components/AssistancePages";
import { buildPublicMetadata } from "@/lib/public-metadata";

export const metadata = buildPublicMetadata({
  title: "Assistance informatique à Guichen et à distance",
  description: "Particulier ou professionnel, comparez les abonnements de maintenance informatique selon le nombre de postes, le temps d’assistance et le suivi inclus.",
  path: "/assistance-maintenance",
});

// Les prix de départ viennent du catalogue Billing V2 et doivent suivre ses publications.
export const dynamic = "force-dynamic";

export default function Page() { return <AssistanceHub />; }
