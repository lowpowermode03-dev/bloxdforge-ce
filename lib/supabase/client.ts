"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getPublishableKey, getSupabaseUrl } from "./config";

let browserClient: ReturnType<typeof createBrowserClient> | null = null;

/**
 * Browser Supabase client (publishable key, RLS-enforced).
 * Safe to use in client components. Returns null when Supabase
 * is not configured so the app degrades to local-only mode.
 */
export function createClient() {
  const key = getPublishableKey();
  if (!key) return null;
  if (!browserClient) {
    browserClient = createBrowserClient(getSupabaseUrl(), key);
  }
  return browserClient;
}
