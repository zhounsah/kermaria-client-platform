# Zachary IT • Visibilité de la vitrine du 29 décembre 2026

## Périmètre

Le WebPortal expose la fiche interactive `/test-restauration-sauvegarde`, reliée aux ressources et aux qualifications. Les cinq contrôles, les durées et le calcul du bilan restent en mémoire dans le navigateur. La fiche est imprimable sans compte. Aucune valeur saisie ne part avec la demande de contact.

L’indexabilité des pages Assistance suit les paliers sélectionnables du service unique via la même projection que le comparateur. Sans palier public pour le public concerné, la page conserve `noindex, follow`. Les métadonnées des guides utilisent le CMS. Les guides publics classés affichent auteur, date de mise à jour, fil d’Ariane et balisage Article. Les pages hors catégorie conservent leur présentation antérieure.

Le sitemap combine les routes fixes et le CMS par URL, conserve la date fiable la plus récente en cas de doublon et exclut les entrées éditoriales non indexables. Le site et le wiki restent séparés.

## Devis

Les liens de devis de la grille tarifaire indiquent le code public du service. Le serveur vérifie le code contre le catalogue public courant avant de préparer un sujet éditable. Le paramètre `sujet=test-restauration` correspond à une seule demande prédéfinie. Les offres et abonnements Assistance gardent la priorité. Les calculs tarifaires, le panier, les paiements et les droits ne changent pas.

## Contenus et livraison

La copie éditoriale se gère séparément de Git. Cette livraison prévoit huit guides publiés, sept contenus de vitrine et la page À propos. La publication transactionnelle contrôle les versions de départ et archive les états antérieurs des guides. Ne pas modifier le slug des pages statiques depuis le CMS. Ne pas créer de contenu concurrent pour la fiche de restauration ou les qualifications.

1. Tester le WebPortal compilé, les parcours publics et la fiche imprimée. Vérifier les contrats SEO, Assistance, tarifs, contact, navigation, marque, éditorial et qualité des textes.
2. Préparer l’archive depuis la référence Git vérifiée. Valider le paquet sur le serveur avant la bascule. Conserver la cible précédente et vérifier l’état du service, les pages et les ressources statiques.
3. Publier les contenus uniquement lorsque la fiche est accessible. Vérifier les liens et la dernière version publique. En cas de retour, rétablir les contenus avant le portail pour éviter les liens orphelins. Interrompre la restauration si les contenus ont évolué entre-temps.
4. Suivre séparément la lecture du sitemap, l’indexation des deux pages Assistance et les clics des pages commerciales. Une réponse HTTP 200 ne garantit aucune position dans les résultats.

Le contrat de qualité des textes vérifie désormais la description effectivement rendue par le catalogue des offres et l’accord grammatical dans les deux sources. Le test antérieur recherchait une phrase absente de la version déjà déployée.

## Partages et petits écrans

L’image de partage de la racine est une route réservée dans le WebPortal. Les métadonnées des pages enfants indiquent explicitement le visuel Open Graph et Twitter. Vingt variantes thématiques sont générées à la compilation sous `/partage/`, en plus de l’image générale. La liste fixe de thèmes évite toute génération de texte libre depuis une requête. Tester les URL réelles des images, le type PNG et les dimensions 1200 × 630 en complément des métadonnées HTML.

Les services autorisent les retours à la ligne dans les boutons longs. En dessous de 761 px, les filtres de tarifs sont rassemblés dans un sélecteur natif lié au même état que les boutons sur ordinateur. Contrôler au minimum les pages Sauvegarde, VPN et Bureau Windows à 320, 390 et 960 px. Un document sans défilement horizontal peut tout de même contenir une colonne coupée.
