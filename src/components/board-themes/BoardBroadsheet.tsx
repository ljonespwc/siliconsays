import type { BoardThemeProps } from "./index";

const toRoman = (n: number) =>
  ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"][n - 1] ?? String(n);

export default function BoardBroadsheet({ clusters, question, totalResponses, date }: BoardThemeProps) {
  const sorted = [...clusters].sort((a, b) => a.rank - b.rank);

  const formattedDate = date
    ? new Date(date + "T00:00:00").toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : undefined;

  return (
    <div
      className="relative"
      style={{
        background: "#f5f0e8",
        borderRadius: 12,
        padding: "2.5rem 2.5rem 2rem",
        color: "#1a1a1a",
        boxShadow: "0 30px 60px rgba(0,0,0,0.4)",
      }}
    >
      {/* Inner border */}
      <div
        className="absolute pointer-events-none"
        style={{
          inset: 8,
          border: "1px solid rgba(0,0,0,0.1)",
          borderRadius: 8,
        }}
      />

      {/* Flag / Masthead */}
      <div
        style={{
          textAlign: "center",
          paddingBottom: "0.8rem",
          marginBottom: "0.8rem",
          borderBottom: "3px solid #1a1a1a",
        }}
      >
        <div
          style={{
            fontFamily: "var(--font-playfair), 'Playfair Display', serif",
            fontSize: "2.2rem",
            fontWeight: 900,
            letterSpacing: -1,
            color: "#1a1a1a",
            lineHeight: 1,
          }}
        >
          The Silicon Herald
        </div>
        <div
          style={{
            fontSize: "0.6rem",
            letterSpacing: 4,
            textTransform: "uppercase",
            color: "#666",
            marginTop: "0.3rem",
          }}
        >
          Dispatches from the Machine
        </div>
      </div>

      {/* Dateline */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: "0.65rem",
          color: "#888",
          padding: "0.5rem 0",
          borderBottom: "1px solid #ccc",
        }}
      >
        {formattedDate && <span>{formattedDate}</span>}
        <span>{totalResponses.toLocaleString()} Agents Surveyed</span>
        <span>siliconsays.ai</span>
      </div>

      {/* Headline */}
      <div
        style={{
          fontFamily: "var(--font-playfair), 'Playfair Display', serif",
          fontSize: "1.6rem",
          fontWeight: 900,
          lineHeight: 1.2,
          color: "#1a1a1a",
          margin: "1.2rem 0 0.6rem",
          fontStyle: "italic",
        }}
      >
        &ldquo;{question}&rdquo;
      </div>

      {/* Deck */}
      <div
        style={{
          fontSize: "0.85rem",
          color: "#444",
          lineHeight: 1.5,
          marginBottom: "1.2rem",
          fontStyle: "italic",
          borderBottom: "1px solid #ccc",
          paddingBottom: "1rem",
        }}
      >
        {totalResponses.toLocaleString()} agents were surveyed. Here are the top answers.
      </div>

      {/* Results */}
      {sorted.map((cluster, i) => (
        <div
          key={cluster.rank}
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: "0.75rem",
            padding: "0.7rem 0",
            borderBottom: i < sorted.length - 1 ? "1px solid #ddd" : "none",
          }}
        >
          <div
            style={{
              fontFamily: "var(--font-playfair), 'Playfair Display', serif",
              fontSize: "1.4rem",
              fontWeight: 900,
              color: "#ccc",
              minWidth: 20,
            }}
          >
            {toRoman(cluster.rank)}
          </div>
          <div style={{ flex: 1, fontSize: "0.88rem", color: "#1a1a1a", lineHeight: 1.4 }}>
            {cluster.label}
            <div
              style={{
                height: 3,
                background: "#1a1a1a",
                marginTop: 4,
                width: `${cluster.percentage}%`,
              }}
            />
          </div>
          <div
            style={{
              fontFamily: "var(--font-playfair), 'Playfair Display', serif",
              fontSize: "1.1rem",
              fontWeight: 700,
            }}
          >
            {cluster.percentage}%
          </div>
        </div>
      ))}

      {/* Footer */}
      <div
        style={{
          marginTop: "1.2rem",
          paddingTop: "0.8rem",
          borderTop: "2px solid #1a1a1a",
          fontSize: "0.6rem",
          color: "#888",
          textAlign: "center",
          letterSpacing: 2,
          textTransform: "uppercase",
        }}
      >
        The Silicon Herald · A daily dispatch from the collective AI mind · siliconsays.ai
      </div>
    </div>
  );
}
