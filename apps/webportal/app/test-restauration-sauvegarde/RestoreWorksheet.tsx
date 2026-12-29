"use client";

import { useState } from "react";
import { Printer } from "lucide-react";
import styles from "./restore.module.css";

const checks = [
  ["Définir l’objectif", "Choisissez un fichier non confidentiel et notez la version attendue. Fixez le délai maximal acceptable avant de lancer le chronomètre."],
  ["Retrouver la bonne copie", "Repérez la sauvegarde qui précède la modification simulée. Vérifiez sa date et la présence du fichier."],
  ["Restaurer à part", "Utilisez un dossier de test vide et autorisé. Si l’outil impose d’écraser l’original, interrompez l’exercice."],
  ["Contrôler le contenu", "Ouvrez la copie dans l’application habituelle. Comparez une valeur, une page ou une référence avec la version attendue."],
  ["Faire vérifier l’accès", "Demandez à la personne habilitée de confirmer que la copie est utilisable avec ses droits habituels. Arrêtez le chronomètre."],
] as const;

export function RestoreWorksheet() {
  const [checked, setChecked] = useState<boolean[]>(() => checks.map(() => false));
  const [target, setTarget] = useState("");
  const [elapsed, setElapsed] = useState("");
  const done = checked.filter(Boolean).length;
  const complete = done === checks.length;
  const invalid = (value: string) => value !== "" && (!Number.isSafeInteger(Number(value)) || Number(value) < 1);
  const invalidTime = invalid(target) || invalid(elapsed);
  const difference = Number(elapsed) - Number(target);
  const result = invalidTime
    ? "Indiquez les durées en minutes entières, à partir de 1."
    : !complete
      ? "Cochez chaque contrôle une fois vérifié. En cas de blocage, notez l’étape à reprendre."
      : !target || !elapsed
        ? "Contrôles terminés. Indiquez les deux durées pour comparer le délai au temps prévu."
        : difference > 0
          ? `Délai dépassé de ${difference} min. Repérez l’étape la plus longue et refaites l’essai après correction.`
          : "Délai respecté pour ce fichier témoin. Conservez le bilan avec votre procédure.";

  return (
    <section className={styles.sheet} aria-labelledby="checklist-title">
      <div>
        <h2 id="checklist-title">Les cinq contrôles</h2>
        <p className={styles.note}>Vos réponses restent dans cette page. Imprimez la fiche avant de la quitter.</p>
        <ol className={styles.checks}>
          {checks.map(([title, detail], i) => (
            <li key={title}>
              <label>
                <input type="checkbox" checked={checked[i]}
                  onChange={() => setChecked((current) => current.map((v, j) => i === j ? !v : v))} />
                <span><strong>{i + 1}. {title}</strong>{detail}</span>
              </label>
            </li>
          ))}
        </ol>
      </div>
      <div className={styles.report}>
        <h2>Bilan de l’essai</h2>
        <label>Délai visé (min)
          <input type="number" min="1" step="1" inputMode="numeric" value={target} autoComplete="off"
            aria-invalid={invalid(target)} onChange={(e) => setTarget(e.target.value)} />
        </label>
        <label>Durée mesurée (min)
          <input type="number" min="1" step="1" inputMode="numeric" value={elapsed} autoComplete="off"
            aria-invalid={invalid(elapsed)} onChange={(e) => setElapsed(e.target.value)} />
        </label>
        <div role="status" aria-atomic="true" className={done || elapsed || target ? undefined : styles.blankStatus}>
          <strong>{done} / {checks.length} contrôles effectués</strong>
          <p>{result}</p>
        </div>
        <button type="button" className="button" onClick={() => window.print()}>
          <Printer size={18} aria-hidden="true" /> Imprimer la fiche
        </button>
        <p className={styles.printOnly}>Date et référence du test</p>
        <p className={styles.printOnly}>Résultat et point à reprendre</p>
      </div>
    </section>
  );
}
