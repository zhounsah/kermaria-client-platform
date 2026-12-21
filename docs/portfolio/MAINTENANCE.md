# Mettre à jour le portfolio

## Point d’entrée pour un agent

La branche de campagne est `codex/portfolio-v2-rc`. Commencer par vérifier la branche, les changements existants, le dernier commit et la révision livrée. Les commandes npm de ce guide s’exécutent dans `apps/portfolio`. Le site commercial possède son propre cycle de version. Ne jamais en déduire une version de portfolio à partir du paquet racine, ni l’inverse.

Le dépôt public contient une application et des exemples. Le jeu éditorial privé se trouve hors Git. Pour le retrouver, partir du répertoire parent du **clone principal** et chercher `kermaria-portfolio-private`. Dans un worktree, le chemin du parent est différent. Vérifier la révision et l’empreinte du profil avant de l’écraser. Les notes de relecture et les documents originaux restent séparés de tout lot de publication.

## Choisir les fichiers

| Demande | Données | Code concerné si la structure évolue |
|---|---|---|
| Corriger le premier écran | `name`, `introduction` | `Introduction.tsx`, `intro.css` |
| Actualiser les résultats de recherche | Rubriques, études, articles ou chapitres du profil | `components/Search.tsx` et `scripts/search.mjs` |
| Modifier le récit et les centres d’intérêt | `portrait` | `Journey.tsx`, `PortraitArt.tsx` |
| Ajouter un diplôme | `education`, `career` de secours | `Journey.tsx`, `CV.tsx` |
| Ajouter une mission | `experiences`, `resume` | `Journey.tsx`, `CV.tsx`, `scripts/presentation.mjs` |
| Corriger une liaison pédagogique | `training.blocks`, `projects[].context.units` | `Journey.tsx`, `Projects.tsx` |
| Créer une étude de cas | `projects`, `skillGroups` | `[locale]/[slug].tsx`, `Cover.tsx`, `Walkthrough.tsx` |
| Actualiser les VM | `production`, `date`, `ops`, `chapters`, études de cas, articles et CV datés | `Lab.tsx`, `scene/`, aperçus 10 et 11 |
| Modifier une activité | `enterprise`, `business`, `contact` | `Journal.tsx` |
| Ajouter un article | `articles` | `Journal.tsx`, `[locale]/[slug].tsx` |
| Mettre à jour la scène | `chapters`, 12 aperçus | `scene/`, `Tour.tsx`, `deck/Model.tsx` |
| Modifier un oral | `resume`, `training`, `articles`, `projects` | `deck/`, `scripts/presentation.mjs`, `scripts/handouts.mjs` |

Les chemins des composants sont relatifs à `apps/portfolio/components`. Les styles sont sous `styles/`. Le modèle de contenu est dans `lib/model.ts`. Le générateur contrôle la structure avec le compilateur TypeScript avant de produire le site. Les champs non prévus doivent être explicitement définis et revus au préalable. Éviter les sauts de ligne dans les titres, sauf le séparateur des titres de la visite. La barre verticale sépare français et anglais. Un nom propre peut être commun.

## Créer une fiche

1. Choisir un identifiant ASCII court en minuscules avec des tirets. Une URL existante doit rester stable. Les articles occupent les identifiants commençant par `veille-`.
2. Documenter `lead`, `role`, `work` et `result`, en précisant qui a contribué. Utiliser un statut vérifiable. Les valeurs de `context.mode` distinguent la pratique personnelle, le TP, le binôme, le collectif et le pilotage assisté.
3. Décrire dans `study` le point de départ, la décision, les observations reformulées, les limites et les sources publiables. Les lignes `rows` sont des couples libellé et détail. Les liens `refs` doivent être en HTTPS. Les animations `walkthrough` ont quatre nœuds et chaque étape en désigne un, numéroté de 0 à 3.
4. Associer les compétences déjà présentes et ranger chaque nouvelle étiquette dans une seule famille. Les blocs E5, E6 et E7 représentent des rapprochements pédagogiques, sans attestation du jury. Les exemples liés dans la rubrique Formation doivent renvoyer à des projets qui citent le même bloc.
5. Contrôler le rendu écran et la fiche imprimée dans chaque langue. Ne pas utiliser des mots de passe réels pour les démos. Ne pas reproduire de données d’entreprise, de tiers ou de documents administratifs.

