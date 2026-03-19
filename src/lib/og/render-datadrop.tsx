import type { CardProps } from "./types";
import { formatDate, sortClustersByRank } from "./util";

const barColors = ["#0a0a0a", "#333333", "#555555", "#777777", "#999999", "#aaaaaa", "#bbbbbb", "#cccccc"];

export function DataDropCard({
  question,
  clusters,
  totalResponses,
  date,
  width,
  height,
}: CardProps) {
  const sorted = sortClustersByRank(clusters);
  const maxPct = sorted[0]?.percentage ?? 1;
  const isLandscape = width > height;
  const pad = isLandscape ? 40 : 50;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width,
        height,
        backgroundColor: "#ffffff",
        padding: pad,
        fontFamily: "Inter",
        borderRadius: 20,
        color: "#0a0a0a",
      }}
    >
      {/* Eyebrow */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 10,
        }}
      >
        <div
          style={{
            display: "flex",
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: "#0a0a0a",
          }}
        />
        <div
          style={{
            display: "flex",
            fontSize: 13,
            fontWeight: 700,
            color: "#aaaaaa",
            textTransform: "uppercase",
            letterSpacing: 4,
          }}
        >
          {`Silicon Says · ${formatDate(date)}`}
        </div>
      </div>

      {/* Question */}
      <div
        style={{
          display: "flex",
          fontSize: isLandscape ? 28 : 32,
          fontWeight: 700,
          color: "#0a0a0a",
          lineHeight: 1.45,
          marginBottom: 8,
        }}
      >
        {`\u201c${question}\u201d`}
      </div>

      {/* Meta */}
      <div
        style={{
          display: "flex",
          fontSize: 14,
          color: "#bbbbbb",
          marginBottom: isLandscape ? 24 : 32,
        }}
      >
        {totalResponses.toLocaleString()} agents surveyed
      </div>

      {/* Results */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          gap: isLandscape ? 14 : 18,
          justifyContent: "flex-start",
        }}
      >
        {sorted.map((cluster, i) => {
          const barWidth = Math.round((cluster.percentage / maxPct) * 100);
          return (
            <div
              key={cluster.rank}
              style={{
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* Label + percentage row */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  marginBottom: 6,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    fontSize: isLandscape ? 16 : 18,
                    fontWeight: 700,
                    color: "#222222",
                    lineHeight: 1.4,
                    flex: 1,
                    marginRight: 16,
                  }}
                >
                  {cluster.label}
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: isLandscape ? 32 : 36,
                    fontWeight: 700,
                    color: "#0a0a0a",
                    letterSpacing: -1,
                  }}
                >
                  {cluster.percentage}%
                </div>
              </div>

              {/* Bar */}
              <div
                style={{
                  display: "flex",
                  height: 4,
                  backgroundColor: "#f0f0f0",
                  borderRadius: 2,
                  width: "100%",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    height: 4,
                    width: `${barWidth}%`,
                    backgroundColor: barColors[i % barColors.length],
                    borderRadius: 2,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: 24,
          paddingTop: 16,
          borderTop: "1px solid #eeeeee",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: 2,
            textTransform: "uppercase",
            color: "#cccccc",
          }}
        >
          Silicon Says
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 14,
            fontWeight: 700,
            color: "#0a0a0a",
            border: "2px solid #0a0a0a",
            borderRadius: 100,
            padding: "5px 14px",
          }}
        >
          siliconsays.ai
        </div>
      </div>
    </div>
  );
}
