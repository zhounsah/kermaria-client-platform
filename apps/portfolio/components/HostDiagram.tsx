export function HostDiagram({ stage }: { stage: number }) {
  return (
    <svg viewBox="0 0 540 286" aria-hidden="true">
      <defs>
        <pattern id="dots" width="15" height="15" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".9" fill="#ffffff49" />
        </pattern>
      </defs>
      <rect width="540" height="286" fill="url(#dots)" />
      <g fill="#101a30" stroke="#f6f9ff" strokeWidth="2.5">
        <rect x="106" y="33" width="54" height="106" rx="5" />
        <path d="M114 47h38m-38 7h38m-38 7h38" />
        <circle cx="146" cy="124" r="4" fill="#ff611c" />
        <g opacity={stage === 0 ? 0 : 1}>
          <rect x="323" y="44" width="135" height="84" rx="5" />
          <path d="M323 128h135l16 11H307Z" />
          <path
            d="M350 75l10 10-10 10m18 0h19"
            fill="none"
            stroke="#ff7738"
            strokeWidth="4"
          />
        </g>
        <g
          transform={
            stage === 0 ? "translate(356 53)" : "translate(237 56) scale(.8)"
          }
        >
          <rect width="72" height="84" fill="#dbe9fe" rx="4" />
          <path d="M56 3V80" stroke="#14274a" />
          <circle cx="64" cy="12" r="3" fill="#00ac78" />
        </g>
      </g>
      <g
        fill="#fff"
        fontFamily="Consolas,monospace"
        fontSize="16"
        textAnchor="middle"
      >
        <text x="133" y="164">
          OptiPlex 5070
        </text>
        {stage > 0 && (
          <text x="390" y="164">
            ASUS
          </text>
        )}
        <text x={stage === 0 ? 390 : 266} y="164">
          NAS
        </text>
      </g>
      <g opacity={stage === 2 ? 1 : 0}>
        <path
          d="M133 175v12h257v-12m-128 12v18"
          stroke="#ff9151"
          strokeWidth="3"
          fill="none"
        />
        <rect
          x="100"
          y="204"
          width="335"
          height="49"
          rx="5"
          fill="#131b31"
          stroke="#fff"
          strokeWidth="3"
        />
        <rect x="114" y="213" width="22" height="12" rx="2" fill="#7084ae" />
        <circle cx="118" cy="219" r="1.8" fill="#ff9044" />
        <rect x="140" y="213" width="22" height="12" rx="2" fill="#7084ae" />
        <circle cx="144" cy="219" r="1.8" fill="#ff9044" />
        <rect x="166" y="213" width="22" height="12" rx="2" fill="#7084ae" />
        <circle cx="170" cy="219" r="1.8" fill="#ff9044" />
        <rect x="192" y="213" width="22" height="12" rx="2" fill="#7084ae" />
        <circle cx="196" cy="219" r="1.8" fill="#ff9044" />
        <rect x="218" y="213" width="22" height="12" rx="2" fill="#7084ae" />
        <circle cx="222" cy="219" r="1.8" fill="#ff9044" />
        <rect x="244" y="213" width="22" height="12" rx="2" fill="#7084ae" />
        <circle cx="248" cy="219" r="1.8" fill="#ff9044" />
        <rect x="270" y="213" width="22" height="12" rx="2" fill="#7084ae" />
        <circle cx="274" cy="219" r="1.8" fill="#ff9044" />
        <rect x="296" y="213" width="22" height="12" rx="2" fill="#7084ae" />
        <circle cx="300" cy="219" r="1.8" fill="#ff9044" />
        <rect x="322" y="213" width="22" height="12" rx="2" fill="#7084ae" />
        <circle cx="326" cy="219" r="1.8" fill="#ff9044" />
        <rect x="348" y="213" width="22" height="12" rx="2" fill="#7084ae" />
        <circle cx="352" cy="219" r="1.8" fill="#ff9044" />
        <rect x="374" y="213" width="22" height="12" rx="2" fill="#7084ae" />
        <circle cx="378" cy="219" r="1.8" fill="#ff9044" />
        <rect x="400" y="213" width="22" height="12" rx="2" fill="#7084ae" />
        <circle cx="404" cy="219" r="1.8" fill="#ff9044" />
        <rect x="114" y="231" width="22" height="12" rx="2" fill="#7084ae" />
        <circle cx="118" cy="237" r="1.8" fill="#ff9044" />
        <rect x="140" y="231" width="22" height="12" rx="2" fill="#7084ae" />
        <circle cx="144" cy="237" r="1.8" fill="#ff9044" />
        <rect x="166" y="231" width="22" height="12" rx="2" fill="#7084ae" />
        <circle cx="170" cy="237" r="1.8" fill="#ff9044" />
        <rect x="192" y="231" width="22" height="12" rx="2" fill="#7084ae" />
        <circle cx="196" cy="237" r="1.8" fill="#ff9044" />
        <rect x="218" y="231" width="22" height="12" rx="2" fill="#7084ae" />
        <circle cx="222" cy="237" r="1.8" fill="#ff9044" />
        <rect x="244" y="231" width="22" height="12" rx="2" fill="#7084ae" />
        <circle cx="248" cy="237" r="1.8" fill="#ff9044" />
        <rect x="270" y="231" width="22" height="12" rx="2" fill="#7084ae" />
        <circle cx="274" cy="237" r="1.8" fill="#ff9044" />
        <rect x="296" y="231" width="22" height="12" rx="2" fill="#7084ae" />
        <circle cx="300" cy="237" r="1.8" fill="#ff9044" />
        <rect x="322" y="231" width="22" height="12" rx="2" fill="#7084ae" />
        <circle cx="326" cy="237" r="1.8" fill="#ff9044" />
        <rect x="348" y="231" width="22" height="12" rx="2" fill="#7084ae" />
        <circle cx="352" cy="237" r="1.8" fill="#ff9044" />
        <rect x="374" y="231" width="22" height="12" rx="2" fill="#7084ae" />
        <circle cx="378" cy="237" r="1.8" fill="#ff9044" />
        <rect x="400" y="231" width="22" height="12" rx="2" fill="#7084ae" />
        <circle cx="404" cy="237" r="1.8" fill="#ff9044" />
        <text
          x="266"
          y="277"
          fill="#fff"
          textAnchor="middle"
          fontFamily="Consolas,monospace"
          fontSize="16"
        >
          PowerEdge R740xd
        </text>
      </g>
    </svg>
  );
}
