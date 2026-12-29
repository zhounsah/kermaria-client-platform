import { ProfessionalAccreditations } from "@/components/ProfessionalAccreditations";
import { ProfessionalQualifications } from "@/components/ProfessionalQualifications";
import styles from "@/components/QualificationsLanding.module.css";
import { VEEAM_ACCREDITATIONS } from "@/lib/professional-accreditations";
import {
  MICROSOFT_LEARN_PROFILE_URL,
  PROFESSIONAL_QUALIFICATIONS,
} from "@/lib/professional-qualifications";
import { buildPublicMetadata } from "@/lib/public-metadata";

const title = "Certifications et qualifications professionnelles";

export const metadata = buildPublicMetadata({
  title,
  description:
    "Les qualifications Microsoft Applied Skills, les accréditations Veeam et les formations validées de Zachary HOUNSA-HOUNKPA.",
  path: "/qualifications",
});

export default function QualificationsPage() {
  return (
    <div className={styles.page}>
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
    </div>
  );
}
