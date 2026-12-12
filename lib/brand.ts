/**
 * PlanetBloxd brand — single source of truth for the rebrand.
 *
 * PlanetBloxd (formerly BloxdForge) is the companion hub for Bloxd.io:
 * texture studio, workshop, world tools, guides and community assets,
 * now powered by the PlanetBloxd Supabase project.
 *
 * Keep user-visible branding in this file. Metadata, manifest, OG
 * images and legal pages should import from here instead of
 * hard-coding strings so the next rebrand is a one-file change.
 */

export const BRAND = {
  name: "PlanetBloxd",
  /** Short name used in PWA / mobile home-screen labels. */
  shortName: "PlanetBloxd",
  /** Former name — kept for redirects, storage migration and history. */
  formerName: "BloxdForge",
  formerSlug: "bloxdforge",
  slug: "planetbloxd",
  tagline: "Your Planet. Your Rules.",
  description:
    "PlanetBloxd is a creative hub for Bloxd.io. Create texture packs, explore world tools and scripting resources, and discover community assets. Free browser-based tools for builders, modders, and players.",
  /** Canonical production URL. Override with NEXT_PUBLIC_SITE_URL on Vercel. */
  siteUrl:
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://planet-bloxd.vercel.app",
  /** Vercel project dashboard (team/project identifiers). */
  vercelProject: "idk-0f82/planet-bloxd",
  /** Supabase project (dashboard name: PlanetBloxd). */
  supabase: {
    projectName: "PlanetBloxd",
    projectRef: "rubkszgqpjjlsbadoxur",
    url: "https://rubkszgqpjjlsbadoxur.supabase.co",
  },
  /** Legacy domain — redirects to the new canonical URL (see next.config.ts). */
  legacyDomain: "https://www.bloxdforge.com",
  colors: {
    /** Deep-space violet — primary actions, links, focus rings. */
    primary: "#7c5cff",
    primaryHover: "#9b7fff",
    accent: "#22d3ee",
    background: "#050510",
    surface: "#0d0d1f",
    surfaceElevated: "#15152b",
    text: "#eceaf6",
  },
} as const;

export type Brand = typeof BRAND;
