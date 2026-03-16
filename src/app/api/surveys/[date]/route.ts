import { NextRequest, NextResponse } from "next/server";

// GET /api/surveys/{date} — completed board + clusters
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ date: string }> },
) {
  const { date } = await params;
  // TODO: fetch completed survey by date
  return NextResponse.json({
    message: `Survey for ${date} not found`,
    survey: null,
  });
}
