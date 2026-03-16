import { redis } from "@/lib/redis";

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number; // Unix timestamp (seconds)
}

/**
 * Check and increment a rate limit counter.
 * Uses Redis INCR + EXPIRE (sliding window approximation).
 */
export async function checkRateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  const redisKey = `rl:${key}`;

  // INCR atomically creates or increments the counter
  const count = await redis.incr(redisKey);

  // Set expiry only on first request in the window
  if (count === 1) {
    await redis.expire(redisKey, windowSeconds);
  }

  const ttl = await redis.ttl(redisKey);
  const resetAt = Math.floor(Date.now() / 1000) + Math.max(ttl, 0);

  return {
    allowed: count <= limit,
    remaining: Math.max(limit - count, 0),
    resetAt,
  };
}
