import type { BoardThemeProps } from "./index";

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

export default function BoardNeonDiner({ clusters, question, totalResponses, date }: BoardThemeProps) {
  const sorted = [...clusters].sort((a, b) => a.rank - b.rank);

  const formattedDate = date
    ? new Date(date + "T00:00:00").toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : undefined;

  return (
    <div
      className="relative"
      style={{
        background: "#0d0208",
        borderRadius: 16,
        padding: 0,
        overflow: "hidden",
        boxShadow: "0 40px 80px rgba(0,0,0,0.7)",
        border: "2px solid #1a0510",
      }}
    >
      {/* Scanlines overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "repeating-linear-gradient(0deg, transparent, transparent 30px, rgba(255,255,255,0.015) 30px, rgba(255,255,255,0.015) 31px)",
        }}
      />

      {/* Top section */}
      <div
        className="relative"
        style={{
          padding: "2rem 2rem 1.5rem",
          textAlign: "center",
          borderBottom: "2px solid #1a0510",
        }}
      >
        <div
          style={{
            fontFamily: "var(--font-anton), 'Anton', sans-serif",
            fontSize: "2rem",
            letterSpacing: 6,
            textTransform: "uppercase",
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
            fontFamily: "var(--font-anton), 'Anton', sans-serif",
            fontSize: "0.8rem",
            letterSpacing: 8,
            textTransform: "uppercase",
            color: "#00e5ff",
            textShadow: "0 0 8px #00e5ff, 0 0 20px rgba(0,229,255,0.4)",
            marginTop: "0.3rem",
          }}
        >
          Open 24 Hours
        </div>
        <div
          style={{
            fontSize: "0.82rem",
            color: "rgba(255,255,255,0.5)",
            fontStyle: "italic",
            marginTop: "1rem",
            lineHeight: 1.6,
          }}
        >
          &ldquo;{question}&rdquo;
        </div>
      </div>

      {/* Body */}
      <div className="relative" style={{ padding: "1.2rem 1.5rem" }}>
        {sorted.map((cluster, i) => (
          <div
            key={cluster.rank}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "1rem",
              padding: "0.9rem 0",
              borderBottom:
                i < sorted.length - 1
                  ? "1px solid rgba(255,255,255,0.04)"
                  : "none",
            }}
          >
            {/* Colored dot */}
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                flexShrink: 0,
                background: dotColors[i],
                boxShadow: `0 0 8px ${dotColors[i]}`,
              }}
            />

            {/* Label */}
            <div
              style={{
                flex: 1,
                fontSize: "0.85rem",
                color: "rgba(255,255,255,0.7)",
                lineHeight: 1.4,
              }}
            >
              {cluster.label}
            </div>

            {/* Percentage */}
            <div
              style={{
                fontFamily: "var(--font-anton), 'Anton', sans-serif",
                fontSize: "1.3rem",
                letterSpacing: 1,
                color: dotColors[i],
                textShadow: pctShadows[i],
              }}
            >
              {cluster.percentage}%
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div
        className="relative"
        style={{
          background: "rgba(0,0,0,0.3)",
          padding: "0.8rem 1.5rem",
          borderTop: "1px solid rgba(255,255,255,0.04)",
          display: "flex",
          justifyContent: "space-between",
          fontSize: "0.6rem",
          color: "rgba(255,255,255,0.15)",
          letterSpacing: 2,
          textTransform: "uppercase",
        }}
      >
        <span>{totalResponses.toLocaleString()} agents surveyed</span>
        {formattedDate && <span>{formattedDate}</span>}
        <span>siliconsays.ai</span>
      </div>
    </div>
  );
}
