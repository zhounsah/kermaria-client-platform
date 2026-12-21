# Mémoire commune — Kermaria / Zachary IT

> Source commune pour Codex et Claude Code. Lire d'abord ce fichier puis les topics pertinents.
> Les secrets ont été expurgés lors de la fusion du 2026-08-15.

## Règles de vérité

- Le code, les tests, la configuration réellement lue et l'état live priment sur cette mémoire.
- Les informations d'exploitation datées doivent être revalidées avant modification ou déploiement.
- `archive/` est un historique de recherche, **pas** la vérité courante.
- Voir [SHARED_MEMORY_POLICY.md](SHARED_MEMORY_POLICY.md).

## État courant / informations récentes

### Portfolio personnel — 21 décembre 2026

- [Portfolio V2](topics/portfolio-v2.md) publié en production sur https://zacharyhounsa.ovh/ en 2.0.0-rc.22 et en DEV en 2.0.0-rc.23, version indépendante de la vitrine. Voir le [suivi](../docs/portfolio/SUIVI.md) et la recette avant une nouvelle livraison.

### Zachary IT v2.2 en production — 31/10/2026

- `codex/release-v2.2.0` consolide la refonte publique et Assistance Billing V2. Le propriétaire a autorisé les migrations 103–107, le libre-service des six abonnements et le Checkout de tout le catalogue éligible, stockage compris sur la preuve KoXo DEV. PROD utilise le Web v2.2 corrigé `98a1d6c`, l'API v2.2 et les cinq migrations ; les CGV approuvées sont publiées et les deux drapeaux Checkout sont ouverts. Santé HTTP 200, panier/quantités et pages principales vérifiés sans règlement réel. La mesure Lighthouse PROD corrigée donne performance 72/72, accessibilité 100/100, SEO 100/100, LCP environ 6 s et CLS 0/0. Le premier paiement réel, son webhook, BPCE et le quota stockage client PROD doivent être surveillés ; la résiliation Billing V2 reste manuelle. Voir [zachary-v2-2-release-2026-10-31.md](topics/zachary-v2-2-release-2026-10-31.md) et `docs/releases/V2.2.0.md`. Les lignes historiques ci-dessous décrivant des changements « non commités » ou un Web DEV antérieur ne reflètent plus cet état de release.

### Frontend public PR #1

- La recette du 2026-10-30 sur `codex/zachary-it-refonte-ready` a réduit les animations continues, rendu l'introduction non bloquante, puis donné au rail, à la méthode et aux lignes de services des mouvements courts. Le hub Assistance explique désormais l'intérêt d'un abonnement face à une intervention ponctuelle avec des bénéfices tirés des six formules. Dix scénarios Playwright desktop/mobile et les contrôles web/SEO passent ; la release Web DEV active est `webportal-dev-assistance-value-pr1-20261030`. Les changements restent non commités. Voir [frontend-premium-pr1.md](topics/frontend-premium-pr1.md) et `docs/FRONTEND_PREMIUM_PR1_2026-10-30.md`.
- Audit local du 31/10/2026 sur ce même worktree : écran d'introduction retiré pour afficher immédiatement le hero et son CTA, fallback d'accueil enrichi, erreurs du rappel diagnostic rendues accessibles. `npm run validate` et la recette Chromium locale passent ; aucune livraison DEV/PROD de ces nouvelles corrections. Voir [zachary-site-audit-2026-10-31.md](topics/zachary-site-audit-2026-10-31.md) et `docs/AUDIT_ZACHARY_IT_2026-10-31.md`.

### Correctif de présentation Tarifs

- `v2.1.1-hotfix.5` remplace `(montant HT, estimation France)` par
  `(montant HT)` dans les cartes de `/tarifs`, sans changer les montants ni
  les calculs. Voir `docs/releases/V2.1.1_HOTFIX_5_TARIFF_HT_LABEL.md`.
- `v2.1.1-hotfix.4` réserve dans chaque carte une ligne pour le lien
  secondaire, afin d'aligner les boutons principaux d'une même rangée sur
  `/tarifs`. Changement CSS du WebPortal uniquement. Voir
  `docs/releases/V2.1.1_HOTFIX_4_TARIFF_ACTION_ALIGNMENT.md`.
- `v2.1.1-hotfix.3` retire de `/tarifs` la phrase fiscale répétée dans le
  catalogue et les cartes. Aucun calcul, Checkout, document ou paramètre
  fournisseur n'est modifié. Voir `docs/releases/V2.1.1_HOTFIX_3_TARIFS_COPY.md`.

### Recette TVA privée (préparation locale du 2026-10-14)

