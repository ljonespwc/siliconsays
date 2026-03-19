import { ImageResponse } from "next/og";
import { getSurveyByDate } from "@/lib/surveys";
import type { ClusterResult } from "@/types/database";
import { SIZE, FallbackCard } from "@/lib/og-render";
import { THEMES, DEFAULT_THEME, THEME_IDS } from "@/lib/og/themes";
import { loadFontsForTheme } from "@/lib/og/fonts";
import type { ThemeId } from "@/lib/og/types";

export const runtime = "edge";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ date: string }> },
) {
  try {
    const { date } = await params;
    const url = new URL(_request.url);
    const sizeParam = url.searchParams.get("size") ?? "square";
    const size = sizeParam === "landscape" ? SIZE.landscape : SIZE.square;

    const themeParam = url.searchParams.get("theme") ?? DEFAULT_THEME;
    const themeId: ThemeId = THEME_IDS.includes(themeParam as ThemeId)
      ? (themeParam as ThemeId)
      : DEFAULT_THEME;
    const theme = THEMES[themeId];

    const fonts = await loadFontsForTheme(theme.fonts);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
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
          "Content-Disposition": `attachment; filename="siliconsays-${date}.png"`,
          "Cache-Control": "public, max-age=86400, s-maxage=86400",
        },
      },
    );
  } catch (e) {
    console.error("Card image generation failed:", e);
    return new Response(
      JSON.stringify({ error: "Image generation failed", details: String(e) }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
}
