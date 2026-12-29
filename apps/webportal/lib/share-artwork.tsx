import { ImageResponse } from "next/og";
import { shareCards, type ShareTheme } from "@/lib/share-cards";
import { BRAND_NAME } from "@/lib/brand-identity";

export const shareSize = { width: 1200, height: 630 };

export function shareArtwork(theme: ShareTheme) {
  const [category, lineOne, lineTwo] = shareCards[theme];
  const ink = "#0B1730";
  const blue = "#1956C8";
  const cyan = "#38BDF8";
  return new ImageResponse(
    <div style={{
      ...shareSize, display: "flex", flexDirection: "column", background: ink, color: "white",
      position: "relative", overflow: "hidden", padding: "58px 68px", justifyContent: "space-between",
    }}>
      <div style={{ position: "absolute", right: -80, top: -34, display: "flex" }}>
        <svg width="490" height="700" viewBox="0 0 490 700" fill="none">
          <circle cx="430" cy="370" r="330" fill="#102954" />
          <circle cx="410" cy="360" r="260" fill={blue} />
          <circle cx="410" cy="360" r="198" stroke="#8DCCFF" strokeWidth="2" />
          <circle cx="410" cy="360" r="124" stroke="#8DCCFF" strokeWidth="2" />
          <path d="M75 635V474L258 291V88M129 700V525L313 341V0" stroke="#BFE9FF" strokeWidth="4" />
          <path d="M355 700V480L155 280V0" stroke={cyan} strokeWidth="5" />
          <circle cx="155" cy="280" r="17" fill={cyan} stroke={ink} strokeWidth="6" />
          <circle cx="258" cy="291" r="17" fill="white" stroke={ink} strokeWidth="6" />
          <circle cx="313" cy="341" r="12" fill={ink} stroke="white" strokeWidth="5" />
          <circle cx="355" cy="480" r="18" fill={cyan} stroke={ink} strokeWidth="6" />
        </svg>
      </div>
      <div style={{ display: "flex", alignItems: "center", fontSize: 36, fontWeight: 700, letterSpacing: -1 }}>
        <svg width="62" height="62" viewBox="0 0 48 48">
          <rect width="48" height="48" rx="12" fill={blue} />
          <path d="M15 15H33L17.12 30.88C16.06 31.94 14.3 33 15 33H33" fill="none" stroke="#F8FAFC" strokeWidth="3.2" strokeLinecap="square" />
          <circle cx="33" cy="15" r="4.6" fill={blue} />
          <circle cx="33" cy="15" r="3" fill={cyan} />
        </svg>
        <span style={{ marginLeft: 18 }}>{BRAND_NAME}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", width: 815 }}>
        <span style={{ color: "#82D7FF", fontSize: 25, letterSpacing: 2, textTransform: "uppercase", marginBottom: 19 }}>{category}</span>
        {[lineOne, lineTwo].map((line) => (
          <span key={line} style={{ fontSize: 70, lineHeight: 1.12, letterSpacing: -2.7, fontWeight: 700 }}>{line}</span>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", fontSize: 26, color: "#DDEBFF" }}>
        <span style={{ display: "flex", background: cyan, width: 51, height: 4, marginRight: 18 }} />
        zachary-it.fr
      </div>
    </div>,
    shareSize,
  );
}