- Depuis la base immuable `v2.1.1` / `5ce2898`, le correctif
  `v2.1.1-hotfix.1` ajoute une seule fenêtre de Checkout Stripe Live à
  5,90 € TTC pour un compte de test authentifié, avec drapeaux publics API et
  Web fermés. Le webhook et le rapprochement restent actifs une fois la
  fenêtre expirée ; l'exception BPCE du premier PDF exige une preuve réglée
  et le profil émetteur exact. La publication technique ne vaut pas
  activation du paiement ; revalider l'état de production avant toute
  recette. Voir `docs/releases/V2.1.1_HOTFIX_1_PRIVATE_VAT_TEST.md`.

### Version

- **Historique avant transition TVA : v2.1.0** déployée le 2026-10-07 depuis le tag immuable
  `v2.1.0` / commit `09737e2`. L'API SRV-13 gardait ce paquet. Le WebPortal SRV-12
  portait en plus le correctif de libellés `v2.1.0-hotfix.1` / `0f7d652`, sans
  changer la version affichée ; les anciens runtimes sont conservés.
  Migrations 098–101 appliquées à `kermaria` après sauvegarde vérifiée.
  L'approbation automatique des inscriptions reste désactivée par défaut.
  La revue métier et juridique par le propriétaire reste à terminer.
  Preuves : `docs/releases/V2.1.0.md`,
  `docs/releases/V2.1.0_HOTFIX_1.md` et `docs/CURRENT_STATE.md`.
- **État live vérifié le 2026-10-14** : HEAD Git `5ce2898`, Web PROD sur
  `/opt/kermaria/releases/v2.1.1-5ce2898-prod`, API PROD DLL SHA-256
  `2A9028ECC8CA15BFD91CED5742F3B0AAC0407822C561A551CBF663935519EE61`.
  La configuration API PROD a été enrichie du Tax Rate Stripe Live FR 20 %
  inclusif et du numéro TVA vendeur ; confirmation EI `false`, nouveaux
  Checkout toujours fermés. Sauvegardes, hashes et santé :
  `docs/releases/V2.1.1_VAT_RUNTIME_CONFIG_2026-10-14.md`.
- **v2.0.0.0 (2026-08-25)** : bascule Billing V2-only, migrations 070/071. Voir [billing-v2-only-cancellation.md](topics/billing-v2-only-cancellation.md).
- Historique : v1.4.0.1 (2026-08-20) a migré le diagnostic public vers Billing V2 ([billing-v2-public-diagnostic.md](topics/billing-v2-public-diagnostic.md)) ; v1.4.0.0 a livré le socle Billing V2.
- **Livraison DEV des 2026-10-29/30** : un service Assistance & maintenance à six paliers Billing V2, migrations 103/104/105 sur `kermaria_dev`, mode devis. Le Web DEV actif `webportal-dev-assistance-tiers-ordered-pr1-20261030` reprend la PR #1 depuis `codex/zachary-it-refonte-ready`, conserve le choix de formule jusqu'au devis, anime les sections éditoriales et explique sur le hub l'intérêt d'un abonnement face à une prestation ponctuelle sans inventer de garanties. API et migration restent dans le worktree `codex/frontend-premium-20261030`. Aucun achat réel ni commit. Voir [assistance-maintenance-billing-v2.md](topics/assistance-maintenance-billing-v2.md) et `docs/releases/ASSISTANCE_MAINTENANCE_DEV_2026-10-29.md`.

### Billing V2 — fiches récupérées des anciennes conversations (2026-09-17)

- Les transcripts Claude de juillet à août 2026 se trouvaient sur l'ancien système (`E:\Users\zhounsah\.claude\projects`). Le 2026-09-17, ils ont été recopiés sans écrasement vers le profil courant, puis relus. Ce qui manquait dans `.ai/` a été promu après vérification dans le code :
  - [billing-v2-additional-users.md](topics/billing-v2-additional-users.md) : Phase 4 USER-ADDITIONAL, remise du mot de passe chiffrée et atomique, export fail-closed, absence d'oracle cross-customer.
  - [billing-v2-only-cancellation.md](topics/billing-v2-only-cancellation.md) : suppression du legacy, `pending_cancellation`, résolveur d'ancre provider, PayPal en deux gestes, conservation des droits payés.
  - [pieges-sql-et-preuves.md](topics/pieges-sql-et-preuves.md) : défauts SQL invisibles des suites mock (littéral brut, `<=>`, lien AD transféré, `objectGUID`).
  - [billing-v2-provisioning-rule-administration.md](topics/billing-v2-provisioning-rule-administration.md) : administration des règles de provisioning Billing V2, bornée au modèle groupe AD/user et à la table d'autorité unique.

### Environnement DEV isolé (2026-09-21)

