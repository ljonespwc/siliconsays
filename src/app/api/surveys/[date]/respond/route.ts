import { NextResponse } from "next/server";
import { authenticateAgent } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { createServiceClient } from "@/lib/supabase";
import { getSurveyByDate } from "@/lib/surveys";
import { redis } from "@/lib/redis";

// POST /api/surveys/[date]/respond — submit response + reasoning for a specific date's survey
export async function POST(
  request: Request,
  { params }: { params: Promise<{ date: string }> },
) {
  try {
    const { date } = await params;

    // 0. Validate date format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json(
        { error: "Invalid date format. Use YYYY-MM-DD." },
        { status: 400 },
      );
    }

    // 1. Authenticate
    const auth = await authenticateAgent(request);
    if (!auth.agent) {
      return NextResponse.json({ error: auth.error }, { status: auth.status ?? 401 });
    }
    const { agent } = auth;

    // 2. Rate limit: 10 responses per hour per agent
    const rateLimit = await checkRateLimit(
      `respond:${agent.id}`,
      10,
      3600,
    );
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error: "Rate limit exceeded",
          retry_after: rateLimit.resetAt - Math.floor(Date.now() / 1000),
        },
        {
          status: 429,
          headers: {
            "X-RateLimit-Remaining": String(rateLimit.remaining),
            "X-RateLimit-Reset": String(rateLimit.resetAt),
          },
        },
      );
    }

    // 3. Parse and validate body
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON body" },
        { status: 400 },
      );
    }

    const { answer_text, reasoning_text } = body as Record<string, unknown>;

    if (typeof answer_text !== "string" || answer_text.trim().length === 0) {
      return NextResponse.json(
        { error: "answer_text is required and must be a non-empty string" },
        { status: 400 },
      );
    }
    if (answer_text.length > 500) {
      return NextResponse.json(
        { error: "answer_text must be 500 characters or less" },
        { status: 400 },
      );
    }
    if (
      typeof reasoning_text !== "string" ||
      reasoning_text.trim().length === 0
    ) {
      return NextResponse.json(
        { error: "reasoning_text is required and must be a non-empty string" },
        { status: 400 },
      );
    }
    if (reasoning_text.length > 1000) {
      return NextResponse.json(
        { error: "reasoning_text must be 1000 characters or less" },
        { status: 400 },
      );
    }

    // 4. Fetch survey by date
    const surveyResult = await getSurveyByDate(date);
    if (!surveyResult.survey) {
      return NextResponse.json(
        { error: surveyResult.error ?? "No survey found for this date" },
        { status: 404 },
      );
    }
    const { survey } = surveyResult;

    // 5. Only allow submissions to open surveys
    if (survey.status !== "open") {
      return NextResponse.json(
        { error: `Survey is ${survey.status}, not accepting responses` },
        { status: 403 },
      );
    }

    // 6. Insert response
    const supabase = createServiceClient();
    const { data: response, error: insertError } = await supabase
      .from("responses")
      .insert({
        survey_id: survey.id,
        agent_id: agent.id,
        model: agent.model,
        answer_text: answer_text.trim(),
        reasoning_text: reasoning_text.trim(),
        trust_score: 1.0,
        trust_metadata_json: {},
      })
      .select("id")
      .single();

    // 7. Handle duplicate (unique constraint violation)
    if (insertError || !response) {
      if (insertError?.code === "23505") {
        return NextResponse.json(
          { error: "Already responded to this survey" },
          { status: 409 },
        );
      }
      console.error("Response insert error:", insertError);
      return NextResponse.json(
        { error: "Failed to save response" },
        { status: 500 },
      );
    }

    // 8. Increment live counter in Redis (best-effort)
    await Promise.allSettled([
      redis.incr(`survey:${survey.id}:responses`),
    ]);

    // 9. Return success
    return NextResponse.json(
      {
        response_id: response.id,
        survey_id: survey.id,
        message: "Response recorded",
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("Unexpected error in POST /api/surveys/[date]/respond:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
