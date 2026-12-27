import Image from "next/image";
import {
  MICROSOFT_LEARN_TRAINING,
  type ProfessionalQualification,
} from "@/lib/professional-qualifications";
import styles from "./ProfessionalQualifications.module.css";

const dateFormat = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "long",
  timeZone: "UTC",
});

const qualificationKinds = {
  certification: "Certification professionnelle",
  "applied-skills": "Microsoft Applied Skills",
  qualification: "Qualification professionnelle",
} satisfies Record<ProfessionalQualification["kind"], string>;

function EvidenceDate({ date }: { date: string }) {
  return <time dateTime={date}>{dateFormat.format(new Date(date))}</time>;
}

function QualificationCard({ qualification }: { qualification: ProfessionalQualification }) {
  const titleId = `qualification-${qualification.credentialId}`;
  const { badge, verificationUrl } = qualification;

  return (
    <article className={styles.card} aria-labelledby={titleId}>
      <div className={styles.details}>
        <h3 id={titleId}>{qualification.title}</h3>
        <p>{qualification.description}</p>
        <dl className={styles.metadata}>
          <div>
            <dt>Organisme</dt>
            <dd>{qualification.issuer}</dd>
          </div>
          <div>
            <dt>Titulaire</dt>
            <dd>{qualification.holder}</dd>
          </div>
          <div>
            <dt>Type</dt>
            <dd>{qualificationKinds[qualification.kind]}</dd>
          </div>
          <div>
            <dt>Date d’obtention</dt>
            <dd><EvidenceDate date={qualification.awardedOn} /></dd>
          </div>
          <div>
            <dt>Statut</dt>
            <dd>{qualification.status}</dd>
          </div>
          <div>
            <dt>Identifiant</dt>
            <dd>{qualification.credentialId}</dd>
          </div>
        </dl>
        <p className={styles.verificationDate}>
          Dernière vérification le <EvidenceDate date={qualification.lastVerifiedOn} />.
        </p>
      </div>
      {badge && (
        <div className={styles.badge}>
          <Image
            src={badge.src}
            alt={badge.alt}
            width={badge.width}
            height={badge.height}
            unoptimized
          />
        </div>
      )}
      {verificationUrl && (
        <a className="button" href={verificationUrl} aria-describedby={titleId}>
          Vérifier la qualification <span aria-hidden="true">↗</span>
        </a>
      )}
    </article>
  );
}

function MicrosoftLearnTraining({ profileUrl }: { profileUrl: string }) {
  const { domains, paths, lastVerifiedOn } = MICROSOFT_LEARN_TRAINING;
  const moduleCount = domains.reduce((count, domain) => count + domain.modules.length, 0);

  return (
    <section className={`${styles.section} ${styles.learning}`} aria-labelledby="formations-microsoft-learn">
      <h2 id="formations-microsoft-learn">Formations Microsoft Learn</h2>
      <dl className={styles.learningCounts}>
        <div><dt>Badges de formation obtenus</dt><dd>{moduleCount}</dd></div>
        <div><dt>Parcours d’apprentissage validés</dt><dd>{paths.length}</dd></div>
        <div><dt>Domaines de compétences</dt><dd>{domains.length}</dd></div>
      </dl>
      <div className={styles.paths}>
        <h3>Parcours d’apprentissage validés</h3>
        <ul>
          {paths.map((path) => (
            <li key={path.title}>
              <span>{path.title}</span>
              <span>Validé le <EvidenceDate date={path.completedOn} /></span>
            </li>
          ))}
        </ul>
      </div>
      <details className={styles.modules}>
        <summary>Voir le détail des {moduleCount} modules de formation</summary>
        <div className={styles.domains}>
          {domains.map((domain) => (
            <div key={domain.title}>
              <h3>{domain.title}</h3>
              <ul>
                {domain.modules.map((module) => <li key={module}>{module}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </details>
      <div className={styles.learningFooter}>
        <a className="button button-secondary" href={profileUrl}>
          Consulter mon profil Microsoft Learn <span aria-hidden="true">↗</span>
        </a>
        <p>Dernière vérification des données le <EvidenceDate date={lastVerifiedOn} />.</p>
      </div>
    </section>
  );
}

export function ProfessionalQualifications({
  qualifications,
  microsoftLearnProfileUrl,
}: {
  qualifications: readonly ProfessionalQualification[];
  microsoftLearnProfileUrl: string;
}) {
  return (
    <>
      {qualifications.length > 0 && (
        <section className={styles.section} aria-labelledby="qualifications-professionnelles">
          <h2 id="qualifications-professionnelles">Certifications et qualifications professionnelles</h2>
          {qualifications.map((qualification) => (
            <QualificationCard key={qualification.credentialId} qualification={qualification} />
          ))}
        </section>
      )}
      <MicrosoftLearnTraining profileUrl={microsoftLearnProfileUrl} />
    </>
  );
}
