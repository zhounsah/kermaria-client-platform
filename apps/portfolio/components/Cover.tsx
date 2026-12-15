import type { Project } from "../lib/model";

const steps = Array.from({ length: 12 }, (_, i) => i);
export function SymbolArt({
  visual,
  variant,
}: {
  visual: string;
  variant: number;
}) {
  switch (visual) {
    case "studio":
      return (
        <g>
          <rect
            x="58"
            y="46"
            width="207"
            height="128"
            rx="10"
            fill="var(--deep)"
          />
          <rect
            x="67"
            y="55"
            width="189"
            height="106"
            rx="4"
            fill="var(--cover)"
          />
          <path d="M75 69H247M155 175V193H120M167 175V193H202M119 194H204" />
          <g stroke="var(--signal)" strokeWidth="3" strokeLinecap="round">
            {Array.from({ length: 34 }, (_, i) => {
              const a =
                5 +
                23 *
                  Math.pow(Math.sin(i * 0.47), 2) *
                  (0.35 + 0.65 * Math.pow(Math.cos(i * 0.8), 2));
              return (
                <path
                  key={i}
                  d={"M" + (79 + 5 * i) + " " + (108 - a) + "v" + 2 * a}
                />
              );
            })}
          </g>
          <path d="M76 147H246M85 62h2m5 0h2m5 0h2" opacity=".8" />
          <rect
            x="280"
            y="63"
            width="46"
            height="90"
            rx="23"
            fill="var(--deep)"
          />
          <path d="M270 114v17a33 33 0 0 0 66 0v-17m-33 50v29m-23 1h46M281 95h13m-13 9h13m-13 9h13m31-18h-14m14 9h-14m14 9h-14" />
          <circle cx="303" cy="134" r="5" fill="var(--signal)" stroke="none" />
        </g>
      );
    case "radio-link":
      return (
        <g className="art-motion">
          {[0, 1, 2, 3].map((n) => (
            <path
              key={n}
              d={
                "M" +
                (75 + 27 * n) +
                " " +
                (99 + 24 * n) +
                "q" +
                (125 - 27 * n) +
                " " +
                (-116 + 24 * n) +
                " " +
                (250 - 54 * n) +
                " 0"
              }
              strokeWidth="9"
            />
          ))}
          <circle cx="200" cy="197" r="13" fill="var(--signal)" stroke="none" />
        </g>
      );
    case "storage":
      return (
        <g className="art-motion">
          {[0, 1, 2].map((n) => (
            <g key={n} transform={"translate(0 " + (99 - 46 * n) + ")"}>
              <path d="M111 62v41a89 24 0 0 0 178 0V62" fill="var(--deep)" />
              <ellipse cx="200" cy="62" rx="89" ry="25" fill="var(--cover)" />
              <path d="M133 100l27 5" strokeWidth="6" stroke="var(--signal)" />
            </g>
          ))}
          <ellipse cx="200" cy="69" rx="23" ry="7" fill="var(--deep)" />
        </g>
      );
    case "cloud":
      return (
        <g className="art-motion">
          <path
            d="M125 179a44 44 0 1 1 2-88a79 79 0 0 1 153 13a38 38 0 0 1 1 75z"
            fill="var(--deep)"
          />
          <path
            strokeWidth="7"
            d="M173 187v-71l-18 17m18-17l18 17m37-15v72l-18-18m18 18l18-18"
            stroke="var(--signal)"
          />
        </g>
      );
    case "music":
      return (
        <g className="art-motion">
          <circle cx="200" cy="122" r="97" fill="var(--deep)" />
          {steps.map((i) => (
            <circle
              key={i}
              cx="200"
              cy="122"
              r={40 + i * 4.4}
              opacity=".53"
              strokeWidth=".7"
            />
          ))}
          <circle cx="200" cy="122" r="36" fill="var(--signal)" />
          <circle cx="200" cy="122" r="6" fill="var(--deep)" />
          <path d="M326 45v88l-42 45" strokeWidth="8" />
          <rect x="311" y="33" width="30" height="27" fill="var(--signal)" />
        </g>
      );
    case "packets":
      return (
        <g className="art-motion">
          {[0, 1, 2, 3, 4].map((y) => (
            <g
              key={y}
              transform={
                "translate(" + (y % 2 ? 70 : 96) + " " + (y * 33 + 44) + ")"
              }
            >
              <rect width="237" height="23" rx="4" fill="var(--deep)" />
              {[0, 1, 2, 3, 4, 5].map((x) => (
                <rect
                  key={x}
                  x={7 + x * 38}
                  y="6"
                  width="32"
                  height="11"
                  rx="2"
                  fill={x === y ? "var(--signal)" : "none"}
                />
              ))}
            </g>
          ))}
        </g>
      );
    case "globe":
      return (
        <g className="art-motion">
          <circle cx="200" cy="122" r="93" fill="var(--deep)" />
          <ellipse cx="200" cy="122" rx="42" ry="93" />
          <ellipse cx="200" cy="122" rx="93" ry="42" />
          <path d="M107 122h186M200 29v186" />
          <ellipse
            cx="200"
            cy="122"
            rx="142"
            ry="39"
            transform="rotate(-27 200 122)"
            stroke="var(--signal)"
            strokeWidth="4"
          />
          <circle cx="327" cy="58" r="9" stroke="none" fill="var(--signal)" />
        </g>
      );
    case "infra":
      return (
        <g className="art-motion">
          {[0, 1, 2].map((n) => (
            <g key={n} transform={"translate(0 " + (n * 46 - 38) + ")"}>
              <path fill="var(--cover)" d="M92 121L176 76 308 104 225 150Z" />
              <path
                fill="var(--deep)"
                d="M92 121V141L225 171 308 125V104L225 150Z"
              />
              <path d="M225 150v21" />
              {steps.map((i) => (
                <path
                  key={i}
                  d={"M" + (103 + i * 8) + " " + (128 + i * 1.76) + "v9"}
                />
              ))}
              <circle
                cx="211"
                cy="155"
                r="3"
                stroke="none"
                fill="var(--signal)"
              />
            </g>
          ))}
        </g>
      );
    case "network":
      return (
        <g className="art-motion">
          {[
            [82, 74],
            [100, 190],
            [198, 42],
            [309, 70],
            [292, 188],
            [204, 210],
          ].map(([x, y], i) => (
            <g key={x}>
              <path
                d={"M200 119L" + x + " " + y}
                strokeDasharray={variant % 3 === i % 3 ? "4 5" : undefined}
              />
              <circle fill="var(--deep)" cx={x} cy={y} r={13 + (i % 2) * 4} />
              <circle
                fill="var(--signal)"
                stroke="none"
                cx={x}
                cy={y}
                r={4 + (i % 2)}
              />
            </g>
          ))}
          <path fill="var(--deep)" d="M167 102l33-18 33 18v34l-33 18-33-18z" />
          <path d="M167 102l33 20 33-20m-33 20v32" />
        </g>
      );
    case "terminal":
      return (
        <g className="art-motion">
          <rect
            x="93"
            y="46"
            width="226"
            height="149"
            rx="14"
            fill="var(--deep)"
          />
          <rect
            x="80"
            y="59"
            width="226"
            height="149"
            rx="14"
            fill="var(--cover)"
          />
          <path d="M80 89h226M113 119l19 15-19 15m30-1h27" strokeWidth="4" />
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              cx={100 + i * 14}
              cy={74}
              r="4"
              fill="var(--signal)"
              stroke="none"
            />
          ))}
          <path
            strokeWidth="5"
            d="M111 178h114m9 0h25"
            stroke="var(--signal)"
          />
        </g>
      );
    case "portal":
    case "report":
      return (
        <g className="art-motion">
          <rect
            x="67"
            y="42"
            width="266"
            height="161"
            rx="12"
            fill="var(--deep)"
          />
          <path d="M67 71h266m-205 0v132M83 94h26m-26 14h18m-18 14h21m-21 14h26m-26 14h16" />
          {steps.map((i) => (
            <rect
              key={i}
              stroke="none"
              fill={i % 3 === 0 ? "var(--signal)" : "currentColor"}
              x={146 + i * 14}
              y={128 - (i % 4) * 10}
              width="9"
              height={10 + (i % 4) * 10}
            />
          ))}
          <path d="M146 159h110m-110 13h149m-149 12h70" />
        </g>
      );
    case "identity":
      return (
        <g className="art-motion">
          <path
            d="M200 28l82 33v47c0 55-32 84-82 109-50-25-82-54-82-109V61z"
            fill="var(--deep)"
          />
          {steps.slice(0, 6).map((i) => (
            <path
              key={i}
              d={
                "M" +
                (139 + i * 8) +
                " 132v-24a" +
                (61 - i * 8) +
                " " +
                (61 - i * 8) +
                " 0 0 1 " +
                (122 - i * 16) +
                " 0v" +
                (20 + i * 4)
              }
              stroke={i === 3 ? "var(--signal)" : undefined}
            />
          ))}
          <path
            d="M199 108v64m-15-62v47m-14-19v6"
            strokeWidth="5"
            stroke="var(--signal)"
          />
        </g>
      );
    case "radio":
      return (
        <g className="art-motion">
          {Array.from({ length: 49 }, (_, i) => {
            const a =
              10 +
              Math.round(
                75 *
                  (0.57 + 0.43 * Math.cos(0.3 * i + variant)) *
                  (0.34 + 0.66 * Math.cos(i * 0.77) ** 2),
              );
            return (
              <path
                d={"M" + (32 + 7 * i) + " " + (122 - a) + "v" + 2 * a}
                key={i}
                stroke={i % 7 === 0 ? "var(--signal)" : undefined}
                strokeWidth="3"
              />
            );
          })}
          <circle cx="200" cy="122" r="40" fill="var(--deep)" />
          <path d="M191 104l26 18-26 18z" stroke="none" fill="var(--signal)" />
        </g>
      );
    case "people":
      return (
        <g className="art-motion">
          {[0, 2, 1].map((n) => (
            <g
              key={n}
              transform={
                "translate(" + (112 + 88 * n) + " " + (n === 1 ? -15 : 0) + ")"
              }
            >
              <circle
                cy="90"
                r="32"
                fill={n === 1 ? "var(--signal)" : "var(--deep)"}
              />
              <path d="M-56 184v-8a56 44 0 0 1 112 0v8Z" fill="var(--deep)" />
            </g>
          ))}
        </g>
      );
    default:
      return (
        <g className="art-motion">
          {steps.map((i) => (
            <ellipse
              key={i}
              cx="200"
              cy="122"
              rx="114"
              ry={32 + (variant % 6) * 5}
              transform={"rotate(" + 15 * i + " 200 122)"}
            />
          ))}
          <circle cx="200" cy="122" r="12" fill="var(--signal)" />
        </g>
      );
  }
}

export function Cover({ item, index }: { item: Project; index: number }) {
  return (
    <svg
      aria-hidden="true"
      className={"graphic cover tone-" + (index % 5)}
      viewBox="0 0 400 244"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      <path
        d="M14 30V14h16m340 0h16v16M14 214v16h16m340 0h16v-16"
        opacity=".6"
      />
      <path d="M0 122h400M200 0v244" opacity=".32" strokeDasharray="1 9" />
      <SymbolArt visual={item.context?.visual || "ai"} variant={index} />
    </svg>
  );
}
