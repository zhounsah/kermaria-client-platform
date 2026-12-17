# Suivi du portfolio personnel

État du 17 décembre 2026 après livraison de `2.0.0-rc.20` sur DEV. La [recette](RECETTE.md) identifie le code, l’archive et le point de retour. Le code se trouve sur la branche `codex/portfolio-v2-rc`. Les données réelles restent dans un lot privé hors Git.

Le périmètre de la campagne est la refonte du portfolio personnel, la recette sur DEV et la préparation de la migration. Toute modification du site commercial, de son numéro de version, des données client et des services métier reste hors périmètre.

## État par sujet

| Sujet | État | Où le vérifier |
|---|---|---|
| Accueil personnel | Livré sur DEV | Les deux accueils présentent la personne, sa formation, son alternance et ses liens. La visite du serveur arrive après les réalisations. |
| Identité visuelle | Livré sur DEV | Monogramme, thèmes clair et sombre, préférence système et choix manuel persistant. Illustrations vectorielles, photographies du propriétaire et modèles 3D. |
| Navigation | Livré sur DEV | La recherche locale s’ouvre avec la loupe ou la touche /. Le menu mobile isole ses commandes et se ferme avec Échap ou au passage en vue large. |
| Parcours et expériences | Livré sur DEV | Sections `#path` et `#experience`. Les missions sont résumées par activité, sans pièces ni identifiants internes. |
| BTS et poursuite d’études | Livré, à relire | Section `#formation`. Douze fiches E5 datées, dont des travaux antérieurs et personnels. Dix-sept sous-compétences illustrées sur les 22 visées, avec 24 renvois aux résumés de pièces et neuf extraits réservés au jury. Les modalités de certains TP et le modèle de la session restent à vérifier. Les liens pédagogiques E5, E6 et E7 renvoient à des travaux. Aucune certification ni évaluation du jury n’est déduite. |
| Fiches de projets | Livré sur DEV | Section `#projects`, 22 réalisations déclinées dans les deux langues. Le rôle personnel, le collectif et le recours aux agents sont distingués. Sept fiches proposent une simulation, dont une synthèse du plan de migration. La radio propose trois émissions après clic et une seconde fiche consacrée à la conception du studio. |
| Compétences | Livré sur DEV | Section `#skills`, 36 compétences réparties en 7 familles. Les exemples ouvrent les fiches correspondantes. |
| Galerie immersive | Livré sur DEV et hors ligne | `#immersions`, cinq visites guidées bilingues avec repères cliquables et vues fixes. Film court en français dans le lot privé. |
| Laboratoire et visite technique | Livré sur DEV | Sections `#story`, `#tour` et `#infra`. Sept étapes de G1 à G6.1, vues G5, G6.0 et G6.1, réseau, sauvegardes, galerie et 12 chapitres sur le serveur. Seuls les serveurs virtuels de production retenus par le propriétaire sont comptés. |
| Entrepreneuriat | Livré sur DEV | Section `#zit`. Les contenus de présentation et la capture utilisée sont indépendants du site vitrine. |
| Cyber et veille | Livré sur DEV | Sections `#cyber` et `#watch`. Le résultat en équipe est séparé des certifications. Le thème de veille est confirmé et trois articles bilingues restent à relire. |
| CV et contact | Livré, diffusion à arbitrer | Deux CV interactifs et quatre PDF par langue. Seul le téléphone professionnel apparaît sur les supports avec numéro. Vérifier la diffusion de chacun avant la mise en ligne. |
| Présentation | Livré sur DEV et en local | Deux diaporamas autonomes et trois parcours modifiables. Les six versions PDF panoramiques, les notes et les éléments de relecture restent hors de l’export. |
| Mise à jour par un agent | Documenté | [Maintenance du contenu](MAINTENANCE.md), profil bilingue validé à la compilation et exemple public. Aucune interface d’administration supplémentaire. |
| Livraison réversible | Testé sur DEV et en simulation | [Recette](RECETTE.md). La bascule DEV a eu lieu. Les scénarios de panne ont été simulés dans des répertoires isolés. |
| Domaine personnel | Préparé, en attente | Export à la racine, sitemap et exemples Nginx vérifiés localement. [Procédure de migration](MIGRATION.md). La production est inchangée. |

## Justificatifs à compléter

Les essais de laboratoire distinguent le pilotage des agents IA de l’exécution des tests. La recette de reprise porte sur le service de gestion. Cinq repères locaux restent ouverts.

| Repère | Trace recherchée |
|---|---|
| C6 | Règle d’usage et contrôle daté de son application. |
| D1 | Demande réelle, qualification, orientation et suivi. |
| D3 | Incident applicatif réel avec diagnostic et vérification. |
| E2 | Mesure de visibilité sur des périodes comparables après les corrections techniques. |
| G3 | Accompagnement effectué et retour d’un utilisateur. |

## Relecture avant diffusion

1. Vérifier les dates, les responsabilités et la formulation à la première personne dans les deux langues. Les pièces originales et les informations internes de l’employeur restent hors publication.
2. Relire le périmètre des données techniques, le rôle des agents IA, les illustrations pédagogiques et les textes de veille. Les totaux proviennent d’un relevé daté. Un taux annuel de disponibilité exige des mesures représentatives.
3. Vérifier la sélection des photos et les droits des tiers. Décider quels contacts et quelles variantes PDF rendre accessibles. Contrôler également les liens, le QR et les métadonnées des documents générés.
4. Essayer la navigation sur un téléphone physique, une projection et les technologies d’assistance disponibles. Refaire la recette à chaque changement de contenu.
5. Le propriétaire décide séparément de la fusion et de la mise en production. La présence d’un export local et le succès de la recette DEV ne valent pas accord de publication.