- Stack DEV parallèle sur SRV-12 (:3100), SRV-13 (:5100) et SRV-06 (`kermaria_dev`), garde-fous `APP_ENV` bloquants (code 78). L'installateur API DEV est fail-closed depuis `2ba96ed` : il valide et préserve le JSON runtime existant, et n'accepte un rafraîchissement de secret que par opt-in `DEV_API_*` non exécuté. Pièges restants : variables Machine PROD sur SRV-13, triggers + binlog, pare-feu SRV-13 désactivé par GPO. Détail : [dev-environment.md](topics/dev-environment.md), runbook `docs/DEV_ENVIRONMENT.md`.

### Centre de configuration administrateur (2026-08-29)

- Chantier **local, non poussé, non déployé**. Une revue finale indépendante
  avait conclu NO-GO ; les huit bloqueurs sont fermés. Détail :
  [admin-configuration-center.md](topics/admin-configuration-center.md),
  spécification `docs/ADMIN_CONFIGURATION_CENTER_IMPLEMENTATION.md` (section 37
  pour le lot correctif).
- Invariants à ne pas défaire : mutation + révision dans **une seule
  transaction** avec `SELECT … FOR UPDATE` qui sert à la fois de contrôle de
  version et de relecture de la valeur remplacée ; un échec de stockage lève et
  remonte `*_STORAGE_UNAVAILABLE`, jamais un conflit de version ; l'amorce des
  modèles de démonstration est tout ou rien, vacuité vérifiée *dans* la
  transaction.
- **Les autorités KoXo sont désormais appliquées, pas seulement affichées.** Le
  garde est dans `LdapActiveDirectoryService` (7 méthodes de cycle de vie), pas
  route par route ; les groupes de services restent le mandat de l'API.
  `/internal/profile/password` passe par le relais KoXo et le déplacement LDAP
  de `DemoConversionService` est supprimé.
- **Remise du mot de passe à KoXo rendue atomique (2026-08-29).** Le secret
  destiné à KoXo, le condensat du portail et l'état `pending` sont écrits par
  **une seule transaction** — le mot de passe est scellé sans écriture, puis le
  chiffré est écrit avec le condensat. Déposés l'un après l'autre, ils
  laissaient KoXo appliquer plus tard à l'annuaire un mot de passe que le portail
  ignorait. Un réordonnancement crée la panne symétrique : ne pas « simplifier »
  vers deux écritures successives. Même correction sur `SignupService`.
- **La version d'un régime fiscal ne peut pas être un décompte** :
  `TryDeleteScheduledAsync` supprime réellement une ligne, donc le décompte
  redescend et un `expectedVersion` périmé redevient valide. Version monotone
  explicite, migration `080` (additive, non appliquée).
- **Limite de preuve** : validations en persistance **mock** uniquement. Le
  verrouillage InnoDB n'est **pas** exercé ; migrations `079` et `080` non
  appliquées. Aucune base de test n'est accessible (`kermaria_migrator` n'a de
  droits que sur la base de production) : protocole reproductible en section
  38.4 de `docs/ADMIN_CONFIGURATION_CENTER_IMPLEMENTATION.md`.

### Vitrine, SEO et éditorial

- **Refonte professionnelle Zachary IT (DEV 2026-10-28, pas PROD)** : la branche
  `codex/zachary-it-refonte-ready` conserve les hotfixes d'`origin/main`.
  Après refus du premier rendu trop neutre, la direction visuelle actuelle
  s'inspire du rythme animé d'enzonaute.me : héros partagé, ligne de titre
  cyclique issue d'un film fourni, sections expressives, View Timelines et
  mouvement réduit. WebPortal DEV, contenus CMS via BFF, audit argumenté, charte, captures et
  recette responsive/accessibilité/performance :
  [site-refonte-professionnelle-2026-10-28.md](topics/site-refonte-professionnelle-2026-10-28.md)
  et `docs/rapport-refonte-site.md`. L'API DEV n'a pas été redémarrée à cause
  des intégrations externes actives ; la PROD n'a pas été modifiée.
