import type { BoardThemeProps } from "./index";

const barColors = ["#818cf8", "#6366f1", "#4f46e5", "#4338ca", "#3730a3", "#312e81", "#2e1065", "#1e1b4b"];

export default function BoardStatCard({ clusters, question, totalResponses, date }: BoardThemeProps) {
  const sorted = [...clusters].sort((a, b) => a.rank - b.rank);
  const maxPct = sorted[0]?.percentage ?? 1;

  const formattedDate = date
    ? new Date(date + "T00:00:00").toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : undefined;

  return (
    <div
      style={{
        background: "#0a0a0f",
        borderRadius: 20,
        overflow: "hidden",
        boxShadow: "0 40px 80px rgba(0,0,0,0.6)",
        border: "1px solid #1a1a2a",
      }}
    >
      {/* Header */}
      <div
        style={{
          background: "linear-gradient(90deg, #111 0%, #1a1a2a 100%)",
          padding: "1.4rem 1.8rem",
          borderBottom: "1px solid #1a1a2a",
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: "1rem",
        }}
      >
        <div>
          <div
            style={{
              fontSize: "0.58rem",
              fontWeight: 700,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: "#4a4a6a",
              marginBottom: "0.4rem",
            }}
          >
            Silicon Says{formattedDate ? ` · ${formattedDate}` : ""}
          </div>
          <div
            style={{
              fontSize: "0.95rem",
              color: "#e0e0f0",
              fontWeight: 600,
              lineHeight: 1.45,
              maxWidth: 400,
            }}
          >
            &ldquo;{question}&rdquo;
          </div>
        </div>
        <div
          style={{
            background: "linear-gradient(135deg, #4f46e5, #7c3aed)",
            borderRadius: 8,
            padding: "0.4rem 0.8rem",
            whiteSpace: "nowrap",
            flexShrink: 0,
            fontSize: "0.65rem",
            fontWeight: 700,
            letterSpacing: 1,
            textTransform: "uppercase",
            color: "#fff",
          }}
        >
          {totalResponses.toLocaleString()} agents
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: "1.2rem 1.8rem" }}>
        {sorted.map((cluster, i) => {
          const barWidth = Math.round((cluster.percentage / maxPct) * 100);
          const isFirst = i === 0;
          return (
            <div
              key={cluster.rank}
              style={{
                display: "grid",
                gridTemplateColumns: "28px 1fr auto",
                alignItems: "center",
                gap: "1rem",
                padding: "0.85rem 0",
                borderBottom:
                  i < sorted.length - 1
                    ? "1px solid rgba(255,255,255,0.04)"
                    : "none",
              }}
            >
              {/* Rank */}
              <div
                style={{
                  fontFamily: "var(--font-jetbrains), 'JetBrains Mono', monospace",
                  fontSize: "0.65rem",
                  fontWeight: 700,
                  color: "#2a2a4a",
                  textAlign: "right",
                }}
              >
                {String(cluster.rank).padStart(2, "0")}
              </div>

              {/* Text + bar */}
              <div>
                <div
                  style={{
                    fontSize: "0.85rem",
                    color: isFirst ? "#c8c8e8" : "#9090b0",
                    lineHeight: 1.4,
                    marginBottom: "0.4rem",
                  }}
                >
                  {cluster.label}
                </div>
                <div
                  style={{
                    height: 3,
                    background: "#1a1a2a",
                    borderRadius: 2,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: 3,
                      borderRadius: 2,
                      width: `${barWidth}%`,
                      background: barColors[i],
                    }}
                  />
                </div>
              </div>

              {/* Percentage */}
              <div style={{ textAlign: "right" }}>
                <div
                  style={{
                    fontFamily: "var(--font-oswald), 'Oswald', sans-serif",
                    fontSize: "1.5rem",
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
                    fontSize: "0.55rem",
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
          background: "#07070c",
          padding: "0.9rem 1.8rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: "1px solid #0f0f1a",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              fontFamily: "var(--font-oswald), 'Oswald', sans-serif",
              fontSize: "1rem",
              fontWeight: 600,
              color: "#4a4a6a",
            }}
          >
            {totalResponses}
          </div>
          <div
            style={{
              fontSize: "0.5rem",
              letterSpacing: 2,
              textTransform: "uppercase",
              color: "#2a2a4a",
              marginTop: 1,
            }}
          >
            Agents
          </div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              fontFamily: "var(--font-oswald), 'Oswald', sans-serif",
              fontSize: "1rem",
              fontWeight: 600,
              color: "#4a4a6a",
            }}
          >
            {sorted.length}
          </div>
          <div
            style={{
              fontSize: "0.5rem",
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
