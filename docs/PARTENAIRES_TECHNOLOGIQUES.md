# Partenaires technologiques de Zachary IT

## Fonctionnement

La section de l’accueil public suit le contenu administrable pour rester présente avec ou sans mise en page CMS. Le composant serveur `apps/webportal/components/TechnologyPartners.tsx` produit le texte indexable, les titres et les images avec alternative. Ajouter un partenaire dans `partners()` et déposer ses éventuels SVG dans un sous-dossier dédié de `apps/webportal/assets/partners/`. Déclarer ce dossier dans `outputFileTracingIncludes` de Next.js et conserver le rapport du viewBox pour les dimensions.

Les deux originaux VVAR et VCSP Registered restent hors de `public`. Le serveur les inclut dans le HTML en URL de données uniquement si l’affichage est actif. Aucune requête au portail partenaire. Ne jamais copier le guide confidentiel dans le projet.

## Décision de publication

La charte ProPartner d’octobre 2024 (pages 11 à 16) décrit la mention d’adhésion au niveau Registered et associe les badges à des niveaux supérieurs. Les fichiers Registered disponibles dans le portail ne lèvent pas cette ambiguïté. Réserver la prévisualisation à un environnement de développement privé. Attendre la confirmation écrite de Veeam couvrant les deux badges avant toute activation publique.

| Variable serveur WEBPORTAL | DEV | Production |
| --- | --- | --- |
| VEEAM_BADGES_APPROVED absente | Deux badges | Texte seul |
| false ou valeur inconnue | Texte seul | Texte seul |
| true | Deux badges | Deux badges |

Le mode DEV suit APP_ENV=Development ou next dev sans APP_ENV. Après accord, définir VEEAM_BADGES_APPROVED=true hors Git et redémarrer WEBPORTAL lors d’une intervention autorisée. Pour retirer les badges, définir false et redémarrer. Vérifier la page anonyme et les éventuels caches.

## Recette locale du 13 décembre 2026

- Chrome, largeurs de 320, 390, 768 et 1 440 px dans les deux modes. Préférence système sombre à 320 et 768 px. La vitrine conserve sa palette claire. Fond des badges blanc.
- Comparaison binaire des deux images reçues avec les ZIP officiels. Contrôle du rapport 414,4 / 290,8, des marges et de l’absence de filtre et d’animation.
- Build standalone testé en local avec API de développement. Vérifier les trois lignes du tableau et l’absence de contenu SVG Veeam envoyé en mode texte. Les chemins directs des deux fichiers sous /assets/partners/veeam/ renvoient 404.
- La route /Partner_Branding_Guidelines.pdf affiche la page HTML « Page introuvable » avec un statut 200. Le PDF est absent du paquet.
- Contrôler aussi les réponses de /offres, /contact et /tarifs puis lancer npm run check:web et les contrats brand, seo et ux de WEBPORTAL.
