import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase";
import { runClusteringPipeline } from "@/lib/clustering/pipeline";

export const maxDuration = 300;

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

  const surveyId = body.survey_id;
  if (!surveyId) {
    return NextResponse.json(
      { error: "survey_id is required" },
      { status: 400 },
    );
  }

  // Validate survey exists and is in a valid state
  const supabase = createServiceClient();
  const { data: survey, error: fetchError } = await supabase
    .from("surveys")
    .select("id, status")
    .eq("id", surveyId)
    .single();

  if (fetchError || !survey) {
    return NextResponse.json({ error: "Survey not found" }, { status: 404 });
  }

  // Accept open, clustering, or closed. The normal flow is close → cluster,
  // and re-clustering a closed survey (e.g. after a test reset) is valid too.
  if (survey.status === "queued") {
    return NextResponse.json(
      { error: `Survey status is "queued" — it must be opened first` },
      { status: 409 },
    );
  }

  try {
    const result = await runClusteringPipeline(surveyId);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Clustering pipeline failed:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: "Clustering failed", details: message },
      { status: 500 },
    );
  }
}
