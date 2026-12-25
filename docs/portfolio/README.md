# Portfolio Atelier G6

La [recette RC25.1](RC25.md) décrit les exercices E6 et E7, les pièces E5, la génération du simulateur privé et la livraison DEV du 25 décembre 2026.

## Périmètre

Le portfolio vit dans `apps/portfolio` dans le même dépôt que WEBPORTAL. Il utilise sa propre version, son verrou npm et une génération statique Next.js Pages Router. L’application hôte ne récupère que le dossier exporté. Les versions, les dépendances et les parcours métier du portail commercial restent indépendants. Aucun nouvel hôte, service, compte, chemin d’API ou accès aux systèmes internes. Les ressources statiques sont servies par le WebPortal en DEV et par le frontal Nginx sur le domaine personnel en production. Les chiffres sont des observations datées.

La branche Git garde le rendu, la visite Three.js, ses mouvements et sa musique, les modèles TypeScript, les procédures, les tests et un exemple fictif. Le dépôt étant public, le contenu nominatif reste un lot externe. Pour distinguer les fonctionnalités livrées des décisions restantes, consulter le [suivi](SUIVI.md). Pour éditer le profil, lire [la fiche de maintenance](MAINTENANCE.md). Pour l’instantané et la procédure de retour arrière, lire [la recette](RECETTE.md). Pour la publication sur le domaine personnel, lire [la procédure](MIGRATION.md).

## Construction

Depuis `apps/portfolio`, avec Node 24, npm et Edge installé. Le script PDF utilise un navigateur Chromium via Playwright. Sur une machine qui ne dispose que de Chrome, définir `BROWSER_CHANNEL=chrome`. Les documents sont générés en local sur 127.0.0.1. Le raccourci de développement Next ne génère ni les PDF ni les diaporamas. Pour une recette complète, utiliser l’export.

```powershell
npm.cmd install
npm.cmd run build
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run routes
npm.cmd run browser
npm.cmd run fallback
npm.cmd run accessibility
npm.cmd run slides
npm.cmd run handouts
```

Sans configuration, la compilation utilise `example/profile.json`. Ce profil de démonstration vérifie le fonctionnement de la maquette. Les illustrations du serveur sont génériques. La galerie et les rubriques facultatives du profil complet sont absentes dans ce mode. Avant une livraison personnalisée, vérifier le champ `example` de `out/bundle/version.json`.

Pour construire la version DEV avec le contenu du propriétaire, pointer `PORTFOLIO_CONTENT` vers un dossier local hors dépôt. Sur le poste de travail, utiliser le dossier voisin du clone principal nommé `kermaria-portfolio-private`. Le chemin doit être absolu, notamment depuis un worktree.

```powershell
$env:PORTFOLIO_CONTENT = Join-Path $HOME 'Documents/Dev/kermaria-portfolio-private'
$env:PORTFOLIO_BASE = '/portfolio-v2'
npm.cmd run build
npm.cmd test
npm.cmd run browser
```

Le préfixe par défaut est réservé à DEV. L’entrée est `/portfolio-v2/index.html`. Les pages anglaises commencent à `/portfolio-v2/en.html`. Les liens de navigation sont des liens de documents complets pour fonctionner sous un préfixe statique et éviter un second routeur sur le portail existant. Les CV et les études de cas restent lisibles sans WebGL.

## Navigation et recherche

Le raccourci / et la loupe ouvrent la recherche. Les mots sont recherchés sans tenir compte de la casse ni des accents. Les flèches permettent de parcourir les résultats et Échap ferme la fenêtre. La requête reste dans le navigateur. Les deux fichiers JSON de recherche sont générés avec les pages et téléchargés à la première ouverture. Les liens de chapitre utilisent les ancres de la visite. Sur un petit écran, le menu utilise une boîte de dialogue native qui empêche une activation du contenu situé derrière elle.

## Mise à jour éditoriale

