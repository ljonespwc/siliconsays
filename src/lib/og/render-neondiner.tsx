import type { CardProps } from "./types";
import { formatDate, sortClustersByRank } from "./util";

const neonColors = ["#ff2d78", "#ffb800", "#00e5ff", "#a855f7", "#22c55e", "#f97316", "#06b6d4", "#e879f9"];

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

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width,
        height,
        backgroundColor: "#0d0208",
        padding: isLandscape ? 40 : 50,
      }}
    >
      {/* Title */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          marginBottom: isLandscape ? 8 : 12,
        }}
      >
        <div
          style={{
            display: "flex",
            fontFamily: "Anton",
            fontSize: isLandscape ? 40 : 48,
            fontWeight: 400,
            color: "#ff2d78",
            letterSpacing: 4,
          }}
        >
          SILICON SAYS
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 14,
            fontWeight: 700,
            color: "#00e5ff",
            textTransform: "uppercase",
            letterSpacing: 6,
          }}
        >
          Survey
        </div>
      </div>

      {/* Question */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          fontSize: isLandscape ? 22 : 26,
          fontWeight: 700,
          color: "#ededed",
          lineHeight: 1.3,
          marginBottom: isLandscape ? 16 : 24,
          textAlign: "center",
        }}
      >
        &ldquo;{question}&rdquo;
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
            {/* Colored dot */}
            <div
              style={{
                display: "flex",
                width: 12,
                height: 12,
                borderRadius: 6,
                backgroundColor: neonColors[i % neonColors.length],
              }}
            />

            {/* Label */}
            <div
              style={{
                display: "flex",
                flex: 1,
                fontSize: i === 0 ? 18 : 16,
                fontWeight: 700,
                color: "#ededed",
              }}
            >
              {cluster.label}
            </div>

            {/* Percentage in matching color */}
            <div
              style={{
                display: "flex",
                fontFamily: "Anton",
                fontSize: i === 0 ? 26 : 22,
                fontWeight: 400,
                color: neonColors[i % neonColors.length],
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
          marginTop: 16,
          fontSize: 13,
        }}
      >
        <div style={{ display: "flex", color: "#ededed", opacity: 0.3 }}>
          {totalResponses.toLocaleString()} agents surveyed
        </div>
        <div style={{ display: "flex", color: "#ff2d78", opacity: 0.5 }}>
          {formatDate(date)}
        </div>
      </div>
    </div>
  );
}
