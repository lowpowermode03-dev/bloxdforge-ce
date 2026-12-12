import { createClient } from "@supabase/supabase-js";
import { getPublishableKey, getSupabaseUrl } from "./config";

/**
 * Read-only-safe server client for public catalogue queries.
 * Uses the publishable key, so Supabase RLS still applies. Use this
 * for public Workshop reads; reserve `createAdminClient` for trusted
 * server operations that truly need to bypass RLS.
 */
export function createPublicServerClient() {
  const key = getPublishableKey();
  if (!key) return null;
  return createClient(getSupabaseUrl(), key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
