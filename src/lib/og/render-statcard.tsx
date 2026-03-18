import type { CardProps } from "./types";
import { formatDate, sortClustersByRank } from "./util";

const barColors = ["#818cf8", "#6366f1", "#4f46e5", "#4338ca", "#3730a3", "#312e81", "#2e1065", "#1e1b4b"];

export function StatCard({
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
        backgroundColor: "#0a0a0f",
        padding: isLandscape ? 40 : 50,
        fontFamily: "Inter",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginBottom: 12,
        }}
      >
        <div
          style={{
            display: "flex",
            backgroundColor: "#818cf8",
            borderRadius: 6,
            padding: "4px 10px",
            fontSize: 12,
            fontWeight: 700,
            color: "#0a0a0f",
            textTransform: "uppercase",
            letterSpacing: 1,
          }}
        >
          Survey
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 13,
            color: "#818cf8",
            opacity: 0.6,
          }}
        >
          {formatDate(date)}
        </div>
      </div>

      {/* Question */}
      <div
        style={{
          display: "flex",
          fontFamily: "Oswald",
          fontSize: isLandscape ? 28 : 32,
          fontWeight: 700,
          color: "#ededed",
          lineHeight: 1.2,
          marginBottom: isLandscape ? 20 : 28,
        }}
      >
        {question}
      </div>

      {/* Results */}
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
              flex: 1,
            }}
          >
            {/* Rank */}
            <div
              style={{
                display: "flex",
                fontFamily: "JetBrains Mono",
                fontSize: 14,
                fontWeight: 700,
                color: "#818cf8",
                opacity: 0.5,
                width: 24,
                justifyContent: "flex-end",
              }}
            >
              {String(cluster.rank).padStart(2, "0")}
            </div>

            {/* Bar + label */}
            <div
              style={{
                display: "flex",
                flex: 1,
                alignItems: "center",
                position: "relative",
                height: "100%",
                backgroundColor: "#141420",
                borderRadius: 6,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${Math.max(cluster.percentage, 3)}%`,
                  backgroundColor: barColors[i % barColors.length],
                  opacity: 0.3,
                  borderRadius: 6,
                  display: "flex",
                }}
              />
              <div
                style={{
                  position: "relative",
                  paddingLeft: 12,
                  fontSize: i === 0 ? 16 : 14,
                  fontWeight: 700,
                  color: "#ededed",
                  display: "flex",
                }}
              >
                {cluster.label}
              </div>
            </div>

            {/* Percentage */}
            <div
              style={{
                display: "flex",
                fontFamily: "Oswald",
                fontSize: i === 0 ? 24 : 20,
                fontWeight: 700,
                color: barColors[i % barColors.length],
                width: 60,
                justifyContent: "flex-end",
              }}
            >
              {cluster.percentage}%
            </div>
          </div>
        ))}
      </div>

      {/* Footer stats */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: 16,
          paddingTop: 12,
          borderTop: "1px solid #1e1b4b",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 20,
            fontSize: 12,
            color: "#818cf8",
            opacity: 0.5,
          }}
        >
          <div style={{ display: "flex" }}>
            {totalResponses.toLocaleString()} responses
          </div>
          <div style={{ display: "flex" }}>
            {sorted.length} clusters
          </div>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 12,
            color: "#818cf8",
            opacity: 0.4,
          }}
        >
          siliconsays.ai
        </div>
      </div>
    </div>
  );
}
