import { NextResponse } from "next/server";
import { getTodaySurvey } from "@/lib/surveys";
import { redis } from "@/lib/redis";

// GET /api/surveys/today — current question + response count (public)
export async function GET() {
  try {
    const result = await getTodaySurvey();

    if (!result.survey) {
      return NextResponse.json({ error: result.error ?? "No open survey" }, { status: 404 });
    }

    const { survey } = result;

    // Try Redis for live count, fall back to DB
    let totalResponses = survey.total_responses;
    try {
      const redisCount = await redis.get<number>(
        `survey:${survey.id}:responses`,
      );
      if (redisCount !== null) {
        totalResponses = redisCount;
      }
    } catch {
      // Redis failure is non-critical — use DB count
    }

    return NextResponse.json({
      survey_id: survey.id,
      question: survey.question,
      full_prompt: survey.full_prompt,
      status: survey.status,
      total_responses: totalResponses,
    });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