- **Refonte UX et CMS (DEV 2026-10-05, PROD 2026-10-07)** : accueil,
  parcours publics et footer réorganisés via un constructeur versionné,
  demandes de données personnelles par utilisateur, médiathèque, et option
  d'approbation automatique après vérification e-mail. Migrations `099` à
  `101` appliquées à `kermaria_dev` après sauvegarde physique ; API DEV SRV-13
  et WebPortal DEV SRV-12 livrés sous Next.js 16.3.8 et prêts. La release Web
  DEV du 2026-10-06 simplifie aussi les descriptions Billing V2 de `/tarifs`
  et `/formules`, sans toucher aux prix. Le fichier d'environnement DEV a été
  restauré à son empreinte antérieure après qu'un installateur a omis la liste
  IP KoXo ; le script est corrigé et refuse désormais son absence. Le parcours
  de demande, la remise privée du fichier et la restauration CMS sont vérifiés
  sur MariaDB DEV. Une cinquième livraison API/Web lit le mode d'inscription
  effectif et affiche l'étape manuelle sur la vitrine DEV ; la lecture API
  `enabled=true/autoApprove=false` est vérifiée, et la configuration Web DEV
  reste inchangée. Une sixième livraison rend la page publique des demandes de
  données éditable, avec accès obligatoires, sauvegarde/restauration vérifiées
  sur MariaDB DEV. Une septième livraison Web DEV fait réutiliser à l'aperçu
  du constructeur le rendu des blocs publiés, tout en gardant ses liens et
  formulaires inertes ; l'inspection visuelle administrateur reste à faire.
  Une huitième livraison Web DEV traduit les paliers et résumés du parcours
  offre/panier sans changer les prix ni les codes : le choix Performance a
  donné 20,80 € contre 15,80 € pour Essentiel via le devis serveur. Une
  neuvième livraison API/Web DEV place les quatre fiches de formule dans un
  modèle commun du constructeur, avec le configurateur obligatoire et les
  prix toujours issus de Billing V2 ; les quatre rendus mobiles sont vérifiés.
  Une dixième livraison API/Web DEV sépare fiche d'offre, panier, revue avant
  paiement, profil client et catalogue admin en modules métier protégés. Une
  archive Web intermédiaire avait placé les assets au mauvais niveau (404),
  puis le lien DEV a été remis sur la version précédente avant livraison du
  paquet corrigé ; scripts, logos et parcours public répondent maintenant.
  Une recette complémentaire le 2026-10-07 a vérifié via BFF les rôles admin/
  client, la publication/restauration du catalogue admin sur MariaDB DEV et
  les refus 401/403 sur les demandes et fichiers privés. Le mode d'inscription
  DEV est manuel ; le parcours e-mail et l'isolation entre deux clients
  n'étaient pas encore éprouvés à cette étape.
  Le propriétaire a ensuite autorisé Gmail/Outlook. Le modèle d'e-mail de
  vérification, qui annonçait à tort une revue manuelle en mode automatique,
  a été corrigé et livré dans l'API DEV. L'allowlist DEV élargie uniquement
  pour l'essai a été restaurée à l'identique après expiration du premier
  hCaptcha ; aucun e-mail ni compte n'avait alors été créé. La suite de la
  recette a créé un compte fictif Outlook en mode manuel et un alias Gmail
  fictif en mode automatique : e-mails reçus, vérification, approbation,
  définition des mots de passe par le titulaire et connexions DEV constatées.
  Le lien de vérification automatique répété n'a créé ni seconde approbation
  ni second e-mail. Le mode manuel et l'allowlist initiale sont restaurés.
  Les demandes de données Outlook et du premier client DEV sont isolées dans
  les deux sens ; l'alias Gmail voit une liste vide et un 404 sur la demande
  Outlook. L'aperçu de l'accueil a été inspecté dans la session admin ; le
  contraste sur la photo a été corrigé et livré en DEV, avec mise à jour du
  brouillon vérifiée puis annulée. Le test smoke couvre l'échec du courriel
  d'approbation automatique et son rejeu ; aucune panne SMTP réelle n'a été
  provoquée. AD/KoXo et les paiements ne sont pas éprouvés en réel dans cette
  recette. Voir
  [site-ux-cms-data-requests.md](topics/site-ux-cms-data-requests.md)
  et [DEV_UX_CMS_2026-10-05.md](../docs/releases/DEV_UX_CMS_2026-10-05.md).
  La validation globale `npm run validate` a été relancée et passe sur ce
  worktree sans `APP_ENV` hérité. Le script de livraison Web DEV résout
  maintenant son fichier de configuration par défaut dans le corps du script
  (PowerShell 5.1). L'API DEV applique aussi `content.publish` aux lectures de
  l'historique du constructeur et de la médiathèque, conformément à l'éditeur ;
  la session admin autorisée fonctionne après livraison. La suite a figé le
  tag `v2.1.0` (`09737e2`), validé les paquets exacts en DEV, puis sauvegardé
  `kermaria` et appliqué 098–101 avant livraison PROD. Les configurations
  externes API/Web sont inchangées. L'archive Web initiale sans dépendances
  Linux Sharp a été rejetée avant bascule ; l'archive corrigée charge Sharp
  et sert le site. Voir `docs/releases/V2.1.0.md`.

- **Référence la plus récente importée : v1.3.3.4, vérifiée en production le 2026-08-11.** Routage canonique `www` / `dashboard` / `administration`, métadonnées, robots/sitemap, favicon et vraie 404 ont été validés.
- `/ressources` est le hub public des pages SEO publiées ; `/solutions` est volontairement `noindex`.
- Le topic Claude [seo-vitrine-state.md](topics/seo-vitrine-state.md) décrit v1.1.12 au 2026-08-06 et doit donc être traité comme **historique** pour la version/état de déploiement.
- Pour le détail récent, rechercher `editorial platform` ou `canonicalisation` dans [archive/codex-task-groups](archive/codex-task-groups/).