1. Lire le type `Profile` dans `lib/model.ts` et le contenu du lot indiqué, sans explorer les fichiers personnels étrangers à la tâche. Travailler sur une copie sauvegardée du lot. Les textes contiennent deux variantes séparées par une barre verticale, français puis anglais. Les noms propres peuvent rester communs.
2. Modifier uniquement les clés concernées. Les fiches ont un identifiant stable en minuscules sans accent, un titre, une catégorie, un contexte, le rôle personnel, la démarche, le bilan et les compétences. Le lien facultatif cible une ancre de la page principale. Les fiches référencées dans resume.cases alimentent les CV. Le profil fictif utilise les trois premières fiches en secours. Relire les quatre PDF après chaque modification de longueur.
3. Les chapitres suivent les mouvements dans `scene/director.js`. Pour les VM, garder uniquement les serveurs de production validés par le propriétaire. Exclure les postes, les clones et les laboratoires même allumés. Actualiser le tableau des effectifs, les textes des chapitres, les études de cas, la date et les deux derniers rendus de secours. La scène actuelle a été conçue pour trois hôtes, jusqu’à trois rangées de neuf blocs pour le premier. Requalifier le cadrage si les chiffres changent.
4. Le lot personnalisé exige quatre WebP sans métadonnées, `photo0.webp` à `photo3.webp`, et deux rendus `poster10.webp`, `poster11.webp`. Les fichiers originaux, plaques, adresses personnelles, numéros de série, données de tiers et chemins privés ne doivent pas entrer dans le site. Contrôler aussi les pixels. Le filtrage automatique des marqueurs de métadonnées est une vérification complémentaire.
5. Le profil complet est sérialisé par Next.js. Ne jamais y déposer de note interne ou de champ confidentiel. Le dossier externe, `generated/`, `public/bundle/`, `out/` et les preuves locales ne doivent pas être poussés. Toute livraison DEV est lisible par les utilisateurs du réseau autorisé. Vérifier le diff indexé avant chaque push.

## Interface

- Les couleurs, les variantes et la mise en page sont dans `styles/`. Le français ouvre la page par défaut. Le sélecteur conserve les filtres et l’ancre. Les études de cas et les articles disposent d’une URL par langue. Les préférences du thème et la sélection locale du diaporama sont mémorisées si le navigateur le permet.
- La visite de 117 secondes utilise des modules locaux, sans CDN. `hardware.js` génère les pièces, `director.js` orchestre la caméra et les rails, `labels.js` projette les annotations et `player.js` pilote les commandes. En cas d’absence de WebGL, le lecteur présente des vues fixes par chapitre. Sans interaction, aucune lecture audio automatique.
- Les ancres `#stockage`, `#baies`, `#raid`, `#cpu`, `#memoire`, `#eclate` et `#prod` ouvrent les arrêts explicatifs. Les commandes de la visite restent distinctes du mode présentation disponible dans Parcours. Celui-ci utilise les flèches ou Page précédente et Page suivante, avec sortie par Échap. Les listes longues restent accessibles par défilement.
- Les contrôles automatisés vérifient les liens et ressources, le nombre de VM, les rails à pas de 10 ms, les filtres, les traductions, le clavier, les photos du profil personnalisé, les CV et les écrans de 320 à 1 920 pixels. Pour toute évolution 3D, compléter par une inspection du rendu.

## Présentations et documents

Le lien depuis Parcours ouvre `presentation.html` ou `presentation-en.html`. Ces deux fichiers intègrent leurs ressources et s’ouvrent aussi sans réseau. Les trois parcours prédéfinis sont personnalisables avant le lancement. Le chronomètre n’interrompt pas la présentation. Le raccourci Échap est géré par le navigateur en plein écran, la commande Quitter reste disponible. Les supports A4 sont générés sous `out/bundle/`. Les variantes panoramiques 16:9 des trois parcours sont produites par `npm.cmd run handouts` sous `artifacts/supports/` uniquement.

## Recette étendue

- Pour les essais croisés, prévoir Chrome et Edge installés. Utiliser les versions de Firefox et WebKit de Playwright. Exécuter `node node_modules/playwright/cli.js install firefox webkit` si nécessaire, puis `npm.cmd run engines`. Si un répertoire de navigateurs est configuré, garder le même `PLAYWRIGHT_BROWSERS_PATH` pour l’installation et la recette.
- Les scripts navigateur, routes, moteurs, repli sans WebGL et accessibilité utilisent l’export local par défaut. Pour vérifier la livraison, définir `TEST_URL=https://dev.zachary-it.fr/portfolio-v2` pendant ces contrôles puis exécuter `node tests/delivery.mjs`. Ce dernier vérifie la destination, les empreintes des fichiers, le noindex et les routes témoins.
- Le test d’accessibilité produit `artifacts/accessibility.json`. Examiner les points indéterminés et vérifier le comportement au clavier, le zoom et la lisibilité à la main. Aucun score automatique ne constitue une certification.
- Pour chaque version qui modifie les textes, vérifier la pagination des CV et des fiches ainsi que les liens dans les PDF. Le lecteur de QR de DEV n’a pas à connaître une URL privée. Vérifier également l’absence de numéros de téléphone dans les variantes allégées.
