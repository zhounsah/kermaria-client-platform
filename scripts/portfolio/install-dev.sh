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
[[ -L $dev && $current == "$expected" && $current == /opt/kermaria/releases-dev/* ]]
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
python3 - "$dest/.bundle.tar.gz" "$publish" <<'PY'
import json
from pathlib import Path
import sys
import tarfile

archive, output = sys.argv[1:]
with tarfile.open(archive, "r:gz") as tgz:
    contents = tgz.getmembers()
    if any(not (entry.isfile() or entry.isdir()) or entry.name.startswith("/") or ".." in Path(entry.name).parts for entry in contents):
        raise SystemExit("Archive non conforme")
    tgz.extractall(output, members=contents, filter="data")
    for path in Path(output).rglob("*"):
        path.chmod(0o755 if path.is_dir() else 0o644)
version = json.loads((Path(output) / "bundle" / "version.json").read_text())
if version.get("example") is not False or version.get("name") != "portfolio":
    raise SystemExit("Cet export ne correspond pas au portfolio de recette")
PY
test -z "$(find "$publish" -type l -print -quit)"
grep -q 'content="noindex,nofollow"' "$publish/index.html"
grep -q '/portfolio-v2/' "$publish/index.html"
test -f "$publish/bundle/cv.pdf"
test -f "$publish/bundle/tour.js"
diffs=$(rsync -rcni --delete --exclude=/apps/webportal/public/portfolio-v2 --exclude=/apps/webportal/.next/cache --exclude=/.bundle.tar.gz "$current/" "$dest/")
test -z "$diffs"
cmp "$current/apps/webportal/.next/BUILD_ID" "$work/.next/BUILD_ID"
switch_dev(){
  ln -s "$1" "$dev.pending-$$"
  mv -Tf "$dev.pending-$$" "$dev"
  systemctl restart "$unit"
}
rollback(){
  local rc=$?
  trap - EXIT INT TERM
  if [[ $(readlink -f "$dev") == "$dest" ]]; then
    echo "Restauration DEV $current" >&2
    switch_dev "$current"
    systemctl is-active --quiet "$unit"
  else
    echo "Lien DEV distinct de la candidate, aucun remplacement" >&2
  fi
  exit "$rc"
}
check(){
  for i in {1..25}; do
    if curl --silent --fail --max-time 4 -o /dev/null "$origin/api/health/ready"; then
      for path in / /login /tarifs /portfolio/index.html /portfolio-v2/index.html /portfolio-v2/en.html /portfolio-v2/bundle/tour.js /portfolio-v2/presentation.html /portfolio-v2/bundle/cv.pdf; do
        [[ $(curl -sS --max-time 10 -o /dev/null -w '%{http_code}' "$origin$path") == 200 ]] || return 1
      done
      return 0
    fi
    sleep 1
  done
  return 1
}
echo "previous=$current next=$dest"
[[ $(readlink -f "$dev") == "$current" ]]
trap rollback EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
switch_dev "$dest"
check
trap - EXIT INT TERM
echo "DEV OK build=$(cat "$work/.next/BUILD_ID")"
