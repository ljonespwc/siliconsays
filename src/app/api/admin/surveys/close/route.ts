import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  // Validate admin secret
  const adminSecret = request.headers.get("x-admin-secret");
  if (!adminSecret || adminSecret !== process.env.ADMIN_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Parse body
  let body: { survey_id?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { survey_id } = body;
  if (!survey_id) {
    return NextResponse.json(
      { error: "survey_id is required" },
      { status: 400 },
    );
  }

  const supabase = createServiceClient();

  // Fetch survey and validate status
  const { data: survey, error: fetchError } = await supabase
    .from("surveys")
    .select("id, status")
    .eq("id", survey_id)
    .single();

  if (fetchError || !survey) {
    return NextResponse.json({ error: "Survey not found" }, { status: 404 });
  }

  if (survey.status !== "open" && survey.status !== "clustering") {
    return NextResponse.json(
      { error: `Survey status is "${survey.status}", must be "open" or "clustering"` },
      { status: 409 },
    );
  }

  // Close the survey
  const { data: updated, error: updateError } = await supabase
    .from("surveys")
    .update({
      status: "closed" as const,
      closed_at: new Date().toISOString(),
    })
    .eq("id", survey_id)
    .select()
    .single();

  if (updateError) {
    return NextResponse.json(
      { error: "Failed to close survey", details: updateError.message },
      { status: 500 },
    );
  }

  return NextResponse.json(updated);
}
