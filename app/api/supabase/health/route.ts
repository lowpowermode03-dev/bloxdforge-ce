import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Safe, read-only connectivity check; no secrets are returned. */
export async function GET() {
  const configured = isSupabaseConfigured();
  if (!configured) {
    return NextResponse.json(
      { ok: false, configured: false, project: "PlanetBloxd" },
      { status: 503 },
    );
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json(
        { ok: false, configured: false, project: "PlanetBloxd" },
        { status: 503 },
      );
    }
    const { error } = await supabase.from("workshop_assets").select("id", { head: true, count: "exact" }).limit(1);
    if (error) {
      const permissionsIssue = error.code === "42501";
      const tableMissing = error.code === "42P01" || error.code === "PGRST205";
      const networkIssue = /fetch failed|network error/i.test(error.message ?? "");
      return NextResponse.json(
        {
          ok: false,
          configured: true,
          reachable: !networkIssue,
          schemaReady: false,
          project: "PlanetBloxd",
          errorCode: networkIssue ? "CONNECTION_FAILED" : error.code || "UNKNOWN",
          message: networkIssue
            ? "This server could not reach Supabase. Verify connectivity from the deployed environment."
            : permissionsIssue
              ? "The table exists but the API role lacks SELECT permission. Apply the grants in the setup guide."
              : tableMissing
                ? "The workshop_assets table is missing. Run the PlanetBloxd initial schema migration in this Supabase project."
                : "Supabase responded, but the Workshop schema could not be read. Check the project ref, grants, and migration status.",
        },
        { status: 503 },
      );
    }
    return NextResponse.json({ ok: true, configured: true, reachable: true, schemaReady: true, project: "PlanetBloxd" });
  } catch {
    return NextResponse.json(
      { ok: false, configured: true, reachable: false, project: "PlanetBloxd" },
      { status: 503 },
    );
  }
}
