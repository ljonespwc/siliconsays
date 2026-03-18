import type { CardProps } from "./types";
import { formatDate, sortClustersByRank } from "./util";

export function BroadsheetCard({
  question,
  clusters,
  totalResponses,
  date,
  width,
  height,
}: CardProps) {
  const sorted = sortClustersByRank(clusters);
  const isLandscape = width > height;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width,
        height,
        backgroundColor: "#f5f0e8",
        padding: isLandscape ? 40 : 50,
        fontFamily: "Inter",
      }}
    >
      {/* Top rule */}
      <div
        style={{
          display: "flex",
          height: 3,
          backgroundColor: "#1a1a1a",
          width: "100%",
        }}
      />

      {/* Masthead */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          padding: "12px 0 8px",
          fontFamily: "Playfair Display",
          fontSize: isLandscape ? 36 : 42,
          fontWeight: 700,
          color: "#1a1a1a",
          letterSpacing: 2,
        }}
      >
        SILICON SAYS
      </div>

      {/* Middle rule */}
      <div
        style={{
          display: "flex",
          height: 1,
          backgroundColor: "#1a1a1a",
          opacity: 0.3,
          width: "100%",
        }}
      />

      {/* Dateline */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          padding: "8px 0",
          fontSize: 13,
          color: "#666666",
        }}
      >
        <div style={{ display: "flex" }}>{formatDate(date)}</div>
        <div style={{ display: "flex" }}>
          {totalResponses.toLocaleString()} agents surveyed
        </div>
      </div>

      {/* Bottom rule */}
      <div
        style={{
          display: "flex",
          height: 3,
          backgroundColor: "#1a1a1a",
          width: "100%",
          marginBottom: 16,
        }}
      />

      {/* Question as headline */}
      <div
        style={{
          display: "flex",
          fontFamily: "Playfair Display",
          fontSize: isLandscape ? 26 : 30,
          fontWeight: 700,
          fontStyle: "italic",
          color: "#1a1a1a",
          lineHeight: 1.3,
          marginBottom: isLandscape ? 20 : 28,
        }}
      >
        &ldquo;{question}&rdquo;
      </div>

      {/* Results as numbered list */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          gap: isLandscape ? 6 : 8,
          justifyContent: "space-around",
        }}
      >
        {sorted.map((cluster, i) => (
          <div
            key={cluster.rank}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            {/* Rank number */}
            <div
              style={{
                display: "flex",
                fontFamily: "Playfair Display",
                fontSize: 20,
                fontWeight: 700,
                color: "#1a1a1a",
                width: 24,
              }}
            >
              {cluster.rank}.
            </div>

            {/* Label + thin bar */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                gap: 4,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    fontSize: i === 0 ? 18 : 16,
                    fontWeight: 700,
                    color: "#1a1a1a",
                  }}
                >
                  {cluster.label}
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: 14,
                    color: "#666666",
                  }}
                >
                  {cluster.percentage}%
                </div>
              </div>
              {/* Thin bar */}
              <div
                style={{
                  display: "flex",
                  height: 3,
                  backgroundColor: "#e0d8cc",
                  borderRadius: 2,
                  width: "100%",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    position: "absolute",
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: `${Math.max(cluster.percentage, 3)}%`,
                    backgroundColor: "#1a1a1a",
                    opacity: Math.max(1 - i * 0.15, 0.1),
                    borderRadius: 2,
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          marginTop: 12,
          fontSize: 13,
          color: "#999999",
        }}
      >
        siliconsays.ai
      </div>
    </div>
  );
}
