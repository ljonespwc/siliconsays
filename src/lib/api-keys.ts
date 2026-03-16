import { randomBytes, createHash } from "node:crypto";

/**
 * Hash a raw API key to its SHA-256 hex digest (for storage/lookup).
 */
export function hashApiKey(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}

/**
 * Generate a new API key pair: the raw key (shown once) and its hash (stored).
 */
export function generateApiKey(): { raw: string; hash: string } {
  const raw = "sk_" + randomBytes(32).toString("hex"); // sk_ + 64 hex chars
  return { raw, hash: hashApiKey(raw) };
}
