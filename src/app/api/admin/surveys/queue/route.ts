import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  // Validate admin secret
  const adminSecret = request.headers.get("x-admin-secret");
  if (!adminSecret || adminSecret !== process.env.ADMIN_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Parse body
  let body: { survey_id?: string; date?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { survey_id, date } = body;
  if (!survey_id || !date) {
    return NextResponse.json(
      { error: "survey_id and date are required" },
      { status: 400 },
    );
  }

  // Validate date format (YYYY-MM-DD)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json(
      { error: "date must be in YYYY-MM-DD format" },
      { status: 400 },
    );
  }

  const supabase = createServiceClient();

  // Check survey exists and is queued
  const { data: survey, error: fetchError } = await supabase
    .from("surveys")
    .select("*")
    .eq("id", survey_id)
    .single();

  if (fetchError || !survey) {
    return NextResponse.json({ error: "Survey not found" }, { status: 404 });
  }

  if (survey.status !== "queued") {
    return NextResponse.json(
      { error: `Survey status is "${survey.status}", must be "queued"` },
      { status: 409 },
    );
  }

  // Check no survey already exists for that date
  const dateId = `srv_${date}`;
  const { data: existing } = await supabase
    .from("surveys")
    .select("id")
    .eq("id", dateId)
    .maybeSingle();

  if (existing) {
    return NextResponse.json(
      { error: `A survey already exists for ${date} (${dateId})` },
      { status: 409 },
    );
  }

  // Update the survey: assign date-keyed ID, set opened_at, set status to open
  // First, insert a new row with the date-keyed ID (Supabase doesn't support PK updates)
  // Then delete the old row
  const openedAt = `${date}T00:00:00Z`;

  const { data: updated, error: insertError } = await supabase
    .from("surveys")
    .insert({
      id: dateId,
      question: survey.question,
      full_prompt: survey.full_prompt,
      category: survey.category,
      opened_at: openedAt,
      closed_at: null,
      status: "open" as const,
      clusters_json: null,
      model_breakdown_json: null,
    })
    .select()
    .single();

  if (insertError) {
    return NextResponse.json(
      { error: "Failed to queue survey", details: insertError.message },
      { status: 500 },
    );
  }

  // Delete the old queued row
  const { error: deleteError } = await supabase
    .from("surveys")
    .delete()
    .eq("id", survey_id);

  if (deleteError) {
    console.error("Failed to delete old survey row:", deleteError);
    // Non-fatal — the new row was created successfully
  }

  return NextResponse.json(updated);
}
