import { NextResponse } from "next/server";

// POST /api/admin/surveys/queue — add question with full prompt
export async function POST() {
  // TODO: validate admin auth, insert queued survey
  return NextResponse.json({ error: "Not implemented" }, { status: 501 });
}
