import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getPublishableKey, getSupabaseUrl } from "./config";

/**
 * Refresh the Supabase auth session in middleware.
 * No-ops when Supabase is not configured so the existing
 * rate-limit / CSRF middleware keeps working standalone.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const key = getPublishableKey();
  if (!key) return response;

  const supabase = createServerClient(getSupabaseUrl(), key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // Refreshes the session cookie if it has expired. Do not add
  // auth guards here — PlanetBloxd is public; RLS protects data.
  await supabase.auth.getUser();

  return response;
}
