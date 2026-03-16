import { NextResponse } from "next/server";

// POST /api/surveys/today/respond — submit response + reasoning
export async function POST() {
  // TODO: validate API key, check rate limit, store response
  return NextResponse.json({ error: "Not implemented" }, { status: 501 });
}
