import { useChoice } from "../lib/use-choice";

import { tr, type Project } from "../lib/model";

type Estimate = NonNullable<Project["studio"]>;
const scenarios = [
  "Vue d’ensemble|Overview",
  "Production isolée|Production isolated",
  "Antenne isolée|On-air area isolated",
  "Cœur indisponible|Core unavailable",
];
const notes = [
  "Chaque zone rejoint le cœur à 10 Gb/s par sa propre liaison. Les postes de diffusion principaux restent physiques dans la proposition.|Each zone has its own 10 Gbps link to the core. The proposed design keeps the main broadcast workstations on physical hardware.",
  "Si le commutateur de production s’arrête, la régie garde son chemin vers le cœur. Un contenu disponible uniquement en production peut rester inaccessible.|If the production switch goes offline, the control room keeps its path to the core. Material available only in production may still be inaccessible.",
  "Si la régie perd son commutateur, le réseau de production garde sa liaison. Cela ne garantit pas la poursuite du direct.|If the on-air switch fails, production keeps its uplink. This alone does not ensure the show can stay on air.",
  "Les deux liaisons aboutissent au même cœur. S’il s’arrête, les deux zones perdent ce chemin, même si leurs commutateurs locaux restent allumés.|Both links lead to the same core. If it stops, both areas lose this path even if the local switches keep running.",
];
export function Studio({ en, estimate }: { en: boolean; estimate: Estimate }) {
  const t = tr(en);
  const [scenario, choose] = useChoice(
    "scenario",
    scenarios.map((_, i) => String(i + 1)),
  );
  const money = (cents: number) =>
    new Intl.NumberFormat(en ? "en-IE" : "fr-FR", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: cents % 100 ? 2 : 0,
    }).format(cents / 100);
  const offline = (n: number) => scenario === 3 || scenario === n;
  return (
    <section className="studio" aria-label={t("Étude du studio|Studio design")}>
      <svg
        className="studio-print"
        viewBox="0 0 720 135"
        role="img"
        aria-label={t(
          "Deux liaisons directes vers le cœur proposé|Two direct links to the proposed core",
        )}
      >
        <rect x="1" y="1" width="718" height="133" rx="14" fill="#eef4ff" />
        <g fill="none" stroke="#1b50c7" strokeWidth="2">
          <path d="M360 44V65H181V89M360 65H539V89" />
        </g>
        <rect x="235" y="10" width="250" height="37" rx="7" fill="#143776" />
        <rect x="40" y="86" width="282" height="37" rx="7" fill="#d2e2ff" />
        <rect x="398" y="86" width="282" height="37" rx="7" fill="#d2e2ff" />
        <g
          fontFamily="Arial,sans-serif"
          textAnchor="middle"
          fontSize="16"
          fontWeight="bold"
          fill="#102544"
        >
          <text x="360" y="34" fill="white">
            {t("Cœur proposé à 10 Gb/s|Proposed 10 Gbps core")}
          </text>
          <text x="181" y="110">
            {t("Production et cabine|Production and booth")}
          </text>
          <text x="539" y="110">
            {t("Antenne et régie|On air and control room")}
          </text>
        </g>
      </svg>
      <div className="airboard">
        <div className="air-title">
          <div>
            <small>{t("Simulation pédagogique|Illustrative simulation")}</small>
            <h2>{t("Si une liaison s’arrête…|What if a link goes down?")}</h2>
          </div>
          <span>{t("Réseau à l’étude|Proposed network")}</span>
        </div>
        <div
          role="group"
          aria-label={t("Scénario réseau|Network scenario")}
          className="air-options"
        >
          {scenarios.map((s, i) => (
            <button
              type="button"
              aria-controls="air-effect"
              key={s}
              onClick={() => choose(i)}
              aria-pressed={i === scenario}
            >
              {t(s)}
            </button>
          ))}
        </div>
        <div className="air-net" aria-hidden="true">
          <div className="air-core" data-lost={scenario === 3}>
            <b>{t("Cœur du studio|Studio core")}</b>
            <span>
              {scenario === 3 ? t("Indisponible|Offline") : "10 Gb/s"}
            </span>
            <div>
              {Array.from({ length: 8 }, (_, n) => (
                <i key={n} />
              ))}
            </div>
          </div>
          <div className="air-branches">
            {[1, 2].map((n) => (
              <div key={n} className="air-branch" data-lost={offline(n)}>
                <svg
                  width="100%"
                  height="68"
                  viewBox="0 0 200 68"
                  preserveAspectRatio="none"
                >
                  <path
                    d={
                      n === 1
                        ? "M200 0V17Q200 30 187 30H113Q100 30 100 43V68"
                        : "M0 0V17Q0 30 13 30H87Q100 30 100 43V68"
                    }
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                <div className="air-room">
                  <svg
                    viewBox="0 0 48 48"
                    width="46"
                    height="46"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path
                      d={
                        n === 1
                          ? "M4 7H44V34H4ZM24 35V41M14 41H34M10 21H14L17 14L21 28L25 15L29 24L33 19L36 21H39"
                          : "M16 12a8 8 0 0 1 16 0V22a8 8 0 0 1-16 0ZM10 21a14 14 0 0 0 28 0M24 35V43M16 43H32M17 15H21M17 21H21M31 15H27M31 21H27"
                      }
                    />
                  </svg>
                  <b>
                    {t(
                      n === 1
                        ? "Production et cabine|Production and booth"
                        : "Antenne et régie|On air and control room",
                    )}
                  </b>
                  <span>
                    {offline(n)
                      ? t("Liaison interrompue|Link interrupted")
                      : t("Liaison active|Link available")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <p id="air-effect" aria-live="polite">
          {t(notes[scenario])}
        </p>
      </div>
      <div className="studio-pc">
        <small>
          {t(
            "Comparatif du 24 septembre 2026|Comparison dated 24 September 2026",
          )}
        </small>
        <h2>
          {t(
            "Deux configurations pour un même poste|Two builds for the same workstation",
          )}
        </h2>
        <p>
          {t(
            "Pour isoler l’effet du processeur et de la carte mère, j’ai conservé la même base dans les deux propositions.|To isolate the effect of the CPU and motherboard, I kept the same components in both proposals.",
          )}
        </p>
        <div className="studio-specs">
          {[
            "32 Go DDR4|32 GB DDR4",
            "RTX 5050",
            "SSD NVMe 512 Go|512 GB NVMe SSD",
            "Ethernet 2,5 Gb/s|2.5 Gbps Ethernet",
          ].map((s) => (
            <span key={s}>{t(s)}</span>
          ))}
        </div>
        <div className="studio-prices">
          {(["intel", "amd"] as const).map((v) => (
            <div key={v} data-chosen={estimate.selected === v}>
              <small>
                {t(
                  estimate.selected === v
                    ? "Choix retenu|Selected"
                    : "Alternative étudiée|Alternative",
                )}
              </small>
              <h3>
                {v === "intel" ? "Intel Core i5-14400" : "AMD Ryzen 7 5700X"}
              </h3>
              <strong>{money(estimate[v])}</strong>
              <p>
                {t(
                  v === "intel"
                    ? "La partie graphique intégrée offre une possibilité d’affichage de secours. Quick Sync ajoute une option d’encodage vidéo.|Integrated graphics provide a possible backup display. Quick Sync adds a video encoding option."
                    : "L’affichage dépend de la carte graphique dédiée. Cette variante utilise la plateforme AM4.|Video output relies on the dedicated graphics card. This build uses the AM4 platform.",
                )}
              </p>
            </div>
          ))}
        </div>
        <p>
          {t("Écart par poste|Difference per workstation")}{" "}
          <b>{money(Math.abs(estimate.amd - estimate.intel))}</b>.{" "}
          {t(
            "Ces montants correspondent au relevé des composants. Le montant payé n’est pas communiqué.|The amounts are component estimates. The actual purchase price is not disclosed.",
          )}
        </p>
        <div className="studio-total">
          <strong>
            {money(estimate.network)} {t("HT|excl. VAT")}
          </strong>
          <p>
            {t(
              "Sous-total provisoire du réseau, séparé du prix des PC. Il exclut les équipements amont de la maquette, la pose, le câblage du bâtiment, la baie, l’alimentation et le serveur optionnel.|Provisional network subtotal, separate from PC prices. Upstream placeholders, installation, building cabling, rack, power and the optional server are excluded.",
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