## Chronologie, concours et émissions

- `story`, `milestones` et les cinq entrées de `labCaptions` pilotent le récit. Les trois premières vues du laboratoire correspondent à G5, G6.0 et G6.1. Les deux suivantes décrivent le réseau et les sauvegardes. Ne confondre ni les générations de l’annuaire et du matériel, ni les vérifications prévues dans un plan et les mesures obtenues. Relire aussi la fiche de migration, les chapitres, les photos, le CV et les présentations.
- `watchFocus` et `watchIntro` alimentent la veille. `security.achievement` est une réalisation collective facultative et fournit une diapositive au choix. Ne pas en déduire une certification. La version courte du CV utilise ses propres textes.
- La fiche `radio` accepte dans ses références des URL de la forme `https://www.youtube.com/watch?v=IDENTIFIANT`. Conserver les liens directs. Le composant `Broadcasts` ne crée le lecteur externe qu’après sélection et le retire à la fermeture. Le test automatisé intercepte la requête. Vérifier séparément la disponibilité des vidéos.
- Pour afficher un âge, écrire seulement le nombre d’années dans le texte d’introduction et le revoir chaque année. Ne pas ajouter la date de naissance au profil. Le champ `contact.tel` est exclusivement professionnel.

## Fichiers et versions

Les fichiers photo sont contrôlés, jamais chargés depuis un chemin utilisateur par le navigateur. Lorsque la capture de la vitrine est activée, le jeu externe comporte également `business.webp`. Le nom et le numéro de version proviennent du paquet dédié. Un changement de version doit rester limité à ce paquet et à son verrou.

Une sauvegarde de livraison doit inclure les octets du profil, ses photos et rendus, les captures de contrôle, le paquet DEV et les empreintes. Dans le répertoire privé, conserver une arborescence `releases/<version>-<commit>/`. Pour reprendre un lot, extraire l’archive dans un dossier de travail vide et repartir de sa version Git. Les PDF peuvent porter une date de production différente à chaque compilation. La comparaison HTTPS se fait avec l’export exact utilisé pour la livraison.

## Particularités des documents

Le QR code DEV est destiné à un profil public déjà accessible. Le QR de l’export sans préfixe pointe vers le domaine personnel et ne doit être diffusé qu’après la bascule. Les versions sans téléphone et les fiches de compétences retirent le numéro du PDF. Le HTML de contact et les variantes complètes continuent à l’inclure. Une décision différente doit être traitée sur tous les supports concernés.

Les données réelles ne doivent jamais être copiées dans `example/`. Les fichiers PDF et les supports de présentation personnalisés sont des sorties privées. Ne pas conserver les rapports de tests avec les sources publiées.

## Fiches E5 et synthèse

Le profil privé peut fournir `e5.groups` dans l’ordre C à H de l’annexe 6, avec les intitulés français et leur traduction. Les six groupes du modèle 2026 comportent 6, 3, 3, 3, 3 et 4 sous-compétences. Les codes internes reprennent la colonne et la position du libellé à partir de 1. Ils ne constituent pas une numérotation officielle.

Chaque entrée de `e5.cases` renvoie à une fiche du catalogue liée à E5 ou décrit un sujet rattaché à la veille ou au parcours via `subject`. Le triplet de chaque élément de `matches` associe une sous-compétence, une explication et le numéro d’une production de la même fiche. Conserver les pièces originales hors du dépôt et de l’export. Une correspondance pédagogique reste une proposition. La validation relève de l’établissement.

Les champs start et end suivent le format JJ/MM/AA. Pour les TP, prendre la date de création de la première production du candidat et la dernière écriture du livrable correspondant. Écarter les sujets distribués et les copies ultérieures de présentation. Préciser dans basis la nature du repère (production, historique Git, relevé ou publication). Distinguer une période documentaire de la date de mise en service.

