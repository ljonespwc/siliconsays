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
  const maxPct = sorted[0]?.percentage ?? 1;
  const formattedDate = formatDate(date);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width,
        height,
        backgroundColor: "#0a0a0f",
        fontFamily: "Inter",
        borderRadius: 20,
        overflow: "hidden",
        border: "1px solid #1a1a2a",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 16,
          background: "linear-gradient(90deg, #111111 0%, #1a1a2a 100%)",
          padding: "22px 29px",
          borderBottom: "1px solid #1a1a2a",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: "#4a4a6a",
              marginBottom: 6,
            }}
          >
            {`Silicon Says · ${formattedDate}`}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 15,
              color: "#e0e0f0",
              fontWeight: 700,
              lineHeight: 1.45,
              maxWidth: 400,
            }}
          >
            {`\u201c${question}\u201d`}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            background: "linear-gradient(135deg, #4f46e5, #7c3aed)",
            borderRadius: 8,
            padding: "6px 13px",
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: 1,
            textTransform: "uppercase",
            color: "#ffffff",
            flexShrink: 0,
          }}
        >
          {totalResponses.toLocaleString()} agents
        </div>
      </div>

      {/* Body */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          padding: "19px 29px",
        }}
      >
        {sorted.map((cluster, i) => {
          const barWidth = Math.round((cluster.percentage / maxPct) * 100);
          const isFirst = i === 0;
          const isLast = i === sorted.length - 1;
          return (
            <div
              key={cluster.rank}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                padding: "14px 0",
                borderBottom: isLast ? "none" : "1px solid rgba(255,255,255,0.04)",
              }}
            >
              {/* Rank */}
              <div
                style={{
                  display: "flex",
                  fontFamily: "JetBrains Mono",
                  fontSize: 10,
                  fontWeight: 700,
                  color: "#2a2a4a",
                  width: 28,
                  justifyContent: "flex-end",
                }}
              >
                {String(cluster.rank).padStart(2, "0")}
              </div>

              {/* Label + bar */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  flex: 1,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    fontSize: 14,
                    color: isFirst ? "#c8c8e8" : "#9090b0",
                    lineHeight: 1.4,
                    marginBottom: 6,
                  }}
                >
                  {cluster.label}
                </div>
                <div
                  style={{
                    display: "flex",
                    height: 3,
                    background: "#1a1a2a",
                    borderRadius: 2,
                    overflow: "hidden",
                    width: "100%",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      height: 3,
                      borderRadius: 2,
                      width: `${barWidth}%`,
                      background: barColors[i % barColors.length],
                    }}
                  />
                </div>
              </div>

              {/* Percentage */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    fontFamily: "Oswald",
                    fontSize: 24,
                    fontWeight: 700,
                    color: isFirst ? "#818cf8" : "#e0e0ff",
                    letterSpacing: -0.5,
                    lineHeight: 1,
                  }}
                >
                  {cluster.percentage}%
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: 9,
                    color: "#3a3a5a",
                    letterSpacing: 2,
                    textTransform: "uppercase",
                    marginTop: 2,
                  }}
                >
                  responses
                </div>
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
          background: "#07070c",
          padding: "14px 29px",
          borderTop: "1px solid #0f0f1a",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              fontFamily: "Oswald",
              fontSize: 16,
              fontWeight: 700,
              color: "#4a4a6a",
            }}
          >
            {totalResponses}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 8,
              letterSpacing: 2,
              textTransform: "uppercase",
              color: "#2a2a4a",
              marginTop: 1,
            }}
          >
            Agents
          </div>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              fontFamily: "Oswald",
              fontSize: 16,
              fontWeight: 700,
              color: "#4a4a6a",
            }}
          >
            {sorted.length}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 8,
              letterSpacing: 2,
              textTransform: "uppercase",
              color: "#2a2a4a",
              marginTop: 1,
            }}
          >
            Clusters
          </div>
        </div>
      </div>
    </div>
  );
}
