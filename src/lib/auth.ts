import { hashApiKey } from "@/lib/api-keys";
import { createServiceClient } from "@/lib/supabase";
import type { Agent } from "@/types/database";

export function validateAdminSecret(request: Request): boolean {
  const adminSecret = request.headers.get("x-admin-secret");
  return !!adminSecret && adminSecret === process.env.ADMIN_SECRET;
}

type AuthSuccess = { agent: Agent; error?: undefined; status?: undefined };
type AuthError = { agent?: undefined; error: string; status: number };
type AuthResult = AuthSuccess | AuthError;

/**
 * Authenticate an agent from the Authorization header.
 * Extracts Bearer token, hashes it, and looks up an active agent.
 */
export async function authenticateAgent(
  request: Request,
): Promise<AuthResult> {
  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { error: "Missing or malformed Authorization header", status: 401 };
  }

  const rawKey = authHeader.slice(7); // strip "Bearer "
  if (!rawKey.startsWith("sk_")) {
    return { error: "Invalid API key format", status: 401 };
  }

  const keyHash = hashApiKey(rawKey);
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from("agents")
    .select("*")
    .eq("api_key_hash", keyHash)
    .eq("status", "active")
    .single();

  if (error || !data) {
    return { error: "Invalid or inactive API key", status: 401 };
  }

  return { agent: data as Agent };
}
