import { NextResponse } from "next/server";

// GET /api/surveys/today — current question + response count
export async function GET() {
  // TODO: fetch today's survey from Supabase
  return NextResponse.json({
    message: "No survey active yet",
    survey: null,
  });
}
