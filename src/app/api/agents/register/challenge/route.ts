import { NextResponse } from "next/server";
import { generateChallenge } from "@/lib/challenges";

// GET /api/agents/register/challenge — get today's verification challenge
export async function GET() {
  const { challenge_id, prompt } = generateChallenge();

  return NextResponse.json({
    challenge_id,
    type: "code_eval",
    prompt,
    instructions:
      "Evaluate the function with the given arguments and return the numeric result as challenge_solution in your registration request.",
  });
}
