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
  const isLandscape = width > height;
  const scale = isLandscape ? 0.85 : 1;

  return (
    /* Outer inset wrapper */
    <div
      style={{
        display: "flex",
        width,
        height,
        backgroundColor: "#050510",
        paddingLeft: isLandscape ? 80 : 50,
        paddingRight: isLandscape ? 80 : 50,
        paddingTop: isLandscape ? 36 : 50,
        paddingBottom: isLandscape ? 36 : 50,
        fontFamily: "Inter",
      }}
    >
      {/* Inner card */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          backgroundColor: "#0a0a0f",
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
            padding: `${Math.round(22 * scale)}px ${Math.round(29 * scale)}px`,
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
                fontSize: Math.round(10 * scale),
                fontWeight: 700,
                letterSpacing: 4,
                textTransform: "uppercase",
                color: "#4a4a6a",
                marginBottom: Math.round(6 * scale),
              }}
            >
              {`Silicon Says · ${formattedDate}`}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: Math.round(15 * scale),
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
              padding: `${Math.round(6 * scale)}px ${Math.round(13 * scale)}px`,
              fontSize: Math.round(10 * scale),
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
            padding: `${Math.round(19 * scale)}px ${Math.round(29 * scale)}px`,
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
                  gap: Math.round(16 * scale),
                  padding: `${Math.round(14 * scale)}px 0`,
                  borderBottom: isLast ? "none" : "1px solid rgba(255,255,255,0.04)",
                }}
              >
                {/* Rank */}
                <div
                  style={{
                    display: "flex",
                    fontFamily: "JetBrains Mono",
                    fontSize: Math.round(10 * scale),
                    fontWeight: 700,
                    color: "#2a2a4a",
                    width: Math.round(28 * scale),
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
                      fontSize: Math.round(14 * scale),
                      color: isFirst ? "#c8c8e8" : "#9090b0",
                      lineHeight: 1.4,
                      marginBottom: Math.round(6 * scale),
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
                      fontSize: Math.round(24 * scale),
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
                      fontSize: Math.round(9 * scale),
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
            padding: `${Math.round(14 * scale)}px ${Math.round(29 * scale)}px`,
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
                fontSize: Math.round(16 * scale),
                fontWeight: 700,
                color: "#4a4a6a",
              }}
            >
              {totalResponses}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: Math.round(8 * scale),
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
                fontSize: Math.round(16 * scale),
                fontWeight: 700,
                color: "#4a4a6a",
              }}
            >
              {sorted.length}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: Math.round(8 * scale),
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
    </div>
  );
}
