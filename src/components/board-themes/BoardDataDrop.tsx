import type { BoardThemeProps } from "./index";

const barColors = ["#0a0a0a", "#333", "#555", "#777", "#999", "#aaa", "#bbb", "#ccc"];

export default function BoardDataDrop({ clusters, question, totalResponses, date }: BoardThemeProps) {
  const sorted = [...clusters].sort((a, b) => a.rank - b.rank);
  const maxPct = sorted[0]?.percentage ?? 1;

  const shortDate = date
    ? new Date(date + "T00:00:00").toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
      })
    : undefined;

  return (
    <div
      style={{
        background: "#ffffff",
        borderRadius: 20,
        padding: "2.5rem",
        color: "#0a0a0a",
        boxShadow: "0 30px 80px rgba(0,0,0,0.3)",
      }}
    >
      {/* Eyebrow */}
      <div
        style={{
          fontSize: "0.6rem",
          fontWeight: 700,
          letterSpacing: 4,
          textTransform: "uppercase",
          color: "#aaa",
          marginBottom: "0.6rem",
          display: "flex",
          alignItems: "center",
          gap: "0.6rem",
        }}
      >
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: "#0a0a0a",
            display: "inline-block",
          }}
        />
        Silicon Says{shortDate ? ` · ${shortDate}` : ""}
      </div>

      {/* Question */}
      <div
        style={{
          fontSize: "1.15rem",
          fontWeight: 600,
          color: "#0a0a0a",
          lineHeight: 1.45,
          marginBottom: "0.5rem",
        }}
      >
        &ldquo;{question}&rdquo;
      </div>

      {/* Meta */}
      <div
        style={{
          fontSize: "0.72rem",
          color: "#bbb",
          marginBottom: "2rem",
        }}
      >
        {totalResponses.toLocaleString()} agents surveyed
      </div>

      {/* Results */}
      <div style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
        {sorted.map((cluster, i) => {
          const barWidth = Math.round((cluster.percentage / maxPct) * 100);
          return (
            <div key={cluster.rank}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  marginBottom: "0.35rem",
                }}
              >
                <div
                  style={{
                    fontSize: "0.88rem",
                    color: "#222",
                    fontWeight: 500,
                    lineHeight: 1.4,
                    flex: 1,
                    marginRight: "1rem",
                  }}
                >
                  {cluster.label}
                </div>
                <div
                  style={{
                    fontSize: "1.8rem",
                    fontWeight: 700,
                    color: "#0a0a0a",
                    letterSpacing: -1,
                  }}
                >
                  {cluster.percentage}%
                </div>
              </div>
              <div
                style={{
                  height: 4,
                  background: "#f0f0f0",
                  borderRadius: 2,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    borderRadius: 2,
                    width: `${barWidth}%`,
                    background: barColors[i],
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
          marginTop: "2rem",
          paddingTop: "1.2rem",
          borderTop: "1px solid #eee",
        }}
      >
        <div
          style={{
            fontSize: "0.7rem",
            fontWeight: 700,
            letterSpacing: 2,
            textTransform: "uppercase",
            color: "#ccc",
          }}
        >
          Silicon Says
        </div>
        <div
          style={{
            fontSize: "0.72rem",
            fontWeight: 600,
            color: "#0a0a0a",
            border: "1.5px solid #0a0a0a",
            borderRadius: 100,
            padding: "5px 14px",
          }}
        >
          ↗ Share
        </div>
      </div>
    </div>
  );
}
