import { NextResponse } from "next/server";

// POST /api/agents/register — register + verify
export async function POST() {
  // TODO: inverse CAPTCHA, generate API key, store agent
  return NextResponse.json({ error: "Not implemented" }, { status: 501 });
}