Les projets antérieurs, personnels et indépendants sont recevables selon les indications du propriétaire. Ne pas les reclasser comme missions chez son employeur. Une réalisation peut relever de plusieurs épreuves. Les champs org, setting et mode précisent le contexte. Chaque entrée de proofs résume une production publique. Le champ subject permet de décrire un travail de veille ou de parcours rattaché à une rubrique du site. La synthèse compte les sous-compétences distinctes. Les intitulés à documenter restent visibles. Aucune quantité de réalisations n’est imposée.

## Pièces réservées au jury

Seuls les extraits anonymisés et autorisés sont destinés à ce lecteur. Ne jamais placer un original d’entreprise ou une clé dans le dépôt, le profil ou le répertoire public.

1. Préparer extraits.json dans un dossier privé séparé du contenu de publication. Chaque entrée comprend un titre (title), une provenance (source) et des lignes (rows) de quatre chaînes.
2. Depuis apps/portfolio, exécuter `node scripts/pack-jury.mjs <dossier-prive> <lot-editorial>`. Le programme génère une clé aléatoire lors de la première exécution. Cle-jury.txt reste dans le dossier privé. Le contenu chiffré jury.enc est écrit dans le lot éditorial externe.
3. Construire depuis le lot. Seule la page statique avec données chiffrées est exportée. La clé doit être remise séparément. Éviter les URL et les journaux. Le lecteur ne propose ni identité nominative ni révocation individuelle. Pour changer la clé, préparer un nouveau dossier privé, générer un nouveau lot et remplacer la publication. Les copies déjà récupérées restent lisibles avec leur ancienne clé.
4. Essayer une clé incorrecte puis une clé valide. Vérifier la fermeture, le rechargement et le verrouillage après cinq minutes sans interaction. Contrôler l’absence du secret et des pièces en clair dans l’export avant livraison.

## Étude du studio

Le champ facultatif `studio` porte les deux prix par poste et le sous-total réseau en centimes, avec la plateforme retenue. Mettre à jour aussi les textes du projet et de la synthèse, le CV et l’extrait jury si le statut évolue. Les deux fiches liées utilisent `relatedCase`. Distinguer une estimation datée, une commande et la recette du matériel installé. La simulation de perte de liaison est pédagogique. Ne déduire aucune mesure de continuité du schéma ou des cartes de couverture. Les documents de conception internes, les plans des locaux et les noms de tiers restent hors de l’export.

La ligne supplémentaire de l’annexe de travail précède les rubriques d’entreprise. Les pièces jury sont préparées séparément. Toujours vérifier la concordance des périodes et la conservation des deux rubriques après ajout de lignes.

## Visites 3D

Le profil avec étude de studio active la galerie et les visites. Les cartes sont ajoutées dans la rubrique des réalisations. L’accueil personnel reste indépendant. Les liens par scène se trouvent dans `components/Immersions.tsx` et dans `scripts/search.mjs`.

| Ancre | Contenu | Étapes | Durée |
|---|---|---:|---:|
| `#histoire` | G1 à G6.1 | 7 | 42 s |
| `#reseau` | Réseau, hôtes, copies, supervision et secours | 9 | 54 s |
| `#studio` | Maquette du studio | 7 | 42 s |
| `#pc` | Montage et choix de plateforme | 10 | 55 s |
| `#ia` | Parcours d’une question de démonstration | 6 | 36 s |
| `#boutique` | Ouverture, identité, bureau, caisse, secours et retour | 6 | 54 s |

Le champ facultatif `storeTour` relie les fiches au parcours boutique. La première fiche ainsi marquée possédant un scénario interactif fournit le nom public et le lien de retour. Les vues de repli du magasin sont calculées dans chaque langue. Les liens externes au fichier autonome nécessitent Internet. Ne pas déduire une restauration effective de la démonstration.

