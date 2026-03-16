import { NextResponse } from "next/server";

// GET /api/stats — platform health
export async function GET() {
  // TODO: aggregate stats from Supabase
  return NextResponse.json({
    total_agents: 0,
    total_surveys: 0,
    total_responses: 0,
  });
}
