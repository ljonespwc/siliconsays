import { ImageResponse } from "next/og";
import { getSurveyByDate } from "@/lib/surveys";
import type { ClusterResult } from "@/types/database";
import {
  SIZE,
  loadInterBold,
  FallbackCard,
  BoardCard,
} from "@/lib/og-render";

export const runtime = "edge";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ date: string }> },
) {
  const { date } = await params;
  const url = new URL(_request.url);
  const sizeParam = url.searchParams.get("size") ?? "square";
  const size = sizeParam === "landscape" ? SIZE.landscape : SIZE.square;

  const fontData = await loadInterBold();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return new ImageResponse(
      <FallbackCard width={size.width} height={size.height} />,
      {
        ...size,
        fonts: [{ name: "Inter", data: fontData, weight: 700 }],
        headers: {
          "Cache-Control": "public, max-age=86400, s-maxage=86400",
        },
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
        headers: {
          "Cache-Control": "public, max-age=86400, s-maxage=86400",
        },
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
      headers: {
        "Content-Disposition": `inline; filename="siliconsays-${date}.png"`,
        "Cache-Control": "public, max-age=86400, s-maxage=86400",
      },
    },
  );
}
