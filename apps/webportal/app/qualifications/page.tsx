import Link from "next/link";
import { ProfessionalAccreditations } from "@/components/ProfessionalAccreditations";
import { ProfessionalQualifications } from "@/components/ProfessionalQualifications";
import styles from "@/components/QualificationsLanding.module.css";
import { VEEAM_ACCREDITATIONS } from "@/lib/professional-accreditations";
import {
  MICROSOFT_LEARN_PROFILE_URL,
  PROFESSIONAL_QUALIFICATIONS,
} from "@/lib/professional-qualifications";
import { buildPublicMetadata } from "@/lib/public-metadata";
import { QualificationAnchor } from "./QualificationAnchor";

const title = "Certifications et qualifications professionnelles";

export const metadata = buildPublicMetadata({
  title: "Qualifications Microsoft et accréditations Veeam",
  description:
    "Consultez la qualification Microsoft Applied Skills en administration Active Directory et les accréditations Veeam VSP et VMTS de Zachary Hounsa-Hounkpa.",
  path: "/qualifications",
});

export default function QualificationsPage() {
  return (
    <div className={styles.page}>
      <QualificationAnchor />
      <header className={styles.pageHeader}>
        <h1>{title}</h1>
        <p>Qualifications, accréditations et formations validées par Zachary HOUNSA-HOUNKPA.</p>
        <nav className={styles.sectionLinks} aria-label="Dans cette page">
          <a href="#qualifications-professionnelles">Microsoft</a>
          <a href="#accreditations-veeam">Veeam</a>
        </nav>
      </header>
      <ProfessionalQualifications
        qualifications={PROFESSIONAL_QUALIFICATIONS}
        microsoftLearnProfileUrl={MICROSOFT_LEARN_PROFILE_URL}
      />
      <ProfessionalAccreditations collection={VEEAM_ACCREDITATIONS} />
      <section className={styles.homeSummary} aria-labelledby="restore-heading">
        <div>
          <h2 id="restore-heading">Pouvez-vous retrouver un dossier de travail ?</h2>
          <p>Choisissez un fichier témoin, vérifiez la version récupérée et mesurez le temps nécessaire.
            La fiche de test vous guide étape par étape.</p>
        </div>
        <div className="button-row">
          <Link className="button" href="/test-restauration-sauvegarde">Ouvrir la fiche de test</Link>
          <Link className="button button-secondary" href="/contact?sujet=test-restauration">Demander un accompagnement</Link>
        </div>
      </section>
    </div>
  );
}
