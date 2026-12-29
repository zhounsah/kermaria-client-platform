import Link from "next/link";
import { countAccreditations, VEEAM_ACCREDITATIONS } from "@/lib/professional-accreditations";
import styles from "./QualificationsLanding.module.css";

export function QualificationsHomeSummary() {
  const count = countAccreditations(VEEAM_ACCREDITATIONS);

  return (
    <section
      id="accreditations-veeam"
      className={styles.homeSummary}
      aria-labelledby="qualifications-professionnelles"
    >
      <div>
        <h2 id="qualifications-professionnelles">Qualifications professionnelles</h2>
        <p>
          Microsoft Applied Skills en administration d’Active Directory et {count} accréditations
          Veeam obtenues par Zachary HOUNSA-HOUNKPA.
        </p>
      </div>
      <Link className="button" href="/qualifications" prefetch={false}>
        Voir mes qualifications <span aria-hidden="true">↗</span>
      </Link>
    </section>
  );
}
