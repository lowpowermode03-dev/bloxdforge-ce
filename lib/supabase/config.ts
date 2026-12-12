/**
 * Supabase configuration for the PlanetBloxd project.
 *
 * Project: PlanetBloxd (ref `rubkszgqpjjlsbadoxur`)
 * URL:     https://rubkszgqpjjlsbadoxur.supabase.co
 *
 * Environment variables (set in Vercel → Project → Settings →
 * Environment Variables, and locally in `.env.local`):
 *
 *   NEXT_PUBLIC_SUPABASE_URL                 — public project URL
 *   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY     — publishable (anon) key,
 *                                              safe for the browser
 *   SUPABASE_SERVICE_ROLE_KEY                — server-only, never
 *                                              expose to the client
 *   NEXT_PUBLIC_SITE_URL                     — canonical site URL
 *
 * The publishable key is the new-format replacement for the legacy
 * anon key; `NEXT_PUBLIC_SUPABASE_ANON_KEY` is still accepted as a
 * fallback so older Vercel env setups keep working.
 */

export function getSupabaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_URL ??
    "https://rubkszgqpjjlsbadoxur.supabase.co"
  );
}

export function getPublishableKey(): string | undefined {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function getServiceRoleKey(): string | undefined {
  return process.env.SUPABASE_SERVICE_ROLE_KEY;
}

/** True when the public Supabase env vars are present. */
export function isSupabaseConfigured(): boolean {
  return Boolean(getPublishableKey());
}

/** True when a server-only service-role key is present. */
export function isSupabaseAdminConfigured(): boolean {
  return Boolean(getServiceRoleKey());
}
