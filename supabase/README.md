# PlanetBloxd — Supabase setup

Project: **PlanetBloxd** (`rubkszgqpjjlsbadoxur`)
URL: https://rubkszgqpjjlsbadoxur.supabase.co

## 1. Create the schema

1. Open the Supabase Dashboard → **SQL Editor** → **New query**.
2. Paste `migrations/001_planetbloxd_init.sql` and **Run** if the base schema is not already installed.
3. Run `migrations/002_workshop_publishing.sql` to enable authenticated Workshop submissions, shader ZIPs, and the public file bucket.
4. (Optional) Run `seed.sql` for sample Workshop rows.

Or with the Supabase CLI:

```bash
supabase link --project-ref rubkszgqpjjlsbadoxur
supabase db push
```

## 2. Configure the app

Copy `.env.example` to `.env.local` and fill in:

| Variable | Where to find it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Dashboard → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Dashboard → Project Settings → API (`sb_publishable_…`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Dashboard → Project Settings → API → `service_role` (secret, server-only) |
| `NEXT_PUBLIC_SITE_URL` | `https://planet-bloxd.vercel.app` |

On Vercel, add the same variables under
**Project → Settings → Environment Variables** and redeploy.

Workshop accounts use the app's email/password sign-in and registration UI backed by Supabase Auth. Enable the Email provider in **Authentication → Providers**, and add `https://planet-bloxd.vercel.app/**` to **Authentication → URL Configuration → Redirect URLs** for account confirmation and password reset links. Password sign-in itself returns directly to the Workshop.

## 3. Verify

```bash
curl https://planet-bloxd.vercel.app/api/supabase/health
# → { "ok": true, "configured": true, "project": "PlanetBloxd", ... }
```

The app works without Supabase too — Workshop data falls back to
the local `data/*.json` files when the database is empty or
unconfigured.
