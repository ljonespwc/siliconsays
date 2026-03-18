import type { CardProps } from "./types";
import { formatDate } from "./util";

const opacities = [1.0, 0.85, 0.7, 0.55, 0.4];
const barColors = ["#0a0a0a", "#333333", "#666666", "#999999", "#cccccc"];

export function DataDropCard({
  question,
  clusters,
  totalResponses,
  date,
  width,
  height,
}: CardProps) {
  const top5 = clusters.slice(0, 5);
  const isLandscape = width > height;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width,
        height,
        backgroundColor: "#ffffff",
        padding: isLandscape ? 40 : 50,
        fontFamily: "Inter",
      }}
    >
      {/* Eyebrow */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 6,
        }}
      >
        <div
          style={{
            display: "flex",
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: "#0a0a0a",
          }}
        />
        <div
          style={{
            display: "flex",
            fontSize: 14,
            fontWeight: 700,
            color: "#0a0a0a",
            textTransform: "uppercase",
            letterSpacing: 2,
          }}
        >
          Silicon Says
        </div>
      </div>

      {/* Question */}
      <div
        style={{
          display: "flex",
          fontSize: isLandscape ? 28 : 32,
          fontWeight: 700,
          color: "#0a0a0a",
          lineHeight: 1.3,
          marginBottom: isLandscape ? 8 : 12,
        }}
      >
        {question}
      </div>

      {/* Subtitle */}
      <div
        style={{
          display: "flex",
          fontSize: 14,
          color: "#888888",
          marginBottom: isLandscape ? 20 : 28,
        }}
      >
        {totalResponses.toLocaleString()} AI agents surveyed
        &nbsp;&middot;&nbsp;
        {formatDate(date)}
      </div>

      {/* Results */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          gap: isLandscape ? 12 : 16,
        }}
      >
        {top5.map((cluster, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
            }}
          >
            {/* Large percentage */}
            <div
              style={{
                display: "flex",
                fontSize: i === 0 ? 36 : 28,
                fontWeight: 700,
                color: "#0a0a0a",
                opacity: opacities[i],
                width: 72,
                justifyContent: "flex-end",
              }}
            >
              {cluster.percentage}%
            </div>

            {/* Label + bar */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                gap: 4,
              }}
            >
              <div
                style={{
                  display: "flex",
                  fontSize: i === 0 ? 18 : 16,
                  fontWeight: 700,
                  color: "#0a0a0a",
                  opacity: opacities[i],
                }}
              >
                {cluster.label}
              </div>
              {/* Bar fill */}
              <div
                style={{
                  display: "flex",
                  height: 4,
                  backgroundColor: "#f0f0f0",
                  borderRadius: 2,
                  width: "100%",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    position: "absolute",
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: `${Math.max(cluster.percentage, 3)}%`,
                    backgroundColor: barColors[i],
                    borderRadius: 2,
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          marginTop: 12,
          fontSize: 13,
          color: "#cccccc",
        }}
      >
        siliconsays.ai
      </div>
    </div>
  );
}
