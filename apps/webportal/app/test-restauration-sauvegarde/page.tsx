import Link from "next/link";
import { ServiceBreadcrumb } from "@/components/PublicServiceComponents";
import { buildPublicMetadata } from "@/lib/public-metadata";
import { PUBLIC_SITE_URL } from "@/lib/public-route-config";
import { breadcrumbJsonLd, JsonLd } from "@/lib/seo";
import { RESTORE_ENQUIRY } from "@/lib/service-enquiry";
import { RestoreWorksheet } from "./RestoreWorksheet";
import styles from "./restore.module.css";

const path = "/test-restauration-sauvegarde";
const crumbs = [
  { name: "Ressources", path: "/ressources" },
  { name: "Test de restauration", path },
];

export const metadata = buildPublicMetadata({
  title: "Test de restauration de sauvegarde en cinq étapes",
  description: "Vérifiez qu’un fichier sauvegardé est récupérable en cinq étapes. Mesurez votre délai de reprise et imprimez le bilan, sans inscription.",
  path,
});

export default function RestoreTestPage() {
  return (
    <article className={styles.guide}>
      <JsonLd data={breadcrumbJsonLd(PUBLIC_SITE_URL, crumbs)} />
      <ServiceBreadcrumb items={crumbs} />
      <header className={styles.intro}>
        <p className="eyebrow">Fiche pratique · Sauvegarde</p>
        <h1>Comment tester la restauration d’une sauvegarde ?</h1>
        <p>
          Récupérez un fichier témoin dans un dossier séparé. Ouvrez-le,
          vérifiez sa version et mesurez le temps écoulé jusqu’à sa remise en service.
          Un rapport de sauvegarde réussi ne suffit pas à répondre à ces trois questions.
        </p>
      </header>
      <aside className={styles.example} aria-label="Exemple de test">
        <h2>Un exercice pour votre équipe</h2>
        <p>
          Imaginez qu’un devis ait été écrasé ce matin. Simulez le cas avec un document fictif
          déjà sauvegardé, dont vous connaissez le contenu d’hier. Gardez le fichier actuel intact.
          Pour un logiciel métier ou une base de données, préparez un essai isolé avec la personne
          qui l’administre.
        </p>
      </aside>
      <RestoreWorksheet />
      <section className={styles.after}>
        <h2>Que démontre le résultat ?</h2>
        <p>
          Vous avez vérifié une version, un fichier et un délai. Recommencez sur un autre type
          de document ou après un changement de sauvegarde. Pour connaître le délai de reprise
          d’une activité entière, il faut aussi tester les applications, les accès et leurs dépendances.
        </p>
        <p>
          Pour aller plus loin, consultez le <Link href="/sauvegarde-3-2-1">principe des trois copies</Link> et
          les <a href="https://www.cybermalveillance.gouv.fr/tous-nos-contenus/bonnes-pratiques/sauvegardes">conseils de Cybermalveillance.gouv.fr</a>.
        </p>
        <h2>Préparer le test avec Zachary IT</h2>
        <p>
          À Guichen et à distance, nous pouvons définir avec vous les fichiers prioritaires,
          le délai attendu et les contrôles à documenter. Indiquez simplement le type de
          stockage et vos contraintes de temps. Gardez vos documents et identifiants confidentiels.
        </p>
        <div className={styles.actions}>
          <Link className="button" href={`/contact?sujet=${RESTORE_ENQUIRY.key}`}>Préparer un test accompagné</Link>
          <Link href="/services/sauvegarde-externalisee">Découvrir la sauvegarde externalisée</Link>
        </div>
      </section>
      <p className={styles.printOnly}>Zachary IT · zachary-it.fr/test-restauration-sauvegarde</p>
    </article>
  );
}
