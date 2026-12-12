import { createClient } from "@supabase/supabase-js";
import { getServiceRoleKey, getSupabaseUrl } from "./config";

/**
 * Server-only Supabase client using the service-role key.
 * Bypasses RLS — only import from Route Handlers / server code,
 * never from client components. Returns null when unconfigured.
 */
export function createAdminClient() {
  const key = getServiceRoleKey();
  if (!key) return null;
  return createClient(getSupabaseUrl(), key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
