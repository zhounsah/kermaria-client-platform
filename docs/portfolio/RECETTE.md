# Recette du portfolio 2.0.0-rc.2 · 13 décembre 2026

Révision applicative `9791d72`, release DEV `portfolio-9791d72-20261213141706`. Lot précédent pour revenir à la RC1 uniquement : `portfolio-f944a8e-20261213132033`. Archive DEV SHA-256 `8075e21e5e0230685f98729644e35049aa425a84959a8b4c23010e709c301d38`.

Le champ bilingue `introduction` du profil est requis. Il comprend `school`, `region` (mention complémentaire, par exemple la promotion), `role` et `text`. Le premier chapitre de la visite décrit désormais le matériel. Garder les champs CV indépendants. Pour revenir à la RC1, reprendre également le profil archivé avec cette version.

Contrôles réussis sur le profil personnalisé, 32 pages, 8 largeurs simulées, deux langues, menu mobile, présentation, galerie, PDF et chapitres. Chargement 3D différé sur la page principale. Navigation directe vérifiée sur les arrêts techniques. Deux nouveaux visuels sociaux générés par rendu du premier écran. 116 fichiers DEV identiques à l’export local via HTTPS, noindex vérifié. Identifiants de build commerciaux DEV et PROD inchangés. Aucun changement de routage public. Refaire la recette à la racine avant la bascule.

# Recette du portfolio 2.0.0-rc.1 · 13 décembre 2026

Branche `codex/portfolio-v2-rc` issue de `origin/main` à `8f00f8e`. Révision applicative livrée `f944a8e`. Le lot est une RC sur DEV. Aucune mise en production ni fusion. La version de la vitrine n'a pas changé.

## Résultats

- `npm run check:web` à la racine réussi à la relance. Trois avertissements ESLint préexistants. La première exécution a signalé un avis npm sur Next.js 16.4.3. Ce sujet du portail commercial doit être traité séparément. La RC statique utilise Next 16.5.1 avec un audit npm de ses dépendances d'exécution sans avis au moment de la mesure. Aucun changement dans les paquets racine, WEBPORTAL, API ou shared.
- Le profil exemple compile et passe les tests. La recette personnalisée génère 32 pages utiles, soit 2 accueils, 2 CV interactifs et 14 études de cas par langue. Quatre PDF A4 d’une page, deux par langue. Un format linéaire est prévu pour les candidatures. Aucun logiciel de recrutement tiers n’a été testé.
- Construction, lint, contrôle TypeScript et contrats applicatifs du portfolio réussis. Parcours Edge local et HTTPS DEV validés sur huit largeurs simulées. Contrôles de navigation, thème, présentation, galerie, chapitres, filtres et absence d'erreur console. Aucun test sur un téléphone physique.
- Les 114 fichiers récupérés en HTTPS sur DEV correspondent à l'export local par empreinte SHA-256. Les documents HTML sont livrés en noindex. Accueil, connexion, tarifs, portfolio historique et readiness DEV en HTTP 200. La comparaison par contenu avec le WebPortal DEV initial ne donne aucun écart hors dossier ajouté, cache de travail et archive technique.
- La version au chemin racine passe les tests en local avec 32 entrées sitemap. Les deux exemples de routage passent le contrôle de syntaxe Nginx en configuration isolée, sans rechargement. Les redirections réelles et le certificat après bascule restent à valider.
- Les notes de laboratoire sont des retours d’expérience. Les missions détaillées en entreprise, les anciennes générations non documentées, les certifications futures et les vues supplémentaires des produits ne sont pas inventées.

## Livraison DEV reproductible

Vérifier à chaque fois le lien actif, sa cible sous `/opt/kermaria/releases-dev/`, les empreintes, la santé DEV et l'absence de livraison concurrente. Construire depuis les sources visées avec le profil externe. L'archive doit provenir exclusivement du répertoire `out/` validé. Ne jamais l'archiver dans Git. Utiliser un répertoire temporaire privé et une archive tar.gz. Sur le poste, depuis `apps/portfolio`, préparer le paquet avec ces commandes.

```powershell
tar -czf artifacts/portfolio-dev.tar.gz -C out .
Get-FileHash artifacts/portfolio-dev.tar.gz -Algorithm SHA256
```

Transférer le paquet et `scripts/portfolio/install-dev.sh` vers WEBPORTAL avec le compte de livraison. Vérifier le script et les chemins avant exécution sur le serveur. Arguments du script, dans l'ordre prévu.

1. chemin de l'archive tar.gz de confiance
2. empreinte SHA-256 attendue en minuscules
3. chemin absolu de la release DEV observée juste avant livraison
4. origine HTTP locale du WebPortal DEV sur son adresse d'écoute et le port 3100
5. révision Git courte du lot

Le script compare la copie à la release active et vérifie le BUILD_ID. Il préserve les anciens répertoires, recrée le cache DEV avec ses droits et redémarre seulement le service DEV après remplacement atomique du lien. Il rétablit le lien en cas d'échec des contrôles HTTP internes. Supprimer ensuite les seuls fichiers de transfert temporaires de cette opération. Contrôler aussi le vhost depuis le poste autorisé.

```powershell
$env:TEST_URL = 'https://dev.zachary-it.fr/portfolio-v2'
npm.cmd run browser
node tests/delivery.mjs
```

Une future livraison complète du WebPortal DEV pourrait ne pas inclure ce dossier. Réappliquer l’export revérifié sur la nouvelle base DEV pour conserver l’accès.

## Références et retour arrière

- Base DEV avant la campagne : `webportal-dev-v2.2.0-rc-a8f290d`.
- Premier lot DEV : `portfolio-13d8d73-20261213131350`.
- Dernier lot DEV : `portfolio-f944a8e-20261213132033`.
- Archive DEV finale, SHA-256 `4e06eda399ea3ad0ef3a97d244d126b7a566783568d1abcd3ee0d0c3b1093fa4`.
- BUILD_ID DEV inchangé `C75LLDckHue030YYI2v75`. WebPortal de production observé `v2.2.1-hotfix.1`, BUILD_ID `W4G439NziSqjGMdCAKfVB`, lien et processus inchangés.

Pour annuler cette seule campagne, vérifier que le lien actif pointe encore vers le dernier lot ci-dessus. En cas de divergence, interrompre le retour arrière et identifier les changements concurrents. Vérifier l'intégrité, le cache et le BUILD_ID de la base DEV antérieure. Préparer un nouveau lien temporaire vers cette base sous `/opt/kermaria`, le substituer atomiquement à `webportal-dev` puis redémarrer uniquement `kermaria-webportal-dev.service`. Recontrôler les cinq URL de référence et le retour 404 de l’URL ajoutée. Aucune restauration SQL, aucun changement de service de production. Cette procédure n’a pas été déclenchée.
