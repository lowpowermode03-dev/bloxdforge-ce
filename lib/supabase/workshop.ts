/**
 * Workshop data access via Supabase (PlanetBloxd project).
 *
 * The Workshop historically served static JSON from `data/*.json`
 * through `/api/data/[resource]`. When Supabase is configured and
 * the `workshop_assets` table is populated, the API route prefers
 * Supabase and falls back to the local files — so the site works
 * with or without a database.
 */

export type WorkshopAssetType = "schematic" | "texture" | "script" | "shader";

export interface WorkshopAssetRow {
  id: string;
  type: WorkshopAssetType;
  title: string;
  author: string | null;
  description: string | null;
  file_url: string | null;
  image_url: string | null;
  content?: string | null;
  tags: string[];
  is_ai: boolean;
  download_count: number;
  created_at: string;
  updated_at: string;
}

/** Map a Supabase row to the shape the Workshop UI already expects. */
export function toWorkshopItem(row: WorkshopAssetRow) {
  const base = {
    name: row.title,
    author: row.author ?? "Unknown",
    tags: row.tags ?? [],
    is_ai: row.is_ai,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
  if (row.type === "schematic") {
    return { ...base, url: row.file_url ?? "", img: row.image_url ?? undefined };
  }
  if (row.type === "texture" || row.type === "shader") {
    return { ...base, file: row.file_url ?? "", img: row.image_url ?? undefined };
  }
  return { ...base, title: row.title, code: row.content ?? "", hash: row.id, description: row.description ?? undefined };
}
