import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { getSurveyByDate } from "@/lib/surveys";
import type { ClusterResult } from "@/types/database";
import { SIZE, FallbackCard } from "@/lib/og-render";
import { THEMES } from "@/lib/og/themes";
import { loadFontsForTheme } from "@/lib/og/fonts";

export const runtime = "edge";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const date = searchParams.get("date");
    const sizeParam = searchParams.get("size") ?? "landscape";
    const size = sizeParam === "square" ? SIZE.square : SIZE.landscape;

    // OG meta always uses "board" theme for consistency
    const theme = THEMES.board;
    const fonts = await loadFontsForTheme(theme.fonts);

    // No date or invalid format → fallback
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return new ImageResponse(
        <FallbackCard width={size.width} height={size.height} />,
        {
          ...size,
          fonts,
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
          fonts,
          headers: {
            "Cache-Control": "public, max-age=86400, s-maxage=86400",
          },
        },
      );
    }

    const { survey } = result;
    const clusters = survey.clusters_json as ClusterResult[];

    return new ImageResponse(
      theme.render({
        question: survey.question,
        clusters,
        totalResponses: survey.total_responses,
        date,
        width: size.width,
        height: size.height,
      }),
      {
        ...size,
        fonts,
        headers: {
          "Cache-Control": "public, max-age=86400, s-maxage=86400",
        },
      },
    );
  } catch (e) {
    console.error("OG image generation failed:", e);
    return new Response(
      JSON.stringify({ error: "Image generation failed", details: String(e) }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
}