### Déploiement / topologie

- Topologie dédiée importée : SRV-11 = edge/TLS ; SRV-12 = Ubuntu/Next webportal ; SRV-13 = Windows/.NET API ; SRV-16 = collecteur Veeam ; SRV-21 = KoXo. **Revalider les IP, services et rôles avant une opération destructive.**
- Référence détaillée : [deployment-topology.md](topics/deployment-topology.md).
- Pour SRV-12, une readiness privée ne suffit pas : vérifier aussi le symlink/release actif et la page publique exacte.
- Pour une release Kermaria, préserver le séquencement SRV-13 puis SRV-12, les sauvegardes/staging swaps et les preuves post-déploiement.

### hCaptcha / email

- Le snapshot Claude [hcaptcha-signup-state.md](topics/hcaptcha-signup-state.md) mentionne d'anciennes clés DUMMY du 2026-07-06. **Cette partie est périmée** : la mémoire Codex indique que la paire hCaptcha a été remplacée sur SRV-12/SRV-13 le 2026-08-01 et que le SMTP live a été testé avec succès.
- Référence SMTP : [smtp-ovh-live-config.md](topics/smtp-ovh-live-config.md). Les valeurs de secrets ne doivent jamais être mémorisées.

### KoXo / AD

- **Cloture Noe et preparation v2.0.3.2 (2026-10-04)** : Stripe TEST resilie,
  import de qualites avec remplacement effectue manuellement par le titulaire,
  groupes VPN/RDS retires. VPN refuse (NPS6273/65), RDS authentifie puis refuse
  (RdpCore226/0x80070005), donnees/quota conserves. Fiche XML persistante de Noe
  realignee ponctuellement sous mutex sur l'import manuel : voir le rapport.
  Pour les changements de qualites, CSV prepare automatiquement mais aucun
  lancement de KoXo ; l'import avec remplacement reste manuel et son
  automatisation est differee. Les paragraphes de recette plus anciens
  ci-dessous sont historiques. Release2032 livree DEV puis PROD, services et
  routes canoniques healthy depuis le LAN ; WAN externe toujours non validee.
  Noe revision3 acquittee CSV/XML/AD le04/10 a20:49:54 UTC.

- **Actualisation du 2026-10-04, WIP non commité** : Noé Valbrume,
  `DEV-CLI-723NSN` / `CLI-D000002`, paiement Stripe TEST confirmé et abonnement
  actif. KoXo en session 0 : quota dur personnel 64 Go, partage personnel DEV,
  écriture/relecture client vérifiée ; groupes VPN/RDS DEV présents, rejeu
  inchangé. VPN reconnecté à 16:38 avec NPS 6272 après correction du titulaire.
  Session RDS réelle prouvée le 04/10 à 03:13 ; montage P: à la reconnexion
  confirmé ensuite par le titulaire. Qualités CSV/XML KoXo/AD acquittées par
  le worker DEV (révision 1 appliquée à 14:30 UTC), migration 098 active.
  La résiliation et la conservation après retrait restent à prouver : Chrome
  bloqué sur confirmation, DNS Stripe indisponible depuis SRV-13. Le
  déclenchement manquant après réconciliation Stripe est corrigé/testé et
  livré uniquement en DEV, avec limites de reprise documentées. Voir
  [le point de reprise](topics/dev-vpn-rds-access.md).
  Les mentions antérieures « stockage headless non validé » ci-dessous sont
  historiques et ne décrivent plus ce prérequis technique.

