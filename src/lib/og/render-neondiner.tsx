import type { CardProps } from "./types";
import { formatDate, sortClustersByRank } from "./util";

const dotColors = ["#ff2d78", "#ffb800", "#00e5ff", "#a855f7", "#22c55e", "#f97316", "#06b6d4", "#e879f9"];

const pctShadows = [
  "0 0 10px rgba(255,45,120,0.6)",
  "0 0 10px rgba(255,184,0,0.5)",
  "0 0 10px rgba(0,229,255,0.5)",
  "0 0 10px rgba(168,85,247,0.5)",
  "0 0 10px rgba(34,197,94,0.4)",
  "0 0 10px rgba(249,115,22,0.5)",
  "0 0 10px rgba(6,182,212,0.5)",
  "0 0 10px rgba(232,121,249,0.5)",
];

export function NeonDinerCard({
  question,
  clusters,
  totalResponses,
  date,
  width,
  height,
}: CardProps) {
  const sorted = sortClustersByRank(clusters);
  const isLandscape = width > height;
  const formattedDate = formatDate(date);

  return (
    // Outer wrapper — very dark background with padding
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width,
        height,
        background: "#020002",
        paddingLeft: isLandscape ? 80 : 50,
        paddingRight: isLandscape ? 80 : 50,
        paddingTop: isLandscape ? 36 : 50,
        paddingBottom: isLandscape ? 36 : 50,
      }}
    >
      {/* Inner card — theme background with border */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          background: "#0d0208",
          borderRadius: 16,
          overflow: "hidden",
          boxShadow: "0 40px 80px rgba(0,0,0,0.7)",
          border: "2px solid #1a0510",
        }}
      >
        {/* Top section */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            padding: isLandscape ? "20px 32px 14px" : "32px 32px 24px",
            borderBottom: "2px solid #1a0510",
          }}
        >
          <div
            style={{
              display: "flex",
              fontFamily: "Anton",
              fontSize: isLandscape ? 36 : 48,
              fontWeight: 400,
              letterSpacing: 6,
              textTransform: "uppercase" as const,
              color: "#ff2d78",
              textShadow:
                "0 0 10px #ff2d78, 0 0 20px #ff2d78, 0 0 40px rgba(255,45,120,0.5)",
              lineHeight: 1,
            }}
          >
            Silicon Says
          </div>
          <div
            style={{
              display: "flex",
              fontFamily: "Anton",
              fontSize: isLandscape ? 11 : 14,
              fontWeight: 400,
              letterSpacing: 8,
              textTransform: "uppercase" as const,
              color: "#00e5ff",
              textShadow: "0 0 8px #00e5ff, 0 0 20px rgba(0,229,255,0.4)",
              marginTop: 4,
            }}
          >
            Open 24 Hours
          </div>
          <div
            style={{
              display: "flex",
              fontSize: isLandscape ? 14 : 18,
              fontWeight: 700,
              fontFamily: "Inter",
              color: "rgba(255,255,255,0.5)",
              fontStyle: "italic",
              marginTop: 14,
              lineHeight: 1.6,
              textAlign: "center" as const,
            }}
          >
            &ldquo;{question}&rdquo;
          </div>
        </div>

        {/* Body — cluster rows */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            padding: isLandscape ? "10px 24px" : "16px 24px",
            justifyContent: "center",
          }}
        >
          {sorted.map((cluster, i) => (
            <div
              key={cluster.rank}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                padding: isLandscape ? "8px 0" : "12px 0",
                borderBottom:
                  i < sorted.length - 1
                    ? "1px solid rgba(255,255,255,0.04)"
                    : "none",
              }}
            >
              {/* Colored dot */}
              <div
                style={{
                  display: "flex",
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  flexShrink: 0,
                  background: dotColors[i % dotColors.length],
                  boxShadow: `0 0 8px ${dotColors[i % dotColors.length]}`,
                }}
              />

              {/* Label */}
              <div
                style={{
                  display: "flex",
                  flex: 1,
                  fontSize: isLandscape ? 14 : 17,
                  fontWeight: 700,
                  fontFamily: "Inter",
                  color: "rgba(255,255,255,0.7)",
                  lineHeight: 1.4,
                }}
              >
                {cluster.label}
              </div>

              {/* Percentage */}
              <div
                style={{
                  display: "flex",
                  fontFamily: "Anton",
                  fontSize: isLandscape ? 20 : 26,
                  fontWeight: 400,
                  letterSpacing: 1,
                  color: dotColors[i % dotColors.length],
                  textShadow: pctShadows[i % pctShadows.length],
                }}
              >
                {cluster.percentage}%
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            background: "rgba(0,0,0,0.3)",
            padding: isLandscape ? "8px 24px" : "12px 24px",
            borderTop: "1px solid rgba(255,255,255,0.04)",
            fontSize: isLandscape ? 11 : 12,
            fontFamily: "Inter",
            fontWeight: 700,
            color: "rgba(255,255,255,0.15)",
            letterSpacing: 2,
            textTransform: "uppercase" as const,
          }}
        >
          <div style={{ display: "flex" }}>
            {totalResponses.toLocaleString()} agents surveyed
          </div>
          <div style={{ display: "flex" }}>{formattedDate}</div>
          <div style={{ display: "flex" }}>siliconsays.ai</div>
        </div>
      </div>
    </div>
  );
}
