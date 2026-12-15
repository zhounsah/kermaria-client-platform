# Migration à préparer séparément

## Situation de départ

Le domaine personnel et son alias www redirigent en 301 vers la vitrine commerciale. Le sous-domaine portfolio lit les fichiers historiques de WEBPORTAL. L'espace client et l'administration possèdent leurs propres règles. Conserver ces dernières et les routes de validation ACME. La racine n'est pas encore basculée.

## Avant la décision de publication

1. Obtenir la validation explicite du propriétaire pour le contenu public et la date de bascule. Revoir les photos, le téléphone, les adresses professionnelles, les PDF, la mention de l’employeur, les chiffres techniques et les langues. Le profil de démonstration est interdit pour cette publication.
2. Contrôler les certificats et alias de l'apex et de www, les hôtes virtuels existants et l’amont WEBPORTAL. Sauvegarder ces seuls fichiers et relever les versions réellement actives. Le commit de référence Git n’est pas à utiliser comme paquet de remplacement du WebPortal commercial.
3. Recompiler localement avec le profil privé et `PORTFOLIO_BASE` défini comme chaîne vide. Si le shell supprime les variables vides, utiliser `node -e "process.env.PORTFOLIO_BASE='';import('./scripts/build.mjs')"` puis exécuter les contrôles avec le même préfixe vide. Vérifier sitemap, robots, canoniques, alternates, URL des bundles, langue et PDF. L'archive DEV avec son préfixe et son noindex ne convient pas.
4. Préparer une copie de la release alors active, ajouter uniquement le répertoire statique `public/portfolio-v2` et comparer les autres fichiers. Préserver le cache avec son propriétaire de production, le BUILD_ID, la configuration et le numéro de version de la vitrine. Le script DEV est exclusivement destiné à DEV.
5. Avant exposition, empêcher l'accès direct au préfixe technique depuis les autres domaines publics. Vérifier que les fichiers du portfolio restent distincts des assets `/_next` de la vitrine. Les exemples ci-dessous supposent un amont servant les fichiers directement sous le préfixe technique.

## Routage envisagé

- Sur le serveur TLS du domaine personnel, remplacer le retour commercial par les locations de [l’exemple apex](apex.locations.conf.example). Conserver le certificat, les en-têtes et ACME. L'amont reçoit le nom historique pour empêcher la redirection canonique interne vers www. Aucun transfert des cookies ou de l’autorisation. Le nom public des liens reste l’apex.
- Isoler www et HTTP pour rediriger vers HTTPS sur l'apex en conservant le chemin et la requête, sauf ACME. Garder les redirections temporaires pendant la recette pour éviter les caches permanents.
- Sur le sous-domaine portfolio, utiliser [les correspondances historiques](legacy.locations.conf.example) après contrôle des cibles. Les deux démos et le conducteur PDF restent sous leur hôte existant. Ne pas recréer le lien mort vers le script PDF. Laisser intacts wiki, dashboard, administration et le domaine professionnel.
- Contrôler le fichier assemblé par `nginx -t` avant tout rechargement. Valider les fichiers HTTP, les deux langues, les anciennes URL, les téléchargements, les codes 404, les routes de connexion existantes et l'absence de boucle. Tenir compte des 301 antérieures dans les caches des navigateurs. Vérifier aussi depuis un réseau externe. Passer aux 301 seulement après recette finale.

## Retour arrière

Rétablir les règles Nginx sauvegardées des seuls hôtes concernés, vérifier la syntaxe et recharger. Restaurer le lien WebPortal précédent si la livraison en a changé la cible, puis vérifier sa santé et le BUILD_ID avant de rouvrir le trafic. Conserver les preuves, ne modifier ni base, ni API, ni compte utilisateur. Aucun de ces gestes de production n’a été exécuté pendant la recette DEV.

## Vérifier les exemples sans toucher au frontal

Sur un Linux jetable ou en développement, avec Python 3, Nginx et un compte non privilégié, créer une liste UTF-8 des fichiers relatifs de l’export à la racine, un chemin par ligne avec des séparateurs /. Le script ouvre brièvement deux ports de boucle locale choisis par le système. Un amont factice renvoie les chemins reçus, sans exposer de fichier. Il vérifie les correspondances, les hôtes transmis, les exclusions et les anciens liens. Il ne valide ni le certificat, ni le nom de domaine public, ni le routage d’un navigateur extérieur.

```sh
(cd apps/portfolio/out && find . -type f -printf '%P\n') > /tmp/portfolio-files.txt
python3 scripts/portfolio/check-routes.py --nginx /usr/sbin/nginx --templates docs/portfolio --manifest /tmp/portfolio-files.txt
python3 scripts/portfolio/test-install.py -v
```

Le test du script de livraison emploie des répertoires isolés et des doublures de service et de requêtes HTTP. Il exige également Bash, rsync et flock. Le script de livraison réel utilise Python 3 avec le filtre d’extraction de données de tarfile. Il refuse un profil exemple, un export indexable, une archive non conforme ou une cible DEV qui a changé entre-temps. En cas d’échec il ne doit pas remplacer une nouvelle livraison concurrente.