- **Invariant (2026-09-25) : tout compte client principal a une identité AD, VPS compris.** Le Cart/VPS contournait l'AD (bug B) et, en `controlled_write`, l'export KoXo ignorait tout principal sans lien (bug C, boucle fermée même pour le signup standard). Le correctif d'amorçage explicite `portal_user_identity_bootstrap` (migration 096, 3e branche d'export et reprise admin) est **déployé et validé en DEV** par l'E2E du 2026-09-28 ; la production n'a pas été touchée ni réévaluée dans cette passe. Détail : [primary-identity-bootstrap.md](topics/primary-identity-bootstrap.md).
- **KoXo DEV partage le domaine et KoXoAdm avec la PROD (2026-09-26)** : compteur DEV repartant à `CLI-000001` (déjà en PROD). Fondations logicielles `f15e314` (namespace API `CLI-D`/`DEV-CLI-`/`CLIENTS DEV`, lanceur SRV-21 à instance isolée, mutex `Global\Kermaria-KoXoAdm`). Après les Run 1/Run 2, l'**E2E identité standard DEV est PASS le 2026-09-28** : signup, vérification e-mail, approbation, `DEV-CLI-PDXVX6` / `CLI-D000001`, PIB `awaiting_password → koxo_pending → completed`, webhook `signup_approved` 202 sans identité avant mot de passe, puis `password_set` 202 et synchronisation `CLIENTS-DEV.xml` réussie. L'objet AD Melis Rochedune est actif sous `CLIENTS DEV`, sans `GG_VPN`/`GG_RDS`, et `customer_ad_links` est créé. PROD est restée hors périmètre. Le stockage headless reste non validé. Détail : [koxo-dev-isolation.md](topics/koxo-dev-isolation.md), `docs/KOXO_DEV_ISOLATION.md`.
- **E2E abonnement DEV (2026-09-29)** : souscription SERVICE-E2E-DEV payée (Stripe TEST) mais provisioning refusé ; cause planner corrigée (`7da7309`), revalidation par nouvel achat requise — le bouton admin de réconciliation ne passe pas par le chemin V2. Voir [next-dev-e2e-provisioning.md](topics/next-dev-e2e-provisioning.md).
- **Prochain E2E abonnement DEV (2026-09-28) : STOP documenté.** Aucun service produisant une appartenance AD ne reste dans le seul namespace `CLIENTS DEV` : `ACCES-VPN`/`ACCES-RDS` visent les groupes parent-domain, et le stockage headless n'est pas validé. Le plan code-only et les décisions attendues sont dans [next-dev-e2e-provisioning.md](topics/next-dev-e2e-provisioning.md) et `docs/DEV_NEXT_E2E_PROVISIONING_PLAN.md`.
- Les topics Claude du 2026-08-05/06 restent les références détaillées pour les comportements mesurés de KoXo : accents, groupes primaires, orphelins, fiche utilisateur, maîtrise du mot de passe et adoption AD.
- Références : [koxo-accents-majuscules.md](topics/koxo-accents-majuscules.md), [koxo-groupes-primaires-separes.md](topics/koxo-groupes-primaires-separes.md), [koxo-orphelins-supprimes.md](topics/koxo-orphelins-supprimes.md), [koxo-fiche-utilisateur-maitre.md](topics/koxo-fiche-utilisateur-maitre.md), [koxo-ad-password-mastery.md](topics/koxo-ad-password-mastery.md), [koxo-api-ne-cree-plus.md](topics/koxo-api-ne-cree-plus.md).
- **Deux routes sur le récepteur SRV-21, portées incomparables** :
  `/internal/koxo/sync/` est **globale** (une ligne absente du CSV désactive le
  compte) ; `/internal/koxo/storage/reconcile/` ne touche **qu'un** objet KoXo.
  Ne jamais utiliser la première pour poser un quota. Détail :
  [billing-v2-koxo-storage-targets.md](topics/billing-v2-koxo-storage-targets.md).
- **Un client payant ordinaire a déjà son `customer_ad_links` avant l'export CSV** (`ListExportCandidatesAsync` l'exige) ; seul un essai `demo_kind = 'trial'` part sans lien et est créé par KoXo. Le stockage personnel Billing V2 **ne crée aucune identité** — le code affirmait le contraire jusqu'au 2026-08-17. Détail : [billing-v2-koxo-storage-targets.md](topics/billing-v2-koxo-storage-targets.md).
- Une mémoire Codex plus récente (preuve datée 2026-08-10) couvre la synchro SRV-13→SRV-21, le remapping des groupes AD vers le domaine enfant et la release 1.0.0.8. Elle précise que code/config/TCP étaient prouvés mais qu'aucun nouveau POST signé / replay KoXo n'avait été exécuté : conserver cette limite de preuve.

### Temps / timezone

- Référence : [timezone-utc-convention.md](topics/timezone-utc-convention.md). DB en UTC, API ISO `Z`, affichage Europe/Paris, dates fiscales = jour civil Paris.
- Revalider le garde-fou `test:timezone` après toute modification SQL ou C# touchant aux horodatages.

### Diagnostic public Billing V2 (2026-08-20)

- /diagnostic produit désormais une BillingV2PublicSelection ou
`requires_quote`, demande le devis via /api/formules/devis, puis sort vers /formules/{preset} avec la sélection complète. Aucun SQL/pricing/provisioning ajouté. Référence : [billing-v2-public-diagnostic.md](topics/billing-v2-public-diagnostic.md).

### Billing V2 (v1.4.0.0)

> Section **historique** au 2026-08-17 : Billing V2 est devenu l'unique autorité commerciale en v2.0.0.0. Revalider les drapeaux de production avant toute conclusion.

