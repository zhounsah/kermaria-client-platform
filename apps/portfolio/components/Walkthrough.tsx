import { useChoice } from "../lib/use-choice";

import { tr, type Walkthrough as Model } from "../lib/model";
const shapes = {
  computer: "M3 5h26v18H3z M9 27h14 M16 23v4 M7 11l4 4-4 3 M14 18h6",
  terminal: "M2 5h28v22H2z M2 11h28 M6 8h1 M10 8h1 M6 15l4 3-4 4 M14 22h7",
  server: "M4 3h24v7H4z M4 13h24v7H4z M4 23h24v6H4z M8 6.5h2 M8 16.5h2 M8 26h2",
  switch: "M2 9h28v14H2z M6 13h20 M6 18h2 M12 18h2 M18 18h2 M24 18h2",
  user: "M10 10a6 6 0 1 1 12 0a6 6 0 1 1 -12 0 M5 29v-2a11 8 0 0 1 22 0v2z",
  file: "M7 2h12l7 7v21H7z M18 2v8h8 M12 16h10 M12 21h7",
  directory:
    "M11 3h10v7H11z M16 10v6 M6 21v-5h20v5 M2 21h8v8H2z M22 21h8v8h-8z",
  chat: "M3 4h26v19H14l-8 6v-6H3z M9 11h14 M9 16h10",
  brain:
    "M13 3h6v5h-6z M4 21h6v6H4z M22 21h6v6h-6z M13 16a3 3 0 1 1 6 0a3 3 0 1 1 -6 0 M16 8v5 M13 18l-4 3 M19 18l4 3",
  lock: "M6 13h20v15H6z M10 13V9a6 6 0 0 1 12 0v4 M16 19v4",
  globe:
    "M3 16a13 13 0 1 1 26 0a13 13 0 1 1 -26 0 M16 3C8 8 8 24 16 29C24 24 24 8 16 3 M3 16h26",
  database:
    "M4 8a12 5 0 1 0 24 0a12 5 0 1 0 -24 0 M4 8v16a12 5 0 0 0 24 0V8 M4 16a12 5 0 0 0 24 0",
  copy: "M5 5h17v18H5z M10 23v5h17V10h-5",
  check: "M4 16a12 12 0 1 1 24 0a12 12 0 1 1 -24 0 M10 16l4 4 8-9",
};
const flow: Record<Model["type"], (keyof typeof shapes)[]> = {
  migration: ["file", "server", "database", "check"],
  network: ["computer", "switch", "server", "globe"],
  ai: ["chat", "brain", "database", "chat"],
  access: ["terminal", "directory", "lock", "computer"],
  portal: ["user", "globe", "server", "database"],
  backup: ["file", "server", "copy", "check"],
};
export function Walkthrough({ model, en }: { model: Model; en: boolean }) {
  const t = tr(en),
    [selected, show] = useChoice(
      "step",
      model.steps.map((_, i) => String(i + 1)),
    ),
    [, stop, explanation] = model.steps[selected];
  return (
    <div className="lab-demo">
      <h2>{t(model.heading)}</h2>
      <p>{t(model.description)}</p>
      <div
        role="group"
        aria-label={t("Étape à illustrer|Choose a step")}
        className="demo-controls"
      >
        {model.steps.map(([action], i) => (
          <button
            type="button"
            key={action}
            aria-pressed={i === selected}
            onClick={() => show(i)}
            aria-controls="explanation"
          >
            {t(action)}
          </button>
        ))}
      </div>
      <ol key={selected} className="signal-map">
        {model.nodes.map((label, i) => (
          <li
            key={label}
            data-state={i === stop ? "current" : i < stop ? "past" : "future"}
          >
            <div>
              <svg
                aria-hidden="true"
                viewBox="0 0 32 32"
                width={32}
                height={32}
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                stroke="currentColor"
              >
                <path d={shapes[flow[model.type][i]]} />
              </svg>
            </div>
            <span>{t(label)}</span>
          </li>
        ))}
      </ol>
      <p id="explanation" aria-live="polite">
        <strong>{t(model.nodes[stop])} · </strong>
        {t(explanation)}
      </p>
    </div>
  );
}
