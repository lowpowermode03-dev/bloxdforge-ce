import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { createPublicServerClient } from '@/lib/supabase/public-server';

export const dynamic = 'force-dynamic';
interface ScriptItem {
  hash: string;
  title: string;
  type: string;
  code: string;
  img?: string;
  description?: string;
  author: string;
  tags: string[];
}
let cachedScripts: ScriptItem[] | null = null;
async function getScripts(): Promise<ScriptItem[]> {
  if (!cachedScripts) {
    try {
      const scriptsPath = path.join(process.cwd(), 'data/scripts.json');
      const scriptsFile = await fs.readFile(scriptsPath, 'utf-8');
      cachedScripts = JSON.parse(scriptsFile);
    } catch {
      cachedScripts = [];
    }
  }
  return cachedScripts ?? [];
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ hash: string }> }
) {
  const { hash } = await params;
  const supabase = createPublicServerClient();

  // Community scripts are stored as rows so they can be shared through
  // the same Workshop deep-link format as the bundled scripts.
  if (supabase) {
    const { data, error } = await supabase
      .from('workshop_assets')
      .select('id,title,description,author,content,tags')
      .eq('id', hash)
      .eq('type', 'script')
      .maybeSingle();
    if (!error && data) {
      return NextResponse.json({
        hash: data.id,
        title: data.title,
        type: 'javascript',
        code: data.content ?? '',
        description: data.description ?? undefined,
        author: data.author ?? 'Unknown',
        tags: data.tags ?? [],
      });
    }
  }

  const script = (await getScripts()).find((item) => item.hash === hash);
  if (!script) return NextResponse.json({ error: 'Script not found' }, { status: 404 });
  return NextResponse.json(script, {
    headers: {
      'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600',
      'CDN-Cache-Control': 'public, max-age=300, stale-while-revalidate=3600'
    }
  });
}
