import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import Image from "next/image";
import { resolveDeploymentEnvironment } from "@/lib/deployment-environment";
import styles from "./TechnologyPartners.module.css";

type Partner = {
  name: string;
  membership: string;
  description: string;
  attribution: string;
  badges: { file: string; alt: string; width: number; height: number }[];
};

function partners(): Partner[] {
  const environment = resolveDeploymentEnvironment();
  const approved = process.env.VEEAM_BADGES_APPROVED;
  const showBadges = approved === "true" ||
    (approved === undefined && (environment === "Development" ||
      (environment === "Unspecified" && process.env.NODE_ENV === "development")));

  return [{
    name: "Veeam",
    membership: "Zachary IT est membre des programmes Veeam Value-Added Reseller (VVAR) et Veeam Cloud & Service Provider (VCSP).",
    description: "Ces partenariats accompagnent le développement de notre offre de sauvegarde, de protection des données et de continuité d’activité.",
    attribution: "Veeam is a registered trademark of Veeam Software",
    badges: showBadges ? ["VVAR", "VCSP"].map(program => ({
      file: "veeam/" + program + "_registered_color_rgb.svg",
      alt: "Veeam ProPartner " + program + " — Registered",
      width: 1036,
      height: 727,
    })) : [],
  }];
}

async function PartnerBadges({ badges }: Pick<Partner, "badges">) {
  // Les originaux restent hors de public. Aucun octet du badge désactivé ne quitte le serveur.
  const images = await Promise.all(badges.map(async badge => {
    const svg = await readFile(path.join(process.cwd(), "assets/partners", badge.file), "base64");
    return <Image key={badge.file} src={"data:image/svg+xml;base64," + svg}
      alt={badge.alt} width={badge.width} height={badge.height} unoptimized />;
  }));
  return <div className={styles.badges}>{images}</div>;
}

export function TechnologyPartners() {
  return (
    <section className={styles.partners} aria-labelledby="partenaires">
      <h2 id="partenaires">Partenaires technologiques</h2>
      {partners().map(partner => (
        <article className={styles.partner} key={partner.name}>
          <div>
            <h3>{partner.name}</h3>
            <p>{partner.membership}</p>
            <p>{partner.description}</p>
          </div>
          {partner.badges.length > 0 && <PartnerBadges badges={partner.badges} />}
          <small lang="en">{partner.attribution}</small>
        </article>
      ))}
    </section>
  );
}
