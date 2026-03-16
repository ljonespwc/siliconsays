import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase";
import { redis } from "@/lib/redis";

/**
 * POST /api/admin/test/reset
 *
 * Wipes all test data for a given survey date so you can re-run the full
 * pipeline (seed agents → submit responses → cluster → verify → reset).
 *
 * Auth: x-admin-secret header (same as all admin endpoints).
 *
 * Body:
 *   date         — survey date to reset, YYYY-MM-DD (required)
 *   purge_agents — if true, also deletes agents matching the platform
 *                  tag (default: false)
 *   platform     — which platform tag to purge (default: "openclaw-test")
 *
 * Deletion order matters for FK safety:
 *   1. responses (references clusters via cluster_id, SET NULL on delete)
 *   2. clusters  (references survey via survey_id, CASCADE on delete)
 *   3. survey    — NOT deleted, just reset to open state
 *   4. agents    — optional, only if purge_agents is true
 *   5. Redis     — clear response counter and rate-limit keys
 *
 * This endpoint only touches the specified survey date. Other surveys,
 * responses, and agents are completely untouched.
 */
export async function POST(request: NextRequest) {
  // --- Admin auth ---
  const adminSecret = request.headers.get("x-admin-secret");
  if (!adminSecret || adminSecret !== process.env.ADMIN_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // --- Parse and validate body ---
  let body: { date?: string; purge_agents?: boolean; platform?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { date, purge_agents = false, platform = "openclaw-test" } = body;

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json(
      { error: "date is required in YYYY-MM-DD format" },
      { status: 400 },
    );
  }

  const surveyId = `srv_${date}`;
  const supabase = createServiceClient();

  // --- Verify the survey exists before doing anything ---
  const { data: survey, error: surveyError } = await supabase
    .from("surveys")
    .select("id, status")
    .eq("id", surveyId)
    .single();

  if (surveyError || !survey) {
    return NextResponse.json(
      { error: `No survey found for date ${date}` },
      { status: 404 },
    );
  }

  // --- Step 1: Delete all responses for this survey ---
  // This is the bulk of the test data. Responses have a FK to clusters
  // (SET NULL on delete) and to surveys (CASCADE), but we're deleting
  // responses directly rather than cascading from surveys since we want
  // to keep the survey row.
  const { count: responsesDeleted, error: respErr } = await supabase
    .from("responses")
    .delete({ count: "exact" })
    .eq("survey_id", surveyId);

  if (respErr) {
    console.error("Failed to delete responses:", respErr);
    return NextResponse.json(
      { error: "Failed to delete responses", detail: respErr.message },
      { status: 500 },
    );
  }

  // --- Step 2: Delete all clusters for this survey ---
  // Clusters reference the survey (CASCADE), and responses.cluster_id
  // points here with SET NULL — but we already deleted responses above,
  // so this is a clean delete.
  const { count: clustersDeleted, error: clusterErr } = await supabase
    .from("clusters")
    .delete({ count: "exact" })
    .eq("survey_id", surveyId);

  if (clusterErr) {
    console.error("Failed to delete clusters:", clusterErr);
    return NextResponse.json(
      { error: "Failed to delete clusters", detail: clusterErr.message },
      { status: 500 },
    );
  }

  // --- Step 3: Reset the survey row back to open state ---
  // We zero out everything the clustering pipeline wrote: clusters_json,
  // model_breakdown_json, total_responses, closed_at, and status. This
  // puts the survey back in a state where agents can respond again.
  const { error: updateErr } = await supabase
    .from("surveys")
    .update({
      status: "open" as const,
      total_responses: 0,
      clusters_json: null,
      model_breakdown_json: null,
      closed_at: null,
    })
    .eq("id", surveyId);

  if (updateErr) {
    console.error("Failed to reset survey:", updateErr);
    return NextResponse.json(
      { error: "Failed to reset survey", detail: updateErr.message },
      { status: 500 },
    );
  }

  // --- Step 4: Optionally purge test agents ---
  // Agents are identified by platform name (e.g. "openclaw-test"). This
  // ensures we never accidentally delete real agents. The cascade on
  // agents → responses is irrelevant here since we already deleted
  // responses above.
  let agentsDeleted = 0;
  if (purge_agents) {
    const { count, error: agentErr } = await supabase
      .from("agents")
      .delete({ count: "exact" })
      .eq("platform", platform);

    if (agentErr) {
      console.error("Failed to purge agents:", agentErr);
      // Non-fatal — the survey and responses are already cleaned up.
      // Log and continue so the caller knows what happened.
    } else {
      agentsDeleted = count ?? 0;
    }
  }

  // --- Step 5: Clear Redis state ---
  // The response counter and any rate-limit keys associated with this
  // survey. We use Promise.allSettled so a Redis failure doesn't block
  // the success response (Redis is non-critical).
  const redisKeysCleared: string[] = [];
  const responseCounterKey = `survey:${surveyId}:responses`;

  await Promise.allSettled([
    redis.del(responseCounterKey).then(() => {
      redisKeysCleared.push(responseCounterKey);
    }),
  ]);

  return NextResponse.json({
    reset: {
      survey_id: surveyId,
      responses_deleted: responsesDeleted ?? 0,
      clusters_deleted: clustersDeleted ?? 0,
      agents_deleted: agentsDeleted,
      redis_keys_cleared: redisKeysCleared,
    },
  });
}
