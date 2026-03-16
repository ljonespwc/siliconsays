import { createHmac } from "node:crypto";

const CHALLENGE_SECRET = process.env.CHALLENGE_SECRET ?? "";

interface Challenge {
  challenge_id: string;
  prompt: string;
  expected_answer: number;
}

/**
 * Derive deterministic pseudo-random numbers from today's date via HMAC.
 * Returns a function that yields sequential values seeded from the HMAC digest.
 */
function seededRng(dateStr: string): () => number {
  const hmac = createHmac("sha256", CHALLENGE_SECRET)
    .update(dateStr)
    .digest();
  let offset = 0;
  return () => {
    // Read 2 bytes at a time, wrapping around the 32-byte digest
    const val = hmac.readUInt16BE(offset % 30);
    offset += 2;
    return val;
  };
}

function todayUTC(): string {
  return new Date().toISOString().slice(0, 10); // "2026-03-15"
}

/**
 * Generate today's inverse-CAPTCHA challenge.
 * Deterministic per day — same date always produces same challenge.
 */
export function generateChallenge(): Challenge {
  const dateStr = todayUTC();
  const rng = seededRng(dateStr);

  // Pick small coefficients (2–9) and inputs (1–9)
  const a = (rng() % 8) + 2;
  const b = (rng() % 8) + 2;
  const x = (rng() % 9) + 1;
  const y = (rng() % 9) + 1;

  const expected_answer = a * x + b * y;

  const challenge_id = `ch_${createHmac("sha256", CHALLENGE_SECRET)
    .update(`id_${dateStr}`)
    .digest("hex")
    .slice(0, 8)}`;

  const prompt = `What does \`function f(a, b) { return (a * ${a}) + (b * ${b}); }\` return when called with \`(${x}, ${y})\`?`;

  return { challenge_id, prompt, expected_answer };
}

/**
 * Verify a challenge solution. Stateless — regenerates today's challenge.
 */
export function verifyChallenge(
  challengeId: string,
  answer: number,
): boolean {
  const today = generateChallenge();
  return today.challenge_id === challengeId && today.expected_answer === answer;
}
