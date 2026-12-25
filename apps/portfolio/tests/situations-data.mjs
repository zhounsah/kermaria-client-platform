import assert from "node:assert/strict";
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import {
  attachSituations,
  readSituations,
  writeSituations,
} from "../scripts/situations.mjs";

function temporaryFolder(t) {
  const parent = realpathSync(tmpdir());
  const folder = mkdtempSync(join(parent, "portfolio-situations-"));
  t.after(() => {
    assert.equal(dirname(folder), parent);
    assert.equal(realpathSync(folder), folder);
    rmSync(folder, { recursive: true, force: true });
  });
  return folder;
}

function fixture() {
  const projects = Array.from({ length: 6 }, (_, i) => ({
    id: `exemple-${i + 1}`,
    title: `Projet ${i + 1}|Project ${i + 1}`,
  }));
  const profile = {
    projects,
    training: { blocks: ["E5", "E6", "E7"].map((key) => ({ key })) },
  };
  const situations = [
    ["systemes", "E6", 3],
    ["multisite", "E6", 4],
    ["identites", "E7", 5],
    ["patrimoine", "E7", 3],
  ].map(([id, unit, count], i) => ({
    id,
    unit,
    title: `Exercice ${i + 1}|Exercise ${i + 1}`,
    lead: "Essai fictif|Fictional test",
    context: "Atelier de démonstration|Demo workshop",
    role: "Observation|Observation",
    observed: "Résultat simulé|Simulated result",
    limit: "Exercice uniquement|Exercise only",
    projects: projects.slice(0, count).map((p) => p.id),
    steps: [1, 2, 3, 4].map((n) => ({
      title: `Étape ${n}|Step ${n}`,
      action: "Observer|Observe",
      check: "Comparer|Compare",
      stop: "Arrêter en cas de doute|Stop if unsure",
    })),
    questions: [1, 2, 3, 4].map((n) => ({
      q: `Quel exemple pour le cas ${n} ?|Which example for case ${n}?`,
      a: `Exemple ${n}|Example ${n}`,
    })),
  }));
  return { profile, situations };
}

function save(folder, situations, prefix = "") {
  writeFileSync(
    join(folder, "situations.json"),
    prefix + JSON.stringify(situations),
  );
}

test("Le fichier facultatif absent laisse le profil intact et retire les deux pages périmées", (t) => {
  const folder = temporaryFolder(t);
  const { profile } = fixture();
  const original = structuredClone(profile);
  const situations = readSituations(folder, profile);
  assert.deepEqual(situations, []);
  attachSituations(profile, situations);
  assert.deepEqual(profile, original);
  attachSituations({}, situations);

  for (const name of [
    "situations-fr.html",
    "situations-en.html",
    "autre.html",
  ]) {
    writeFileSync(join(folder, name), "témoin");
  }
  writeSituations(profile, situations, folder);
  writeSituations(profile, situations, folder);
  assert.deepEqual(readdirSync(folder), ["autre.html"]);
  assert.equal(readFileSync(join(folder, "autre.html"), "utf8"), "témoin");
});

test("Les quatre situations se rattachent aux bons blocs avec leur seul titre et leur identifiant", (t) => {
  const folder = temporaryFolder(t);
  const { profile, situations } = fixture();
  for (const prefix of ["", "\uFEFF"]) {
    save(folder, situations, prefix);
    assert.deepEqual(readSituations(folder, profile), situations);
  }
  attachSituations(profile, situations);
  const summaries = situations.map(({ id, title }) => ({ id, title }));
  assert.deepEqual(profile.training.blocks, [
    { key: "E5" },
    { key: "E6", practice: summaries.slice(0, 2) },
    { key: "E7", practice: summaries.slice(2) },
  ]);
});

test("Les pages embarquent uniquement les projets cités et protègent le contenu du script", (t) => {
  const folder = temporaryFolder(t);
  const { profile, situations } = fixture();
  profile.projects[0].title = "Essai </script>|Test </script>";
  const labels = Object.fromEntries(
    profile.projects.slice(0, 5).map(({ id, title }) => [id, title]),
  );

  // Le générateur résout son gabarit depuis le répertoire courant.
  mkdirSync(join(folder, "scripts"));
  const template = join(folder, "scripts", "situations.html");
  const previous = process.cwd();
  try {
    process.chdir(folder);
    for (const invalid of ["", "__DATA____DATA__"]) {
      writeFileSync(template, invalid);
      assert.throws(
        () => writeSituations(profile, situations, folder),
        /one placeholder/,
      );
    }
    writeFileSync(
      template,
      '<html lang="fr"><script type="application/json">__DATA__</script></html>',
    );
    writeSituations(profile, situations, folder);
  } finally {
    process.chdir(previous);
  }
  for (const lang of ["fr", "en"]) {
    const html = readFileSync(join(folder, `situations-${lang}.html`), "utf8");
    const start = `<html lang="${lang}"><script type="application/json">`;
    const end = "</script></html>";
    assert.ok(html.startsWith(start) && html.endsWith(end));
    const data = html.slice(start.length, -end.length);
    assert.ok(!data.includes("<"));
    assert.deepEqual(JSON.parse(data), { lang, situations, labels });
  }
});

