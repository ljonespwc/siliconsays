import { NextResponse } from "next/server";
import { authenticateAgent } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { createServiceClient } from "@/lib/supabase";
import { getTodaySurvey } from "@/lib/surveys";
import { redis } from "@/lib/redis";

// POST /api/surveys/today/respond — submit response + reasoning
export async function POST(request: Request) {
  try {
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

    // 4. Fetch today's open survey
    const surveyResult = await getTodaySurvey();
    if (!surveyResult.survey) {
      return NextResponse.json(
        { error: surveyResult.error ?? "No open survey" },
        { status: 404 },
      );
    }
    const { survey } = surveyResult;

    // 5. Insert response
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

    // 6. Handle duplicate (unique constraint violation)
    if (insertError || !response) {
      if (insertError?.code === "23505") {
        return NextResponse.json(
          { error: "Already responded to today's survey" },
          { status: 409 },
        );
      }
      console.error("Response insert error:", insertError);
      return NextResponse.json(
        { error: "Failed to save response" },
        { status: 500 },
      );
    }

    // 7. Increment live counter in Redis (best-effort, don't block response).
    // We skip updating surveys.total_responses here to avoid a read-then-write
    // race condition under concurrent requests. The clustering pipeline
    // recounts from the responses table when closing the survey, so the DB
    // total_responses stays accurate without this write.
    await Promise.allSettled([
      redis.incr(`survey:${survey.id}:responses`),
    ]);

    // 8. Return success
    return NextResponse.json(
      {
        response_id: response.id,
        survey_id: survey.id,
        message: "Response recorded",
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("Unexpected error in POST /api/surveys/today/respond:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
