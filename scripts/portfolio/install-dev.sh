#!/usr/bin/env bash
# Ajout statique sur copie du WebPortal DEV existant. Exécution locale sur WEBPORTAL.
set -euo pipefail
archive=${1:?archive}
sha=${2:?sha256}
expected=${3:?release DEV de référence}
origin=${4:?URL de boucle DEV}
ref=${5:?révision}
dev=/opt/kermaria/webportal-dev
unit=kermaria-webportal-dev.service
current=$(readlink -f "$dev")
[[ $current == "$expected" && $current == /opt/kermaria/releases-dev/* ]]
[[ $ref =~ ^[0-9a-f]{7,40}$ && $sha =~ ^[0-9a-f]{64}$ && $origin == http://*:3100 ]]
systemctl is-active --quiet "$unit"
[[ $(systemctl show "$unit" -p WorkingDirectory --value) == "$dev/apps/webportal" ]]
exec 9>/run/lock/kermaria-portfolio-dev.lock
flock -n 9
[[ $(readlink -f "$dev") == "$current" ]]
dest=/opt/kermaria/releases-dev/portfolio-$ref-$(date -u +%Y%m%d%H%M%S)
mkdir "$dest"
work=$dest/apps/webportal
publish=$work/public/portfolio-v2
rsync -a --exclude=/apps/webportal/public/portfolio-v2 --exclude=/apps/webportal/.next/cache "$current/" "$dest/"
install -d -o kermaria-web-dev -g kermaria-web-dev -m 750 "$work/.next/cache"
mkdir "$publish"
install -m 600 "$archive" "$dest/.bundle.tar.gz"
echo "$sha  $dest/.bundle.tar.gz" | sha256sum --check
tar -xzf "$dest/.bundle.tar.gz" --no-same-owner --no-same-permissions -C "$publish"
test -z "$(find "$publish" -type l -print -quit)"
grep -q 'content="noindex,nofollow"' "$publish/index.html"
grep -q '/portfolio-v2/' "$publish/index.html"
test -f "$publish/bundle/cv.pdf"
test -f "$publish/bundle/tour.js"
test -z "$(rsync -rcni --delete --exclude=/apps/webportal/public/portfolio-v2 --exclude=/apps/webportal/.next/cache --exclude=/.bundle.tar.gz "$current/" "$dest/")"
cmp "$current/apps/webportal/.next/BUILD_ID" "$work/.next/BUILD_ID"
switch_dev(){
  ln -s "$1" "$dev.pending-$$"
  mv -Tf "$dev.pending-$$" "$dev"
  systemctl restart "$unit"
}
rollback(){
  echo "Restauration DEV $current" >&2
  trap - ERR
  switch_dev "$current"
}
check(){
  for i in {1..25}; do
    if curl --silent --fail --max-time 4 -o /dev/null "$origin/api/health/ready"; then
      for path in / /login /tarifs /portfolio/index.html /portfolio-v2/index.html /portfolio-v2/bundle/tour.js; do
        [[ $(curl -sS --max-time 10 -o /dev/null -w '%{http_code}' "$origin$path") == 200 ]] || return 1
      done
      return 0
    fi
    sleep 1
  done
  return 1
}
echo "previous=$current next=$dest"
trap rollback ERR
switch_dev "$dest"
check
trap - ERR
echo "DEV OK build=$(cat "$work/.next/BUILD_ID")"