test("Un fichier JSON mal formé déclenche une erreur de syntaxe", (t) => {
  const folder = temporaryFolder(t);
  writeFileSync(join(folder, "situations.json"), "[");
  assert.throws(() => readSituations(folder, fixture().profile), SyntaxError);
});

function reject(name, reason, change) {
  test(name, (t) => {
    const folder = temporaryFolder(t);
    const { profile, situations } = fixture();
    change(situations[0], profile, situations);
    save(folder, situations);
    assert.throws(() => readSituations(folder, profile), {
      message: "Invalid practice case: " + reason,
    });
  });
}

reject("Liste présente mais vide", "count", (_, __, list) => list.splice(0));
reject("Situation en double", "id or unit", (s) => {
  s.id = "multisite";
});
reject("Unité erronée", "id or unit", (s) => {
  s.unit = "E7";
});
reject("Bloc absent du profil", "id or unit", (_, p) =>
  p.training.blocks.pop(),
);
reject("Liste de sources injectée hors du champ prévu", "fields", (s) => {
  s.sources = ["ajout"];
});
reject("Liste des sources absente", "fields", (s) => {
  delete s.projects;
});
reject("Trop peu de sources", "project links", (s) => s.projects.pop());
reject("Trop de sources", "project links", (s, p) => {
  s.projects = p.projects.map(({ id }) => id);
});
reject("Source absente du catalogue", "project links", (_, p) =>
  p.projects.shift(),
);
reject("Source injectée dans les références", "project links", (s) => {
  s.projects[0] = "../ajout.html";
});
reject(
  "Balisage injecté dans un identifiant de projet",
  "project links",
  (s) => {
    s.projects[0] = "<b>ajout</b>";
  },
);
reject("Objet injecté à la place d’une référence", "project links", (s, p) => {
  s.projects[0] = p.projects[0];
});
reject("Source en double dans une situation", "project links", (s) => {
  s.projects[2] = s.projects[0];
});
reject("Étape manquante", "item count", (s) => s.steps.pop());
reject("Question supplémentaire", "item count", (s) =>
  s.questions.push(s.questions[0]),
);
reject("Titres d’étapes identiques", "duplicate", (s) => {
  s.steps[1].title = s.steps[0].title;
});
reject("Questions identiques dans une seule langue", "duplicate", (s) => {
  s.questions[1].q = s.questions[0].q.split("|")[0] + "|Different";
});
reject("Questions identiques", "duplicate", (s) => {
  s.questions[1].q = s.questions[0].q;
});
reject("Critère d’arrêt absent", "fields", (s) => {
  delete s.steps[0].stop;
});
reject("Champ ajouté à une réponse", "fields", (s) => {
  s.questions[0].extra = true;
});
reject("Type de contenu erroné", "translation", (s) => {
  s.observed = { fr: "Essai", en: "Test" };
});
reject("Traduction vide", "translation", (s) => {
  s.role = "Essai|  ";
});
reject("Séparateur absent", "translation", (s) => {
  s.steps[0].check = "Essai";
});
reject("Traduction surnuméraire", "translation", (s) => {
  s.questions[0].a = "A|B|C";
});

const forbidden = "private or unsupported content";
for (const [name, content] of [
  ["Lien externe", "https://example.invalid"],
  ["Lien vers un fichier", "file:exemple"],
  ["Adresse de documentation", "192.0.2.1"],
  ["Arobase", "@"],
  ["Barre oblique inverse", "\\"],
  ["Caractère de contrôle", "\n"],
]) {
  reject(name, forbidden, (s) => {
    s.limit = `Limite ${content}|Limit`;
  });
}
reject("Balisage dans une action", forbidden, (s) => {
  s.steps[2].action = "Essai|<b>Test</b>";
});
reject("Balisage dans une réponse", forbidden, (s) => {
  s.questions[3].a = "Essai|</script>";
});
