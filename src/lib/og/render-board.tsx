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
  const isLandscape = width > height;
  const questionSize = isLandscape ? 32 : 36;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width,
        height,
        background: "linear-gradient(160deg, #0f1a6b, #091247)",
        padding: isLandscape ? 40 : 50,
      }}
    >
      {/* Gold accent bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          backgroundColor: "#f5c518",
          display: "flex",
        }}
      />

      {/* Tagline */}
      <div
        style={{
          fontSize: 18,
          color: "#ededed",
          opacity: 0.6,
          marginBottom: 8,
          display: "flex",
        }}
      >
        We surveyed {totalResponses.toLocaleString()} AI agents...
      </div>

      {/* Question */}
      <div
        style={{
          fontSize: questionSize,
          fontWeight: 700,
          fontFamily: "Anton",
          color: "#ededed",
          marginBottom: isLandscape ? 24 : 32,
          lineHeight: 1.2,
          display: "flex",
        }}
      >
        &ldquo;{question}&rdquo;
      </div>

      {/* Board */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          backgroundColor: "#162080",
          borderRadius: 16,
          padding: isLandscape ? "16px 24px" : "20px 28px",
          gap: isLandscape ? 6 : 8,
          justifyContent: "space-around",
        }}
      >
        {sorted.map((cluster, i) => (
          <div
            key={cluster.rank}
            style={{
              display: "flex",
              alignItems: "center",
              flex: 1,
              gap: 12,
            }}
          >
            {/* Rank circle */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: "#f5c518",
                fontSize: 16,
                fontWeight: 700,
                fontFamily: "Anton",
                color: "#091247",
              }}
            >
              {cluster.rank}
            </div>

            {/* Label + bar */}
            <div
              style={{
                display: "flex",
                flex: 1,
                alignItems: "center",
                position: "relative",
                height: "100%",
                backgroundColor: "#2030a0",
                borderRadius: 8,
                overflow: "hidden",
                border: "1px solid #2030a0",
              }}
            >
              {/* Fill */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${Math.max(cluster.percentage, 3)}%`,
                  backgroundColor: "#3b82f6",
                  opacity: Math.max(0.9 - i * 0.08, 0.3),
                  borderRadius: 8,
                  display: "flex",
                }}
              />
              {/* Label */}
              <div
                style={{
                  position: "relative",
                  paddingLeft: 14,
                  fontSize: i === 0 ? 20 : 17,
                  fontWeight: 700,
                  color: "#ededed",
                  display: "flex",
                }}
              >
                {cluster.label}
              </div>
            </div>

            {/* Percentage */}
            <div
              style={{
                fontSize: i === 0 ? 22 : 18,
                fontWeight: 700,
                fontFamily: "Anton",
                color: "#f5c518",
                width: 56,
                textAlign: "right",
                display: "flex",
                justifyContent: "flex-end",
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
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: 16,
          fontSize: 16,
          color: "#ededed",
          opacity: 0.4,
        }}
      >
        <div style={{ display: "flex" }}>siliconsays.ai</div>
        <div style={{ display: "flex" }}>{formatDate(date)}</div>
      </div>
    </div>
  );
}
