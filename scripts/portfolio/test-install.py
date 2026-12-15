"""Tests isolés du basculement DEV. Aucune connexion au réseau ni à systemd."""
from io import BytesIO
from pathlib import Path
import hashlib
import json
import os
import subprocess
import tarfile
import tempfile
import unittest

SOURCE = Path(__file__).with_name("install-dev.sh").read_text(encoding="utf-8")


class SwitchTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.current = self.root / "releases-dev" / "baseline"
        self.link = self.root / "webportal-dev"
        self.web = self.current / "apps" / "webportal"
        (self.web / "public" / "portfolio-v2").mkdir(parents=True)
        (self.web / "public" / "portfolio-v2" / "stale").write_text("stale")
        (self.web / "public" / "portfolio").mkdir()
        (self.web / "public" / "portfolio" / "index.html").write_text("historical")
        (self.web / ".next" / "cache").mkdir(parents=True)
        (self.web / ".next" / "BUILD_ID").write_text("unchanged")
        self.link.symlink_to(self.current)
        self.calls = self.root / "restarts"
        self.calls.touch()
        self.script = self.root / "test.sh"
        local = SOURCE.replace("/opt/kermaria", str(self.root)).replace(
            "/run/lock/kermaria-portfolio-dev.lock", str(self.root / "install.lock")
        ).replace("-o kermaria-web-dev -g kermaria-web-dev ", "")
        self.assertNotIn("/opt/kermaria", local)
        self.assertNotIn("/run/lock/", local)
        self.script.write_text(local)
        self.fake("systemctl", """
case "$1" in
  show) echo "$ROOT/webportal-dev/apps/webportal";;
  is-active) exit 0;;
  restart)
    [[ $2 == kermaria-webportal-dev.service ]] || exit 71
    readlink -f "$ROOT/webportal-dev" >> "$ROOT/restarts"
    if [[ $MODE == crash && $(wc -l < "$ROOT/restarts") == 1 ]]; then exit 8; fi
    if [[ $MODE == concurrent && $(wc -l < "$ROOT/restarts") == 1 ]]; then
      ln -sfn "$ROOT/releases-dev/external" "$ROOT/webportal-dev"
      exit 1
    fi;;
  *) exit 72;;
esac
""")
        self.fake("curl", """
if [[ $MODE == http && $* == *'/portfolio-v2/'* ]]; then echo 404; exit 0; fi
if [[ $* == *'http_code'* ]]; then printf 200; fi
exit 0
""")
        self.bundle = self.root / "dev.tar.gz"

    def fake(self, name, body):
        file = self.root / name
        file.write_text("#!/usr/bin/env bash\nset -eu\n"+body)
        file.chmod(0o700)

    def invoke(self, mode="ok"):
        files = {
            "index.html": '<meta content="noindex,nofollow"><a href="/portfolio-v2/en.html">',
            "en.html": "english",
            "bundle/cv.pdf": "cv",
            "bundle/tour.js": "demo",
            "presentation.html": "presentation",
            "bundle/version.json": json.dumps({"example":mode=="example","name":"portfolio"}),
        }
        if mode == "indexable":
            files["index.html"] = "index,follow"
        if mode == "traversal":
            files["../outside"] = "unauthorised"
        with tarfile.open(self.bundle, "w:gz") as tgz:
            for path, content in files.items():
                entry = tarfile.TarInfo(path)
                entry.size = len(content)
                tgz.addfile(entry, BytesIO(content.encode()))
        sha = hashlib.sha256(self.bundle.read_bytes()).hexdigest()
        expected = self.current if mode != "mismatch" else self.root
        env = dict(ROOT=str(self.root), MODE=mode, PATH=str(self.root)+":/usr/bin:/bin", LC_ALL="C")
        result = subprocess.run(
            ["bash",self.script,self.bundle,sha if mode!="checksum" else "0"*64,
             expected,"http://127.0.0.1:3100","aabbccd"],
            cwd=self.root, env=env, capture_output=True, text=True, timeout=12
        )
        self.assertEqual((self.web/".next"/"BUILD_ID").read_text(),"unchanged")
        self.assertTrue((self.web/"public"/"portfolio-v2"/"stale").is_file())
        return result

    def test_delivery(self):
        r = self.invoke()
        self.assertEqual(r.returncode,0,r.stderr)
        self.assertNotEqual(self.link.resolve(),self.current)
        dest=self.link/"apps"/"webportal"
        self.assertFalse((dest/"public"/"portfolio-v2"/"stale").exists())
        self.assertEqual((dest/"public"/"portfolio"/"index.html").read_text(),"historical")
        self.assertEqual((dest/".next"/"BUILD_ID").read_text(),"unchanged")
        self.assertEqual(len(self.calls.read_text().splitlines()),1)

    def test_no_replacement_on_concurrent_release(self):
        (self.root/"releases-dev"/"external").mkdir()
        self.assertNotEqual(self.invoke("concurrent").returncode,0)
        self.assertEqual(self.link.resolve().name,"external")
        self.assertEqual(len(self.calls.read_text().splitlines()),1)

    def before_switch(self,mode):
        self.assertNotEqual(self.invoke(mode).returncode,0)
        self.assertEqual(self.link.resolve(),self.current)
        self.assertEqual(self.calls.read_text(),"")
        self.assertFalse(list(self.root.rglob("outside")))

    def test_refuse_demo(self):
        self.before_switch("example")

    def test_refuse_indexable(self):
        self.before_switch("indexable")

    def test_refuse_changed_release(self):
        self.before_switch("mismatch")

    def test_checksum(self):
        self.before_switch("checksum")

    def test_paths(self):
        self.before_switch("traversal")

    def after_switch(self,mode):
        result=self.invoke(mode)
        self.assertNotEqual(result.returncode,0)
        self.assertEqual(self.link.resolve(),self.current)
        self.assertEqual(len(self.calls.read_text().splitlines()),2,result.stderr)

    def test_http_failure(self):
        self.after_switch("http")

    def test_restart_failure(self):
        self.after_switch("crash")


if __name__ == "__main__":
    if not os.geteuid():
        raise SystemExit("Exécuter sans privilèges")
    unittest.main()