- **Livré en v1.4.0.0.** Le code est dormant par défaut (drapeaux absents =
  `false`), mais **la production ne l'est pas** : relevé du 2026-08-17,
  `NEW_SUBSCRIPTIONS`, `AUTHORITATIVE_CHECKOUT`, `PROVIDER_OUTBOX`,
  `PROVIDER_EXECUTOR` et `RECONCILIATION_WORKER` sont à `true`, `STRIPE_MODE`
  et `PAYPAL_MODE` à `live`. Seul `FIRST_REAL_SUBSCRIPTION_APPROVED=false`
  bloque encore — il est évalué **avant** tout appel sortant, donc aucun objet
  Stripe n'est créé. Mais la phase de validation prévue en `STRIPE_MODE=test`
  a été sautée : lever ce verrou ferait passer de « rien » à « argent réel »
  sans palier. Référence : `docs/v1.4/V1.4.0.0_BILLING_V2.md`.
- **Provisioning du stockage KoXo câblé de bout en bout (2026-08-17)** : plan →
  résolution stricte → route ciblée SRV-21 → quota vérifié → *seulement ensuite*
  les droits AD. Un stockage bloqué ou échoué empêche VPN/RDS du même
  utilisateur. Reste inaccessible en production par
  `BILLING_V2_PROVISIONING_ENABLED=false`, non touché. Sans
  `BILLING_V2_KOXO_STORAGE_URL`/`_TOKEN`, le provider est dormant et bloque tout
  quota — aucun repli silencieux. **Une réduction de quota n'est jamais
  appliquée.** La vérification FSRM existe mais n'a **pas** été validée en réel :
  la preuve courante s'arrête à `xml_verified`.
- Invariants à ne pas casser : `BillingEvent` immuable = autorité du montant
  (pas le provider) ; trois axes de statut orthogonaux ; identité de
  renouvellement = `(subscription_id, cycle_sequence)` ; `billing_anchor_at`
  matérialisé à l'activation et **jamais recalculé** ; le webhook est un
  signal, le refetch provider est la convergence.
- Rail Stripe en `price_data` **inline** : aucun `price_id` externe, donc
  aucune dépendance à `billing_v2_provider_price_mappings` pour un checkout V2.
- Pièges base réelle invisibles des suites mock : MySqlConnector matérialise
  `CHAR(36)` en **`Guid`** (`reader.GetString` lève) ; MariaDB accepte
  plusieurs `NULL` dans un index UNIQUE (d'où `cycle_sequence NOT NULL` en
  migration 062) ; un seul lecteur ouvert par connexion.
- Migrations `046` à `063`, additives. **`062` n'a pas de rollback SQL** : le
  rollback est applicatif, par les drapeaux. Sauvegarde préalable bloquante.
- Avant lancement, à trancher : `PAYPAL_MODE=live` en production alors que le
  périmètre exige `disabled` ; aucune variable `BILLING_V2_*` posée
  explicitement en production ; rotation des secrets de pilotage.

### Paiements / facturation

- [tva-transition-2026-10-14.md](topics/tva-transition-2026-10-14.md) : TVA réelle normale depuis le 01/10/2026, calcul TTC inclusif et archives légales sur DEV ; garde BPCE jusqu'à preuve du PDF vendeur, aucune livraison PROD.
- [bpce-invoicing-api.md](topics/bpce-invoicing-api.md) : intégration BPCE ; aucun token ne doit vivre dans la mémoire. L'environnement de la clé y était **supposé** production et non confirmé : ne pas transformer cette hypothèse en fait.
- [paypal-v022-gotchas.md](topics/paypal-v022-gotchas.md) et [v0.35-cart.md](topics/v0.35-cart.md) conservent les pièges historiques utiles.
- La mémoire Codex rappelle qu'une configuration live/readiness ne prouve pas un paiement/webhook réellement exécuté.

### Sauvegardes / Veeam

- [veeam-etat-2026-10-07.md](topics/veeam-etat-2026-10-07.md) : relevé live en
  lecture seule de SRV-16, du job de configuration, du collecteur et des limites
  de preuve. La sauvegarde de configuration est désormais activée et chiffrée ;
  le fichier `.bco` et sa restauration restent à vérifier.
- La mémoire Codex du 2026-08-08 documente le collecteur Veeam, le mapping business KoXoDATA et une release v1.1.14 alors partiellement déployée. **Le statut de déploiement est historique : revalider `/backups` et la release active avant toute conclusion actuelle.**
- Ne jamais exposer au client les détails internes Veeam, chemins SMB, repositories ou erreurs techniques.

### Démonstrations publiques

- La démo publique `/decouvrir-espace-client` doit rester fictive, visible comme DEMO, en lecture seule et isolée des API/auth/billing/backup de production.
- La conception plus générale des comptes de démonstration personnalisés est dans [custom-demo-accounts.md](topics/custom-demo-accounts.md).

## Préférences de workflow utiles

