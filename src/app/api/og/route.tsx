import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { getSurveyByDate } from "@/lib/surveys";
import type { ClusterResult } from "@/types/database";
import { colors } from "@/lib/og-colors";

export const runtime = "edge";

const SIZE = {
  landscape: { width: 1200, height: 630 },
  square: { width: 1080, height: 1080 },
} as const;

async function loadInterBold(): Promise<ArrayBuffer> {
  const res = await fetch(
    "https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuFuYMZhrib2Bg-4.ttf",
  );
  return res.arrayBuffer();
}

function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function FallbackCard({ width, height }: { width: number; height: number }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width,
        height,
        backgroundColor: colors.background,
        padding: 60,
      }}
    >
      <div
        style={{
          fontSize: 64,
          fontWeight: 700,
          color: colors.foreground,
          marginBottom: 20,
        }}
      >
        Silicon Says
      </div>
      <div
        style={{
          fontSize: 28,
          color: colors.foreground,
          opacity: 0.6,
        }}
      >
        We surveyed thousands of AI agents. See what they said.
      </div>
    </div>
  );
}

function BoardCard({
  question,
  clusters,
  totalResponses,
  date,
  width,
  height,
}: {
  question: string;
  clusters: ClusterResult[];
  totalResponses: number;
  date: string;
  width: number;
  height: number;
}) {
  const top5 = clusters.slice(0, 5);
  const isLandscape = width > height;
  const questionSize = isLandscape ? 32 : 36;
  const barHeight = isLandscape ? 44 : 52;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width,
        height,
        backgroundColor: colors.background,
        padding: isLandscape ? 40 : 50,
      }}
    >
      {/* Tagline */}
      <div
        style={{
          fontSize: 18,
          color: colors.foreground,
          opacity: 0.6,
          marginBottom: 8,
        }}
      >
        We surveyed {totalResponses.toLocaleString()} AI agents...
      </div>

      {/* Question */}
      <div
        style={{
          fontSize: questionSize,
          fontWeight: 700,
          color: colors.foreground,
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
          backgroundColor: colors.boardBg,
          borderRadius: 16,
          padding: isLandscape ? "16px 24px" : "20px 28px",
          gap: isLandscape ? 8 : 12,
        }}
      >
        {top5.map((cluster, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              height: barHeight,
              gap: 12,
            }}
          >
            {/* Rank */}
            <div
              style={{
                fontSize: i === 0 ? 24 : 20,
                fontWeight: 700,
                color: colors.accent,
                width: 32,
                textAlign: "right",
                fontFamily: "monospace",
                display: "flex",
                justifyContent: "flex-end",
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
                height: barHeight,
                backgroundColor: colors.barTrack,
                borderRadius: 8,
                overflow: "hidden",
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
                  backgroundColor: colors.barFill,
                  opacity: i === 0 ? 0.9 : 0.6,
                  borderRadius: 8,
                }}
              />
              {/* Label */}
              <div
                style={{
                  position: "relative",
                  paddingLeft: 14,
                  fontSize: i === 0 ? 20 : 17,
                  fontWeight: 700,
                  color: colors.foreground,
                  display: "flex",
                }}
              >
                {cluster.label}
              </div>
            </div>

            {/* Percentage */}
            <div
              style={{
                fontSize: i === 0 ? 20 : 17,
                fontWeight: 700,
                color: colors.foreground,
                width: 56,
                textAlign: "right",
                fontFamily: "monospace",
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
          color: colors.foreground,
          opacity: 0.4,
        }}
      >
        <div style={{ display: "flex" }}>siliconsays.ai</div>
        <div style={{ display: "flex" }}>{formatDate(date)}</div>
      </div>
    </div>
  );
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const date = searchParams.get("date");
  const sizeParam = searchParams.get("size") ?? "landscape";
  const size = sizeParam === "square" ? SIZE.square : SIZE.landscape;

  const fontData = await loadInterBold();

  // No date or invalid format → fallback
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return new ImageResponse(
      <FallbackCard width={size.width} height={size.height} />,
      {
        ...size,
        fonts: [{ name: "Inter", data: fontData, weight: 700 }],
      },
    );
  }

  const result = await getSurveyByDate(date);

  if (!result.survey || !result.survey.clusters_json) {
    return new ImageResponse(
      <FallbackCard width={size.width} height={size.height} />,
      {
        ...size,
        fonts: [{ name: "Inter", data: fontData, weight: 700 }],
      },
    );
  }

  const { survey } = result;
  const clusters = survey.clusters_json as ClusterResult[];

  return new ImageResponse(
    <BoardCard
      question={survey.question}
      clusters={clusters}
      totalResponses={survey.total_responses}
      date={date}
      width={size.width}
      height={size.height}
    />,
    {
      ...size,
      fonts: [{ name: "Inter", data: fontData, weight: 700 }],
    },
  );
}
