// Three interchangeable illustrations. Deterministic paths keep SSR and hydration identical.
const ticks = Array.from({ length: 51 }, (_, i) => i);
const marks = Array.from({ length: 16 }, (_, i) => i);

export function PortraitArt({ index }: { index: number }) {
  return (
    <svg className="portrait-art" viewBox="0 0 540 310" aria-hidden="true">
      <defs>
        <pattern
          id="portrait-grid"
          width="22"
          height="22"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r=".9" fill="#accfff" opacity=".56" />
        </pattern>
        <linearGradient id="portrait-light" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#edf5ff" />
          <stop offset="1" stopColor="#86b7ff" />
        </linearGradient>
        <linearGradient id="portrait-ink" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#244ba0" />
          <stop offset="1" stopColor="#041945" />
        </linearGradient>
        <linearGradient id="portrait-beam" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#eef7ff" stopOpacity=".84" />
          <stop offset="1" stopColor="#9ccafa" stopOpacity=".05" />
        </linearGradient>
      </defs>
      <rect width="540" height="310" fill="url(#portrait-grid)" />
      <g fill="none" stroke="#91beff" opacity=".35">
        {[98, 118, 138].map((r) => (
          <circle key={r} cx="270" cy="150" r={r} />
        ))}
        <path d="M32 150h476M270 8v284" strokeDasharray="3 9" />
      </g>
      {index === 0 && (
        <g>
          {ticks.map((i) => {
            const h =
              6 +
              Math.round(
                75 *
                  (0.12 + Math.cos(i * 1.35) ** 2) *
                  (0.48 + 0.48 * Math.sin(0.51 * i)),
              );
            return (
              <rect
                key={i}
                x={18 + i * 10}
                width="4"
                y={152 - h}
                height={h * 2}
                rx="2"
                fill={i % 9 === 1 ? "#ff8b46" : "#e5f3ff"}
                opacity={i > 3 && i < 47 ? 0.76 : 0.36}
              />
            );
          })}
          <g transform="rotate(13 270 150)">
            <path
              d="M191 142v19a79 79 0 0 0 158 0v-19M270 240v38M234 279h72"
              stroke="#0a214c"
              strokeWidth="17"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M191 142v19a79 79 0 0 0 158 0v-19M270 240v38M234 279h72"
              stroke="#d7e8ff"
              strokeWidth="7"
              strokeLinecap="round"
              fill="none"
            />
            <rect
              x="216"
              y="31"
              width="108"
              height="182"
              rx="54"
              fill="url(#portrait-ink)"
              stroke="#071b49"
              strokeWidth="5"
            />
            <rect
              x="222"
              y="36"
              width="96"
              height="172"
              rx="48"
              stroke="#85bbff"
              strokeWidth="2"
              fill="none"
            />
            {marks.slice(0, 10).map((i) => (
              <path
                key={i}
                d={
                  "M" +
                  (237 + (i === 0 ? 8 : 0)) +
                  " " +
                  (62 + i * 9) +
                  "H" +
                  (303 - (i === 0 ? 8 : 0))
                }
                stroke="url(#portrait-light)"
                strokeWidth="4"
                strokeLinecap="round"
              />
            ))}
            <path d="M221 155H319" stroke="#ff782d" strokeWidth="5" />
            <circle cx="270" cy="180" r="7" fill="#ff864b" />
            {[191, 349].map((x) => (
              <circle
                key={x}
                cx={x}
                cy="150"
                r="10"
                stroke="#193664"
                strokeWidth="5"
                fill="#ff8346"
              />
            ))}
          </g>
        </g>
      )}
      {index === 1 && (
        <g>
          <path
            d="M-10 216Q80 48 215 147T557 83"
            fill="none"
            stroke="#fff"
            strokeWidth="3"
            strokeDasharray="5 9"
          />
          <circle cx="58" cy="144" r="8" fill="#ff7932" />
          <circle cx="476" cy="155" r="8" fill="#ff7932" />
          <g transform="rotate(45 270 150)" strokeLinejoin="round">
            <path
              d="M270 18Q288 35 288 74L288 105 414 181 414 207 285 166 280 232 314 261 314 279 270 265 226 279 226 261 260 232 255 166 126 207 126 181 252 105 252 74Q252 35 270 18Z"
              fill="url(#portrait-light)"
              stroke="#102d78"
              strokeWidth="4"
            />
            <path
              d="M271 22V260L310 273 310 263 277 232 282 162 410 200 410 184 285 107 285 74Z"
              fill="#4370c2"
              opacity=".58"
            />
            <path
              d="M270 64V169M225 168V141M315 168V141"
              stroke="#092a78"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d="M130 184v17M410 184v17M270 196v50"
              stroke="#ff6f20"
              strokeWidth="7"
            />
          </g>
        </g>
      )}
      {index === 2 && (
        <g>
          <ellipse cx="270" cy="258" rx="197" ry="33" fill="#051d63" />
          {[-1, 1].map((s) => (
            <g
              key={s}
              transform={
                "translate(" + (270 + 150 * s) + " 14) skewX(" + -30 * s + ")"
              }
            >
              <path d="M-14 40L-88 240H88L14 40Z" fill="url(#portrait-beam)" />
              <rect
                x="-25"
                y="8"
                width="50"
                height="42"
                rx="5"
                fill="#0c2450"
                stroke="#9ccfff"
                strokeWidth="3"
              />
              <path
                d="M-18 50h36"
                stroke="#ff854d"
                strokeWidth="9"
                strokeLinecap="round"
              />
            </g>
          ))}
          <g transform="rotate(-9 270 180)" stroke="#051e4d" strokeWidth="4">
            <rect
              x="184"
              y="150"
              width="172"
              height="106"
              rx="6"
              fill="url(#portrait-ink)"
            />
            <path
              d="M198 203h145M240 203v37M290 203v37"
              stroke="#95b5ee"
              strokeWidth="2"
            />
            <path d="M194 181h106" stroke="#ff8641" strokeWidth="7" />
            <g transform="rotate(-20 185 144)">
              <rect x="185" y="109" width="170" height="32" fill="#cfe3ff" />
              {Array.from({ length: 5 }, (_, i) => (
                <path
                  key={i}
                  stroke="#0c204c"
                  strokeWidth="15"
                  d={"M" + (204 + i * 32) + " 110l-10 30"}
                />
              ))}
            </g>
          </g>
        </g>
      )}
    </svg>
  );
}
