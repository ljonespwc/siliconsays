import type { CardProps } from "./types";
import { formatDate, sortClustersByRank } from "./util";

export function BoardCard({
  question,
  clusters,
  totalResponses,
  date,
  width,
  height,
}: CardProps) {
  const sorted = sortClustersByRank(clusters);
  const formattedDate = formatDate(date);
  const isLandscape = width > height;

  // Scale factors based on canvas size
  const pad = isLandscape ? 40 : 50;
  const rowH = isLandscape ? 48 : 52;
  const rowGap = isLandscape ? 8 : 10;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width,
        height,
        background: "linear-gradient(160deg, #0f1a6b, #091247)",
        padding: pad,
        position: "relative",
      }}
    >
      {/* Gold accent bar (top) */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          background: "linear-gradient(90deg, #f5c518, #ff8c00, #f5c518)",
          display: "flex",
        }}
      />

      {/* SILICON SAYS header */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          fontSize: 16,
          fontWeight: 400,
          fontFamily: "Anton",
          letterSpacing: 6,
          textTransform: "uppercase" as const,
          color: "#f5c518",
          opacity: 0.8,
          marginBottom: 10,
        }}
      >
        Silicon Says
      </div>

      {/* Question in quotes */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          textAlign: "center",
          fontSize: isLandscape ? 26 : 30,
          fontWeight: 700,
          fontFamily: "Inter",
          color: "#e8e8ff",
          lineHeight: 1.5,
          marginBottom: 6,
        }}
      >
        {"\u201C"}{question}{"\u201D"}
      </div>

      {/* Meta: agent count + date */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          fontSize: 16,
          color: "#4a5aaa",
          marginBottom: isLandscape ? 24 : 32,
          letterSpacing: 1,
        }}
      >
        {totalResponses.toLocaleString()} agents{formattedDate ? ` · ${formattedDate}` : ""}
      </div>

      {/* Answer rows */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: rowGap,
        }}
      >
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
              height: rowH,
            }}
          >
            {/* Rank number (gold square) */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "linear-gradient(135deg, #f5c518, #e8a800)",
                color: "#000000",
                fontWeight: 400,
                fontFamily: "Anton",
                fontSize: isLandscape ? 22 : 24,
                width: rowH,
                minWidth: rowH,
                height: rowH,
              }}
            >
              {cluster.rank}
            </div>

            {/* Label */}
            <div
              style={{
                display: "flex",
                flex: 1,
                alignItems: "center",
                paddingLeft: 16,
                paddingRight: 16,
                fontSize: isLandscape ? 18 : 20,
                fontWeight: 700,
                fontFamily: "Inter",
                color: "#ddddee",
              }}
            >
              {cluster.label}
            </div>

            {/* Percentage (gold text on dark bg) */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(0,0,0,0.3)",
                color: "#f5c518",
                fontWeight: 400,
                fontFamily: "Anton",
                fontSize: isLandscape ? 20 : 22,
                paddingLeft: 20,
                paddingRight: 20,
                height: rowH,
                letterSpacing: 1,
                borderLeft: "1px solid #1a2590",
              }}
            >
              {cluster.percentage}%
            </div>
          </div>
        ))}
      </div>

      {/* Spacer to push footer down */}
      <div style={{ display: "flex", flex: 1 }} />

      {/* Footer */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: 24,
          paddingTop: 20,
          borderTop: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 15,
            color: "#3a4a90",
          }}
        >
          {totalResponses.toLocaleString()} agents surveyed
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 14,
            fontWeight: 700,
            fontFamily: "Inter",
            letterSpacing: 2,
            textTransform: "uppercase" as const,
            color: "#f5c518",
            opacity: 0.6,
          }}
        >
          SILICONSAYS.AI
        </div>
      </div>
    </div>
  );
}
