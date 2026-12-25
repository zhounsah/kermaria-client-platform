import { writeFileSync } from "node:fs";
import { join } from "node:path";

// Local index. Only include public titles, short descriptions and stable site paths.
export function makeIndex(profile, target) {
  for (const en of [false, true]) {
    const t = (value) => value?.split("|")[+en] || value?.split("|")[0] || "";
    const lang = en ? "en" : "fr";
    const entries = [];
    const home = en ? "en.html" : "index.html";
    const add = (category, title, keywords, path) =>
      entries.push({
        category: t(category),
        title: t(title),
        terms: keywords.map(t).join(" "),
        path,
      });
    const section = (title, id, terms = []) =>
      add("Portfolio", title, terms, home + "#" + id);
    section("Mon parcours|My journey", "path", profile.bio);
    if (profile.projects.some((p) => p.studio)) {
      section("Mes projets en 3D|My projects in 3D", "immersions", [
        "visites immersives|immersive tours",
      ]);
      for (const [scene, title] of [
        [
          "boutique",
          "En boutique · Caisse et secours 3D|In store · Till and fallback in 3D",
        ],
        ["studio", "Studio radio en 3D|Radio studio in 3D"],
        ["pc", "Montage PC en 3D|PC assembly in 3D"],
        ["reseau", "Visite de HOME.BZH|HOME.BZH in 3D"],
        ["histoire", "Générations en 3D|Lab history in 3D"],
        ["ia", "Kermaria AI en 3D|Kermaria AI in 3D"],
      ])
        add(
          "Immersion 3D",
          title,
          [
            "3D",
            scene,
            ...(scene === "boutique"
              ? [
                  profile.projects.find((p) => p.storeTour)?.category || "",
                  "KerAwen RDS",
                ]
              : []),
          ],
          "bundle/immersion-" + lang + ".html#" + scene,
        );
    }
    add(
      "Portfolio",
      "CV et fiche de compétences|Résumé and skills sheet",
      ["CV", "PDF", "ATS"],
      en ? "resume.html" : "cv.html",
    );
    add(
      "Portfolio",
      "Mode présentation|Presentation mode",
      ["oral", "diaporama|slides", "hors ligne|offline"],
      en ? "presentation-en.html" : "presentation.html",
    );
    section("Contact", "contact", ["LinkedIn", "GitHub", "mail"]);
    section("Réalisations|Projects", "projects");
    section("Compétences en pratique|Skills in practice", "skills");
    if (profile.e5)
      add(
        "BTS SIO",
        "E5 · Tableau et fiches|E5 · Overview and records",
        [
          "annexe 6",
          "synthèse|summary",
          ...profile.e5.groups.map(([name]) => name),
        ],
        "bundle/e5-" + lang + ".html",
      );
    if (profile.training) {
      const { school, course, campus, blocks } = profile.training;
      section(school + " · " + course, "formation", [campus]);
      for (const block of blocks) {
        add(
          "BTS SIO",
          block.key + " · " + t(block.name),
          [block.ref, block.name],
          home + "?bloc=" + block.key + "#blocs",
        );
        for (const row of block.practice || [])
          add(
            "Entraînement|Practice",
            row.title,
            [
              block.key,
              block.name,
              row.id,
              "mise en situation|practice scenario",
            ],
            "bundle/situations-" + lang + ".html#" + row.id,
          );
      }
    }
    if (profile.experiences?.length)
      for (const e of profile.experiences)
        add(
          "Expérience|Experience",
          e.title,
          [e.position, e.place, e.summary],
          home + "#experience",
        );
    if (profile.portrait) {
      section("Après le BTS|After graduation", "future", [
        profile.portrait.direction,
      ]);
      section(
        profile.portrait.title,
        "path",
        profile.portrait.interests.map((row) => row[0]),
      );
    }
    section("HOME.BZH · G1 → G6.1", "generations", [
      ...profile.milestones.flat(),
      "OptiPlex",
      "ASUS",
      "Hyper-V",
      "R740xd",
      "évolution|evolution",
    ]);
    section(
      "Infrastructure · Hyper-V",
      "infra",
      profile.metrics.map((row) => row[1]),
    );
    if (profile.photos.length)
      section("Photos du laboratoire|Lab photos", "photos");
    if (profile.security)
      section("Cybersécurité|Cybersecurity", "cyber", [
        profile.security.achievement?.event || "",
        ...profile.security.topics.map((topic) => topic[0]),
      ]);
    section("Zachary IT", "zit", [
      "Kermaria",
      "entrepreneuriat|entrepreneurship",
    ]);
    section(profile.watchFocus || "Journal de laboratoire|Lab notes", "watch", [
      "veille technologique|technology watch",
    ]);
    for (const item of profile.projects)
      add(
        "Projet|Project",
        item.title,
        [
          item.category,
          item.id,
          ...(item.topics || []),
          ...(item.keywords || []),
          item.role,
          item.context?.status,
          item.context?.when,
          item.study?.context,
          item.study?.decision,
          item.study?.trace,
          item.study?.lesson,
          ...(item.study?.rows || []).flat(),
          ...(item.study?.refs || []).map((r) => r[0]),
          ...(item.walkthrough?.steps || []).flatMap(([name, , text]) => [
            name,
            text,
          ]),
          item.lead,
          item.work,
          item.study?.heading,
          item.result,
          ...(item.studio
            ? ["PC RSV AMD Intel Ryzen 5700X i5-14400 Wi-Fi"]
            : []),
          ...item.skills,
          ...(item.context?.units || []),
        ],
        lang + "/" + item.id + ".html",
      );
    for (const item of profile.articles || [])
      add(
        "Veille|Notes",
        item.title,
        [item.track, item.intro],
        lang + "/veille-" + item.id + ".html",
      );
    const stops = [
      "tour",
      "facade",
      "stockage",
      "raid",
      "nvme",
      "air",
      "cpu",
      "memoire",
      "boot",
      "eclate",
      "hyperv",
      "prod",
    ];
    profile.chapters.forEach((c, i) =>
      add(
        "Visite 3D|3D tour",
        t(c[3]).replaceAll("\n", " "),
        [c[1], c[2], c[4], c[5]],
        home + "#" + stops[i],
      ),
    );
    // Prioritise dedicated cases when a query matches their identifier or aliases.
    for (const entry of entries) {
      const item = profile.projects.find(
        (p) => entry.path === lang + "/" + p.id + ".html",
      );
      if (item)
        entry.aliases = [item.id, ...(item.keywords || []).map(t)].join(" ");
    }
    writeFileSync(
      join(target, "search-" + lang + ".json"),
      JSON.stringify(entries),
    );
  }
}
