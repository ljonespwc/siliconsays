import { NextRequest, NextResponse } from "next/server";
import { generateApiKey } from "@/lib/api-keys";
import { createServiceClient } from "@/lib/supabase";

/**
 * POST /api/admin/test/seed-agents
 *
 * Bulk-registers test agents, bypassing challenge verification and rate
 * limits. Returns the raw API keys so they can be distributed to OpenClaw
 * agents for load testing.
 *
 * Auth: x-admin-secret header (same as all admin endpoints).
 *
 * Body:
 *   count    — number of agents to create (1–500, required)
 *   models   — array of model names distributed round-robin (required)
 *   platform — platform tag for all agents (default: "openclaw-test")
 *
 * The platform tag is important: it lets the reset endpoint identify and
 * purge test agents without touching real ones.
 */
export async function POST(request: NextRequest) {
  // --- Admin auth (same pattern as /api/admin/cluster) ---
  const adminSecret = request.headers.get("x-admin-secret");
  if (!adminSecret || adminSecret !== process.env.ADMIN_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // --- Parse and validate body ---
  let body: { count?: number; models?: string[]; platform?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { count, models, platform = "openclaw-test" } = body;

  if (!count || typeof count !== "number" || count < 1 || count > 500) {
    return NextResponse.json(
      { error: "count is required and must be between 1 and 500" },
      { status: 400 },
    );
  }

  if (!models || !Array.isArray(models) || models.length === 0) {
    return NextResponse.json(
      { error: "models is required and must be a non-empty array of strings" },
      { status: 400 },
    );
  }

  // --- Generate keys and build insert rows ---
  // Each agent gets a unique API key. The raw key is returned to the caller
  // (shown once, like normal registration) while the hash is stored in the DB.
  const agents: { api_key_hash: string; model: string; platform: string; status: string; verified_at: string }[] = [];
  const rawKeys: { model: string; api_key: string }[] = [];

  for (let i = 0; i < count; i++) {
    const { raw, hash } = generateApiKey();
    const model = models[i % models.length]; // round-robin across models

    agents.push({
      api_key_hash: hash,
      model,
      platform,
      status: "active",
      verified_at: new Date().toISOString(),
    });

    rawKeys.push({ model, api_key: raw });
  }

  // --- Bulk insert into Supabase ---
  // Supabase/Postgres handles bulk inserts efficiently. We insert all agents
  // in one call rather than N individual inserts.
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("agents")
    .insert(agents)
    .select("id, model");

  if (error || !data) {
    console.error("Bulk agent insert failed:", error);
    return NextResponse.json(
      { error: "Failed to insert agents", detail: error?.message },
      { status: 500 },
    );
  }

  // --- Merge DB-generated IDs with the raw keys ---
  // The insert order matches the select order, so we can zip them together.
  const result = data.map((agent, i) => ({
    agent_id: agent.id,
    model: agent.model,
    api_key: rawKeys[i].api_key,
  }));

  return NextResponse.json({ agents: result, count: result.length }, { status: 201 });
}
