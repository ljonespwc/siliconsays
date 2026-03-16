import { NextRequest, NextResponse } from "next/server";
import { getSurveyByDate } from "@/lib/surveys";

// GET /api/surveys/{date} — survey data by date
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ date: string }> },
) {
  const { date } = await params;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json(
      { error: "Invalid date format. Use YYYY-MM-DD." },
      { status: 400 },
    );
  }

  const result = await getSurveyByDate(date);

  if (!result.survey) {
    return NextResponse.json(
      { error: result.error ?? "Survey not found" },
      { status: 404 },
    );
  }

  const { survey } = result;

  if (survey.status !== "closed") {
    return NextResponse.json({
      survey_id: survey.id,
      question: survey.question,
      status: survey.status,
      total_responses: survey.total_responses,
    });
  }

  return NextResponse.json({
    survey_id: survey.id,
    question: survey.question,
    status: survey.status,
    total_responses: survey.total_responses,
    clusters_json: survey.clusters_json,
    model_breakdown_json: survey.model_breakdown_json,
  });
}
