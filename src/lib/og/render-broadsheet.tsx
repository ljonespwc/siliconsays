import type { CardProps } from "./types";
import { formatDate, sortClustersByRank } from "./util";

const toRoman = (n: number) =>
  ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"][n - 1] ?? String(n);

export function BroadsheetCard({
  question,
  clusters,
  totalResponses,
  date,
  width,
  height,
}: CardProps) {
  const sorted = sortClustersByRank(clusters);
  const isLandscape = width > height;
  return (
    // Outer wrapper — dark page background with padding
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width,
        height,
        backgroundColor: "#2a2520",
        paddingLeft: isLandscape ? 80 : 50,
        paddingRight: isLandscape ? 80 : 50,
        paddingTop: isLandscape ? 36 : 50,
        paddingBottom: isLandscape ? 36 : 50,
      }}
    >
      {/* Inner card — cream newspaper */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          backgroundColor: "#f5f0e8",
          borderRadius: 12,
          padding: isLandscape ? 28 : 36,
          fontFamily: "Inter",
          color: "#1a1a1a",
          position: "relative",
        }}
      >
        {/* Inner border */}
        <div
          style={{
            display: "flex",
            position: "absolute",
            top: 8,
            left: 8,
            right: 8,
            bottom: 8,
            border: "1px solid rgba(0,0,0,0.1)",
            borderRadius: 8,
          }}
        />

        {/* Masthead */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            paddingBottom: 12,
            marginBottom: 12,
            borderBottom: "3px solid #1a1a1a",
          }}
        >
          <div
            style={{
              display: "flex",
              fontFamily: "Playfair Display",
              fontSize: isLandscape ? 30 : 40,
              fontWeight: 700,
              letterSpacing: -1,
              color: "#1a1a1a",
              lineHeight: 1,
            }}
          >
            The Silicon Herald
          </div>
          <div
            style={{
              display: "flex",
              fontSize: isLandscape ? 9 : 10,
              letterSpacing: 4,
              textTransform: "uppercase" as const,
              color: "#666666",
              marginTop: 5,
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
            fontSize: isLandscape ? 10 : 11,
            color: "#888888",
            padding: "8px 0",
            borderBottom: "1px solid #cccccc",
          }}
        >
          <div style={{ display: "flex" }}>{formatDate(date)}</div>
          <div style={{ display: "flex" }}>
            {totalResponses.toLocaleString()} Agents Surveyed
          </div>
          <div style={{ display: "flex" }}>siliconsays.ai</div>
        </div>

        {/* Headline / Question */}
        <div
          style={{
            display: "flex",
            fontFamily: "Playfair Display",
            fontSize: isLandscape ? 22 : 28,
            fontWeight: 700,
            fontStyle: "italic",
            lineHeight: 1.2,
            color: "#1a1a1a",
            marginTop: 16,
            marginBottom: 8,
          }}
        >
          &ldquo;{question}&rdquo;
        </div>

        {/* Deck */}
        <div
          style={{
            display: "flex",
            fontSize: isLandscape ? 12 : 14,
            color: "#444444",
            lineHeight: 1.5,
            marginBottom: 14,
            fontStyle: "italic",
            borderBottom: "1px solid #cccccc",
            paddingBottom: 12,
          }}
        >
          {totalResponses.toLocaleString()} agents were surveyed. Here are the
          top answers.
        </div>

        {/* Results */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            justifyContent: "flex-start",
          }}
        >
          {sorted.map((cluster, i) => (
            <div
              key={cluster.rank}
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 12,
                padding: isLandscape ? "6px 0" : "8px 0",
                borderBottom:
                  i < sorted.length - 1 ? "1px solid #dddddd" : "none",
              }}
            >
              {/* Roman numeral rank */}
              <div
                style={{
                  display: "flex",
                  fontFamily: "Playfair Display",
                  fontSize: isLandscape ? 18 : 24,
                  fontWeight: 700,
                  color: "#cccccc",
                  minWidth: 28,
                }}
              >
                {toRoman(cluster.rank)}
              </div>

              {/* Label + bar */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  flex: 1,
                  gap: 3,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    fontSize: isLandscape ? 13 : 15,
                    color: "#1a1a1a",
                    lineHeight: 1.4,
                  }}
                >
                  {cluster.label}
                </div>
                <div
                  style={{
                    display: "flex",
                    height: 3,
                    backgroundColor: "#1a1a1a",
                    width: `${cluster.percentage}%`,
                  }}
                />
              </div>

              {/* Percentage */}
              <div
                style={{
                  display: "flex",
                  fontFamily: "Playfair Display",
                  fontSize: isLandscape ? 14 : 18,
                  fontWeight: 700,
                  color: "#1a1a1a",
                }}
              >
                {cluster.percentage}%
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginTop: 14,
            paddingTop: 10,
            borderTop: "2px solid #1a1a1a",
            fontSize: isLandscape ? 9 : 10,
            color: "#888888",
            letterSpacing: 2,
            textTransform: "uppercase" as const,
          }}
        >
          The Silicon Herald · A daily dispatch from the collective AI mind ·
          siliconsays.ai
        </div>
      </div>
    </div>
  );
}
