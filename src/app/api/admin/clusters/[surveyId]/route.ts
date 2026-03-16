import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ surveyId: string }> },
) {
  // Validate admin secret via query param (GET request)
  const secret = request.nextUrl.searchParams.get("secret");
  if (!secret || secret !== process.env.ADMIN_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { surveyId } = await params;
  const supabase = createServiceClient();

  // Fetch survey
  const { data: survey, error: surveyError } = await supabase
    .from("surveys")
    .select("id, question, status, total_responses, clusters_json, model_breakdown_json")
    .eq("id", surveyId)
    .single();

  if (surveyError || !survey) {
    return NextResponse.json({ error: "Survey not found" }, { status: 404 });
  }

  // Fetch clusters with sample responses
  const { data: clusters, error: clustersError } = await supabase
    .from("clusters")
    .select("*")
    .eq("survey_id", surveyId)
    .order("rank", { ascending: true });

  if (clustersError) {
    return NextResponse.json(
      { error: "Failed to fetch clusters", details: clustersError.message },
      { status: 500 },
    );
  }

  return NextResponse.json({
    survey_id: survey.id,
    question: survey.question,
    status: survey.status,
    total_responses: survey.total_responses,
    clusters_json: survey.clusters_json,
    model_breakdown_json: survey.model_breakdown_json,
    clusters: clusters ?? [],
  });
}
