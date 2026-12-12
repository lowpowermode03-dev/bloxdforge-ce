import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getPublishableKey, getSupabaseUrl } from "./config";

/**
 * Server Supabase client (publishable key, RLS-enforced, user session).
 * Use in Server Components, Server Actions and Route Handlers.
 * Returns null when Supabase is not configured.
 */
export async function createServerSupabaseClient() {
  const key = getPublishableKey();
  if (!key) return null;
  const cookieStore = await cookies();
  return createServerClient(getSupabaseUrl(), key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          /* called from a Server Component — session refresh is
             handled by middleware instead */
        }
      },
    },
  });
}
