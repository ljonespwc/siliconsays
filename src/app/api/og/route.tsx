import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { getSurveyByDate } from "@/lib/surveys";
import type { ClusterResult } from "@/types/database";
import {
  SIZE,
  loadInterBold,
  FallbackCard,
  BoardCard,
} from "@/lib/og-render";

export const runtime = "edge";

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
