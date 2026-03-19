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

  // Card is inset from the image edges — generous outer padding
  const outerPadX = isLandscape ? 80 : 50;
  const outerPadY = isLandscape ? 40 : 50;
  const innerPad = isLandscape ? 32 : 40;
  const rowH = isLandscape ? 42 : 52;
  const rowGap = isLandscape ? 5 : 8;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width,
        height,
        background: "#050a24",
        paddingLeft: outerPadX,
        paddingRight: outerPadX,
        paddingTop: outerPadY,
        paddingBottom: outerPadY,
      }}
    >
      {/* Card container */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          background: "linear-gradient(160deg, #0f1a6b, #091247)",
          borderRadius: 20,
          padding: innerPad,
          position: "relative",
          overflow: "hidden",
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
            fontSize: isLandscape ? 13 : 16,
            fontWeight: 400,
            fontFamily: "Anton",
            letterSpacing: 6,
            textTransform: "uppercase" as const,
            color: "#f5c518",
            opacity: 0.8,
            marginBottom: isLandscape ? 8 : 12,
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
            fontSize: isLandscape ? 22 : 26,
            fontWeight: 700,
            fontFamily: "Inter",
            color: "#e8e8ff",
            lineHeight: 1.3,
            marginBottom: isLandscape ? 12 : 16,
          }}
        >
          {"\u201C"}{question}{"\u201D"}
        </div>

        {/* Meta: agent count + date */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            fontSize: isLandscape ? 13 : 16,
            color: "#4a5aaa",
            marginBottom: isLandscape ? 16 : 24,
            letterSpacing: 1,
          }}
        >
          {totalResponses.toLocaleString()} agents{formattedDate ? ` \u00B7 ${formattedDate}` : ""}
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
                  fontSize: isLandscape ? 18 : 22,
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
                  fontSize: isLandscape ? 16 : 18,
                  fontWeight: 700,
                  fontFamily: "Inter",
                  color: "#ddddee",
                }}
              >
                {cluster.label}
              </div>

              {/* Percentage (just the number, no % sign — matches live) */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "rgba(0,0,0,0.3)",
                  color: "#f5c518",
                  fontWeight: 400,
                  fontFamily: "Anton",
                  fontSize: isLandscape ? 18 : 20,
                  paddingLeft: 20,
                  paddingRight: 20,
                  height: rowH,
                  letterSpacing: 1,
                  borderLeft: "1px solid #1a2590",
                }}
              >
                {cluster.percentage}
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
            marginTop: 16,
            paddingTop: 16,
            borderTop: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: isLandscape ? 13 : 15,
              color: "#3a4a90",
            }}
          >
            {totalResponses.toLocaleString()} agents surveyed
          </div>
          <div
            style={{
              display: "flex",
              fontSize: isLandscape ? 12 : 14,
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
    </div>
  );
}
