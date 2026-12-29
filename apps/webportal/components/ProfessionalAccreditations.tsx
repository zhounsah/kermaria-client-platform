import Image from "next/image";
import type { AccreditationCollection } from "@/lib/professional-accreditations";
import qualificationStyles from "./ProfessionalQualifications.module.css";
import styles from "./ProfessionalAccreditations.module.css";

const monthFormat = new Intl.DateTimeFormat("fr-FR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function ProfessionalAccreditations({ collection }: { collection: AccreditationCollection }) {
  const { id, title, holder, groups, completedTraining } = collection;
  const total = groups.reduce((count, group) => count + group.accreditations.length, 0);
  const trainingTitleId = `${id}-formations`;

  return (
    <section className={`${qualificationStyles.section} ${styles.section}`} aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <p className={styles.overview}>
        <strong>{total} {total === 1 ? "accréditation obtenue" : "accréditations obtenues"}</strong>
        {" par "}{holder}.
      </p>
      <div className={styles.groups}>
        {groups.map((group) => {
          const groupId = `${id}-${group.id}`;

          return (
            <section className={styles.group} aria-labelledby={groupId} key={group.id}>
              <header className={styles.groupHeader}>
                <h3 id={groupId} lang="en">{group.title}</h3>
                <p>
                  <time dateTime={group.awardedMonth}>
                    {monthFormat.format(new Date(`${group.awardedMonth}-01`))}
                  </time>
                </p>
              </header>
              <ul className={styles.badges} role="list">
                {group.accreditations.map(({ title: itemTitle, badge }) => (
                  <li key={badge.src}>
                    <Image
                      src={badge.src}
                      width={badge.width}
                      height={badge.height}
                      sizes="(min-width: 900px) 156px, 112px"
                      alt=""
                      loading="lazy"
                    />
                    <span lang="en">{itemTitle}</span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      {completedTraining.length > 0 && (
        <section className={styles.training} aria-labelledby={trainingTitleId}>
          <h3 id={trainingTitleId}>
            {completedTraining.length === 1 ? "Formation validée" : "Formations validées"}
          </h3>
          <ul role="list">
            {completedTraining.map(({ provider, title: trainingTitle }) => (
              <li key={trainingTitle}>
                <span>{provider}</span>
                <strong lang="en">{trainingTitle}</strong>
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  );
}
