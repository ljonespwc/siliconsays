import type { CardProps } from "./types";
import { formatDate, sortClustersByRank } from "./util";

export function BoardCard({
  question,
  clusters,
  totalResponses,
  date,
  width,
  height,
}: CardProps) {
  const sorted = sortClustersByRank(clusters);
  const formattedDate = formatDate(date);
  const isLandscape = width > height;

  // ── Pixel-perfect values for each size ──
  // Landscape: 1200×630 (OG social share)
  // Square: 1080×1080 (download card)
  const v = isLandscape
    ? {
        outerPadX: 160,
        outerPadY: 30,
        innerPadX: 40,
        innerPadTop: 30,
        innerPadBottom: 24,
        headerFont: 12,
        headerMB: 6,
        questionFont: 22,
        questionMB: 4,
        metaFont: 12,
        metaMB: 16,
        rowH: 36,
        rowGap: 4,
        rankFont: 16,
        labelFont: 14,
        pctFont: 15,
        footerMT: 12,
        footerPT: 10,
        footerFont: 12,
        footerBrandFont: 11,
      }
    : {
        outerPadX: 70,
        outerPadY: 60,
        innerPadX: 44,
        innerPadTop: 50,
        innerPadBottom: 40,
        headerFont: 18,
        headerMB: 14,
        questionFont: 28,
        questionMB: 10,
        metaFont: 18,
        metaMB: 40,
        rowH: 52,
        rowGap: 8,
        rankFont: 22,
        labelFont: 18,
        pctFont: 20,
        footerMT: 24,
        footerPT: 19,
        footerFont: 16,
        footerBrandFont: 14,
      };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width,
        height,
        background: "#050a24",
        paddingLeft: v.outerPadX,
        paddingRight: v.outerPadX,
        paddingTop: v.outerPadY,
        paddingBottom: v.outerPadY,
      }}
    >
      {/* Card container */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          background: "linear-gradient(160deg, #0f1a6b, #091247)",
          borderRadius: 20,
          paddingLeft: v.innerPadX,
          paddingRight: v.innerPadX,
          paddingTop: v.innerPadTop,
          paddingBottom: v.innerPadBottom,
          position: "relative",
          overflow: "hidden",
          boxShadow: "0 40px 80px rgba(0,0,50,0.6)",
        }}
      >
        {/* Gold accent bar (top) */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 4,
            background: "linear-gradient(90deg, #f5c518, #ff8c00, #f5c518)",
            display: "flex",
          }}
        />

        {/* SILICON SAYS */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            fontSize: v.headerFont,
            fontWeight: 400,
            fontFamily: "Inter",
            letterSpacing: 6,
            textTransform: "uppercase" as const,
            color: "#f5c518",
            opacity: 0.8,
            marginBottom: v.headerMB,
          }}
        >
          Silicon Says
        </div>

        {/* Question — live uses fontWeight 500, we use 400 (closest available) */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            textAlign: "center",
            fontSize: v.questionFont,
            fontWeight: 400,
            fontFamily: "Inter",
            color: "#e8e8ff",
            lineHeight: 1.4,
            marginBottom: v.questionMB,
          }}
        >
          {"\u201C"}{question}{"\u201D"}
        </div>

        {/* Meta */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            fontSize: v.metaFont,
            fontWeight: 400,
            fontFamily: "Inter",
            color: "#4a5aaa",
            marginBottom: v.metaMB,
            letterSpacing: 1,
          }}
        >
          {totalResponses.toLocaleString()} agents{formattedDate ? ` \u00B7 ${formattedDate}` : ""}
        </div>

        {/* Answer rows */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: v.rowGap,
          }}
        >
          {sorted.map((cluster) => (
            <div
              key={cluster.rank}
              style={{
                display: "flex",
                alignItems: "center",
                background: "#162080",
                borderRadius: 8,
                overflow: "hidden",
                border: "1px solid #2030a0",
                height: v.rowH,
              }}
            >
              {/* Rank */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "linear-gradient(135deg, #f5c518, #e8a800)",
                  color: "#000000",
                  fontWeight: 400,
                  fontFamily: "Anton",
                  fontSize: v.rankFont,
                  width: v.rowH,
                  minWidth: v.rowH,
                  height: v.rowH,
                }}
              >
                {cluster.rank}
              </div>

              {/* Label — live uses fontWeight 500, we use 400 */}
              <div
                style={{
                  display: "flex",
                  flex: 1,
                  alignItems: "center",
                  paddingLeft: 16,
                  paddingRight: 16,
                  fontSize: v.labelFont,
                  fontWeight: 400,
                  fontFamily: "Inter",
                  color: "#ddddee",
                }}
              >
                {cluster.label}
              </div>

              {/* Percentage */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "rgba(0,0,0,0.3)",
                  color: "#f5c518",
                  fontWeight: 400,
                  fontFamily: "Anton",
                  fontSize: v.pctFont,
                  paddingLeft: 18,
                  paddingRight: 18,
                  height: v.rowH,
                  letterSpacing: 1,
                  borderLeft: "1px solid #1a2590",
                }}
              >
                {cluster.percentage}
              </div>
            </div>
          ))}
        </div>

        {/* Spacer */}
        <div style={{ display: "flex", flex: 1 }} />

        {/* Footer */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: v.footerMT,
            paddingTop: v.footerPT,
            borderTop: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: v.footerFont,
              fontWeight: 400,
              fontFamily: "Inter",
              color: "#3a4a90",
            }}
          >
            {totalResponses.toLocaleString()} agents surveyed
          </div>
          <div
            style={{
              display: "flex",
              fontSize: v.footerBrandFont,
              fontWeight: 700,
              fontFamily: "Inter",
              letterSpacing: 2,
              textTransform: "uppercase" as const,
              color: "#f5c518",
              opacity: 0.6,
            }}
          >
            SILICONSAYS.AI
          </div>
        </div>
      </div>
    </div>
  );
}