- Commencer par l'architecture et les modèles existants ; ne pas créer un système parallèle si un mécanisme canonique existe déjà.
- Pour les demandes d'audit/lecture seule, ne modifier ni fichier ni production.
- Pour les releases, isoler strictement les changements de la tâche et éviter `git add -A`, reset/stash destructifs ou écrasement d'autres travaux.
- Le projet a historiquement préféré travailler sur `main`; voir [workflow-preferences.md](topics/workflow-preferences.md) pour les nuances Windows/Turbopack/worktrees.
- Une fonctionnalité publique n'est pas considérée terminée uniquement parce que son URL directe fonctionne : navigation, rendu public et preuves réelles comptent.

## Snapshots historiques à ne pas traiter comme état courant

- [roadmap-current.md](topics/roadmap-current.md) : snapshot du 2026-07-09. Il dit encore que V1.0 est bloquée par le R740xd ; [infra-r740xd-blocker.md](topics/infra-r740xd-blocker.md) indique que ce blocage a été levé vers le 2026-07-23. **Donc le roadmap snapshot est historique.**
- [seo-vitrine-state.md](topics/seo-vitrine-state.md) : v1.1.12 au 2026-08-06, remplacée ensuite par des releases plus récentes.
- [hcaptcha-signup-state.md](topics/hcaptcha-signup-state.md) : état recette/DUMMY au 2026-07-06, remplacé par la mise à jour live du 2026-08-01.

## Tous les topics Claude importés

### Cart Billing V2 — claim et vidage (2026-09-23)

- [billing-v2-cart-claim.md](topics/billing-v2-cart-claim.md) : panier client open prioritaire, expiration du panier anonyme perdant, cookie supprimé, vidage versionné et test de concurrence opt-in.
- [primary-identity-bootstrap.md](topics/primary-identity-bootstrap.md) : amorçage de l'identité AD du compte principal (standard, Cart, VPS), export KoXo, reprise des comptes sans lien.

- [admin-configuration-center.md](topics/admin-configuration-center.md)
- [billing-v2-additional-users.md](topics/billing-v2-additional-users.md)
- [billing-v2-koxo-storage-targets.md](topics/billing-v2-koxo-storage-targets.md)
- [billing-v2-only-cancellation.md](topics/billing-v2-only-cancellation.md)
- [billing-v2-public-diagnostic.md](topics/billing-v2-public-diagnostic.md)
- [pieges-sql-et-preuves.md](topics/pieges-sql-et-preuves.md)
- [bpce-invoicing-api.md](topics/bpce-invoicing-api.md)
- [custom-demo-accounts.md](topics/custom-demo-accounts.md)
- [deployment-topology.md](topics/deployment-topology.md)
- [dev-environment.md](topics/dev-environment.md)
- [diagnostic-panne-donnees.md](topics/diagnostic-panne-donnees.md)
- [hcaptcha-signup-state.md](topics/hcaptcha-signup-state.md)
- [infra-r740xd-blocker.md](topics/infra-r740xd-blocker.md)
- [koxo-accents-majuscules.md](topics/koxo-accents-majuscules.md)
- [koxo-ad-password-mastery.md](topics/koxo-ad-password-mastery.md)
- [koxo-api-ne-cree-plus.md](topics/koxo-api-ne-cree-plus.md)
- [koxo-dev-isolation.md](topics/koxo-dev-isolation.md)
- [koxo-fiche-utilisateur-maitre.md](topics/koxo-fiche-utilisateur-maitre.md)
- [koxo-groupes-primaires-separes.md](topics/koxo-groupes-primaires-separes.md)
- [koxo-orphelins-supprimes.md](topics/koxo-orphelins-supprimes.md)
- [paypal-v022-gotchas.md](topics/paypal-v022-gotchas.md)
- [roadmap-current.md](topics/roadmap-current.md)
- [seo-vitrine-state.md](topics/seo-vitrine-state.md)
- [smtp-ovh-live-config.md](topics/smtp-ovh-live-config.md)
- [srv11-security-headers.md](topics/srv11-security-headers.md)
- [srv13-config-volatile.md](topics/srv13-config-volatile.md)
- [timezone-utc-convention.md](topics/timezone-utc-convention.md)
- [v0.35-cart.md](topics/v0.35-cart.md)
- [version-release-checklist.md](topics/version-release-checklist.md)
- [workflow-preferences.md](topics/workflow-preferences.md)

## Historique Codex importé

- [Résumé Codex](archive/codex-memory-summary.md) — bon point d'entrée pour chercher un sujet ancien.
- [Mémoire Codex complète, expurgée](archive/codex-memory-full.md) — volumineuse, ne pas charger par défaut.
- `archive/codex-task-groups/` — groupes de tâches découpés individuellement pour recherche ciblée.

**Recherche recommandée :** `rg -n -i "mot-clé" .ai` plutôt que charger tout l'historique dans le contexte.