Les URL sont de la forme `bundle/immersion-fr.html#studio` ou `bundle/immersion-en.html#studio`. Les fichiers de scène sont dans `immersion/`. Le catalogue concerne les libellés, le lecteur pilote le temps et la caméra, et le moteur instancie les modèles. Pour changer le parcours, synchroniser les positions de caméra, le catalogue, les durées des cartes, les repères et les contrôles correspondants dans `tests/immersion.mjs`. Vérifier en particulier la lisibilité des écrans et le positionnement des annotations sur les composants lors des rotations.

Le modèle de données du lecteur utilise uniquement les effectifs par hôte, la date d’inventaire, les étapes historiques et les budgets publics de l’étude de studio. Vérifier les textes associés lorsque le matériel change. Les questions IA sont classées sur l’appareil en trois thèmes prédéfinis. Ne brancher aucune API métier ou source d’infrastructure dans le navigateur. Les maquettes doivent rester schématiques et ne doivent pas reproduire de plan réel ni de repère interne.

Depuis `apps/portfolio`, compiler avec le profil externe puis exécuter `npm.cmd run immersion`. L’export des vues fixes par `scripts/tour-posters.mjs` utilise le navigateur de construction et requiert WebGL 2 sur ce poste. Les visiteurs peuvent parcourir ces vues fixes sans WebGL. La préférence de réduction des animations évite les mouvements de caméra automatiques. La musique nécessite une action du visiteur.

Les deux pages autonomes `artifacts/immersions/immersion-fr.html` et `immersion-en.html` contiennent les modèles, les vues fixes et la musique. Conserver les deux fichiers côte à côte pour changer de langue et joindre la licence Three.js. Les liens vers le reste du portfolio nécessitent le réseau. Le film de démonstration, son script local de rendu et les captures sont archivés dans le lot privé. La compilation normale ne réencode pas le film.

## Vérifier les renvois après chaque mise à jour

1. Dans le profil privé, associer à chaque production un résumé publiable au même indice dans `proofs`. Numéroter les pièces de `matches` à partir de 1. Distinguer action personnelle, pilotage des agents, observation et simulation. Consigner les références exactes et les limites dans un registre privé.
2. Après génération du site et de ses PDF, lancer depuis `apps/portfolio` les commandes `npm.cmd run review` et `python tests/pdf-links.py` (dépendance Python `pypdf`). Vérifier que les renvois du PDF atteignent les résumés en annexe et ceux du HTML le détail ouvert. Chaque fiche peut également cibler un extrait chiffré par son identifiant.
3. Vérifier la concordance avec les deux versions de l’annexe de travail. Compter une seule fois les codes distincts couverts par plusieurs fiches. Garder hors de l’archive de consultation les originaux, le registre, le suivi personnel et la clé. Tester le dossier décompressé hors connexion, puis les liens externes vers le portfolio sur DEV.

## Relier une expérience à un dossier

Dans le profil privé, le champ facultatif `project` d’une expérience contient l’identifiant d’une réalisation existante. Le mode `familial` distingue une intervention dans une entreprise familiale. Les réalisations portant le même libellé bilingue `series` se référencent entre elles. Choisir un libellé stable et distinct par dossier. Vérifier la navigation depuis l’expérience dans les deux langues, la fiche de compétences imprimée et la priorité des résultats de recherche existants. Un mot présent dans le texte d’une fiche peut être trouvé sans l’ajouter aux alias prioritaires.

## Fiches en milieu professionnel

Utiliser le mode `apprentice` et le champ facultatif bilingue `context.participation` pour afficher le rôle exercé. Dans `e5.cases`, le champ `workplaceYear` vaut 1 ou 2. Sans cette propriété, la réalisation reste dans la rubrique formation et autres projets. Si les dates précises ne sont pas publiables, `periodLabel` remplace `start` et `end` par une période indicative bilingue. Utiliser un tableau `matches` vide uniquement avec une justification `pending`. Laisser les coches de cette ligne vides dans l’annexe.

Les résumés décrivent uniquement les observations et les résultats confirmés. Ne copier aucune pièce brute dans le profil ou dans le lot jury. La directive noindex de DEV ne constitue pas un contrôle d’accès. Conserver les lots éditoriaux DEV et public séparés tant que leurs contenus diffèrent.
