import type { BoardThemeProps } from "./index";

export default function BoardBoard({ clusters, question, totalResponses, date }: BoardThemeProps) {
  const sorted = [...clusters].sort((a, b) => a.rank - b.rank).slice(0, 5);

  const formattedDate = date
    ? new Date(date + "T00:00:00").toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : undefined;

  return (
    <div
      className="relative overflow-hidden"
      style={{
        background: "linear-gradient(160deg, #0f1a6b 0%, #091247 100%)",
        borderRadius: 20,
        padding: "2.5rem 2rem 2rem",
        boxShadow:
          "0 40px 80px rgba(0,0,50,0.6), inset 0 1px 0 rgba(255,255,255,0.07)",
      }}
    >
      {/* Gold accent bar (top) */}
      <div
        className="absolute top-0 left-0 right-0"
        style={{
          height: 4,
          background: "linear-gradient(90deg, #f5c518, #ff8c00, #f5c518)",
        }}
      />

      {/* Logo */}
      <div
        style={{
          textAlign: "center",
          fontSize: "0.65rem",
          fontWeight: 700,
          letterSpacing: 6,
          textTransform: "uppercase",
          color: "#f5c518",
          opacity: 0.8,
          marginBottom: "0.5rem",
        }}
      >
        Silicon Says
      </div>

      {/* Question */}
      <div
        style={{
          textAlign: "center",
          fontSize: "1.05rem",
          color: "#e8e8ff",
          lineHeight: 1.5,
          marginBottom: "0.4rem",
          fontWeight: 500,
        }}
      >
        &ldquo;{question}&rdquo;
      </div>

      {/* Meta */}
      <div
        style={{
          textAlign: "center",
          fontSize: "0.7rem",
          color: "#4a5aaa",
          marginBottom: "2rem",
          letterSpacing: 1,
        }}
      >
        {totalResponses.toLocaleString()} agents{formattedDate ? ` · ${formattedDate}` : ""}
      </div>

      {/* Answer rows */}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        {sorted.map((cluster) => (
          <div
            key={cluster.rank}
            style={{
              display: "flex",
              alignItems: "center",
              background: "#162080",
              borderRadius: 8,
              overflow: "hidden",
              border: "1px solid #2030a0",
            }}
          >
            {/* Rank number */}
            <div
              style={{
                background: "linear-gradient(135deg, #f5c518, #e8a800)",
                color: "#000",
                fontWeight: 900,
                fontSize: "1.1rem",
                width: 52,
                minWidth: 52,
                height: 52,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "var(--font-anton), 'Anton', sans-serif",
              }}
            >
              {cluster.rank}
            </div>

            {/* Label */}
            <div
              style={{
                flex: 1,
                padding: "0 1rem",
                fontSize: "0.9rem",
                color: "#dde",
                fontWeight: 500,
              }}
            >
              {cluster.label}
            </div>

            {/* Percentage */}
            <div
              style={{
                background: "rgba(0,0,0,0.3)",
                color: "#f5c518",
                fontWeight: 700,
                fontSize: "1rem",
                padding: "0 1.2rem",
                height: 52,
                display: "flex",
                alignItems: "center",
                fontFamily: "var(--font-anton), 'Anton', sans-serif",
                letterSpacing: 1,
                borderLeft: "1px solid #1a2590",
              }}
            >
              {cluster.percentage}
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
          marginTop: "1.5rem",
          paddingTop: "1.2rem",
          borderTop: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <div style={{ fontSize: "0.7rem", color: "#3a4a90" }}>
          {totalResponses.toLocaleString()} agents surveyed
        </div>
        <div
          style={{
            fontSize: "0.65rem",
            fontWeight: 700,
            letterSpacing: 2,
            textTransform: "uppercase",
            color: "#f5c518",
            opacity: 0.6,
          }}
        >
          siliconsays.ai
        </div>
      </div>
    </div>
  );
}
