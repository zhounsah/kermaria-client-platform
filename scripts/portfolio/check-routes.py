"""Exerce les exemples Nginx en boucle locale, sans TLS ni données personnelles."""
from http.client import HTTPConnection
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from socket import socket
import argparse
import os
import subprocess
import tempfile
import threading
import time
from urllib.parse import quote, urlsplit, unquote


class Echo(BaseHTTPRequestHandler):
    def do_GET(self):
        # Aucun accès au disque. Le serveur factice renvoie uniquement le chemin reçu.
        self.send_response(200)
        self.send_header("X-Observed-Host", self.headers.get("Host", ""))
        self.send_header("X-Observed-Auth", str(bool(self.headers.get("Authorization") or self.headers.get("Cookie"))))
        self.end_headers()
        self.wfile.write(self.path.encode())

    def log_message(self, *args):
        pass


def check(nginx, templates, manifest):
    if os.geteuid() == 0:
        raise SystemExit("Exécuter le test avec un compte non privilégié")
    paths = manifest.read_text(encoding="utf-8-sig").splitlines()
    if "sitemap.xml" not in paths or "index.html" not in paths:
        raise ValueError("La liste des fichiers doit provenir d’un export à la racine")
    with HTTPServer(("127.0.0.1", 0), Echo) as upstream, tempfile.TemporaryDirectory() as work:
        threading.Thread(target=upstream.serve_forever, daemon=True).start()
        with socket() as free:
            free.bind(("127.0.0.1", 0))
            port = free.getsockname()[1]
        apex = "zacharyhounsa.ovh"
        old = "portfolio." + apex
        locations = [(apex, "apex"), (old, "legacy")]
        vhosts = "".join(
            "server { listen 127.0.0.1:%s; server_name %s; %s\n}\n" % (
                port, host, (templates / (name + ".locations.conf.example")).read_text(encoding="utf-8")
            ) for host, name in locations
        )
        conf = Path(work) / "nginx.conf"
        conf.write_text("""
daemon off;
worker_processes 1;
pid test.pid;
error_log stderr error;
events {}
http {
access_log off;
client_body_temp_path body;
proxy_temp_path proxy;
fastcgi_temp_path fastcgi;
uwsgi_temp_path uwsgi;
scgi_temp_path scgi;
upstream kermaria_webportal { server 127.0.0.1:%d; }
%s
}
""" % (upstream.server_port, vhosts), encoding="utf-8")
        cmd = [nginx, "-p", work + "/", "-e", "stderr", "-c", str(conf)]
        subprocess.run(cmd + ["-t"], check=True, timeout=10)
        instance = subprocess.Popen(cmd)

        def fetch(path, host=apex):
            conn = HTTPConnection("127.0.0.1", port, timeout=4)
            try:
                conn.request("GET", path, headers={"Host": host, "Cookie": "example=fixture", "Authorization": "example"})
                res = conn.getresponse()
                body = res.read().decode()
                return res.status, res.getheader("Location"), body, res.getheader("X-Observed-Host"), res.getheader("X-Observed-Auth")
            finally:
                conn.close()

        try:
            for _ in range(50):
                if instance.poll() is not None:
                    raise RuntimeError("Échec du serveur Nginx de test")
                try:
                    fetch("/")
                    break
                except ConnectionRefusedError:
                    time.sleep(.025)
            for name in paths:
                public = "/" if name == "index.html" else "/" + quote(name)
                status, _, dest, host, auth = fetch(public)
                if name == "404.html":
                    assert status == 404, "La page 404 doit conserver son statut"
                    continue
                expected = "/portfolio-v2/" + name
                if status != 200 or unquote(dest) != expected or host != old or auth != "False":
                    raise RuntimeError((public, status, dest, expected, host, auth))
            for path in ["/api/", "/login", "/dashboard", "/_next/unknown", "/portfolio-v2/index.html"]:
                assert fetch(path)[0] == 404, path
            code, target, *_ = fetch("/index.html?from=portfolio")
            assert code == 302 and urlsplit(target).query == "from=portfolio"
            aliases = {
                "/": "/", "/index.html": "/", "/projects": "/#projects",
                "/projects/": "/#projects", "/projects/index.html": "/#projects",
                "/skills.html": "/#skills", "/cyber.html": "/#cyber",
                "/experience.html": "/#path", "/contact.html": "/#contact",
                "/projects/infrastructure-home-bzh.html": "/fr/migration.html",
                "/projects/audit-saint-vincent.html": "/fr/audit.html",
                "/projects/radio-saint-vincent.html": "/fr/radio.html",
                "/projects/radio-the-vxsxons.html": "/fr/vxsxons.html",
                "/projects/projets-nsi.html": "/fr/nsi.html",
            }
            for path, target in aliases.items():
                status, location, *_ = fetch(path, old)
                assert status == 302 and location == "https://" + apex + target, (path, status, location)
                if target.endswith(".html"):
                    assert target[1:] in paths, target
            for slug in ["application-recettes", "analyse-mot-de-passe"]:
                folder = "/projects/" + slug + "/"
                for variant in [folder, folder.rstrip("/")]:
                    assert fetch(variant, old)[1] == "https://" + old + folder + "index.html"
                for asset in ["source.zip", "index.html", "styles.css", "script.js"]:
                    assert fetch(folder + asset, old)[2] == "/portfolio" + folder + asset
            assert fetch("/conducteur.pdf", old)[2] == "/portfolio/conducteur.pdf"
            assert fetch("/script.pdf", old)[0] == 404
            print(f"OK — {len(paths)} ressources, {len(aliases)} redirections, 2 démos, PDF et exclusions.")
        finally:
            instance.terminate()
            instance.wait(timeout=6)
            upstream.shutdown()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--nginx", default="nginx")
    parser.add_argument("--templates", type=Path, required=True)
    parser.add_argument("--manifest", type=Path, required=True)
    args = parser.parse_args()
    check(args.nginx, args.templates, args.manifest)
