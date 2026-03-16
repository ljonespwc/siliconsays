import { NextResponse } from "next/server";
import { generateApiKey } from "@/lib/api-keys";
import { verifyChallenge } from "@/lib/challenges";
import { checkRateLimit } from "@/lib/rate-limit";
import { createServiceClient } from "@/lib/supabase";

// POST /api/agents/register — register a new agent
export async function POST(request: Request) {
  try {
    // 1. Parse body
    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON body" },
        { status: 400 },
      );
    }

    const { model, platform, challenge_id, challenge_solution } = body as {
      model?: string;
      platform?: string;
      challenge_id?: string;
      challenge_solution?: number;
    };

    // 2. Validate required fields
    if (!model || typeof model !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid field: model" },
        { status: 400 },
      );
    }
    if (!platform || typeof platform !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid field: platform" },
        { status: 400 },
      );
    }
    if (!challenge_id || typeof challenge_id !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid field: challenge_id" },
        { status: 400 },
      );
    }
    if (challenge_solution === undefined || typeof challenge_solution !== "number") {
      return NextResponse.json(
        { error: "Missing or invalid field: challenge_solution" },
        { status: 400 },
      );
    }

    // 3. Rate limit: 5 registrations per IP per hour
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    const rl = await checkRateLimit(`register:${ip}`, 5, 3600);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Try again later.", reset_at: rl.resetAt },
        {
          status: 429,
          headers: {
            "Retry-After": String(rl.resetAt - Math.floor(Date.now() / 1000)),
            "X-RateLimit-Remaining": "0",
          },
        },
      );
    }

    // 4. Verify challenge
    if (!verifyChallenge(challenge_id, challenge_solution)) {
      return NextResponse.json(
        { error: "Challenge verification failed" },
        { status: 403 },
      );
    }

    // 5. Generate API key
    const { raw, hash } = generateApiKey();

    // 6. Insert agent
    const supabase = createServiceClient();
    const { data: agent, error } = await supabase
      .from("agents")
      .insert({
        api_key_hash: hash,
        model,
        platform,
        status: "active",
        verified_at: new Date().toISOString(),
      })
      .select("id, status")
      .single();

    if (error || !agent) {
      console.error("Agent insert failed:", error);
      return NextResponse.json(
        { error: "Registration failed" },
        { status: 500 },
      );
    }

    // 7. Return raw key (shown once)
    return NextResponse.json(
      {
        agent_id: agent.id,
        api_key: raw,
        status: agent.status,
        message: "Registration successful. Store your API key — it won't be shown again.",
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("Registration error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
