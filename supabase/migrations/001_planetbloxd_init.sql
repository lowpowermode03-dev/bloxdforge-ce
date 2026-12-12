-- PlanetBloxd — initial schema
-- Project: PlanetBloxd (ref rubkszgqpjjlsbadoxur)
-- Run in: Supabase Dashboard → SQL Editor → New query → Run
-- (or `supabase db push` with the linked project)
--
-- Design notes:
--  * PlanetBloxd is public-first: anyone can browse the Workshop.
--  * RLS is enabled on every table. Public SELECT for catalogue data,
--    authenticated INSERT/UPDATE for user content, service-role for admin.
--  * The app also works without Supabase (local JSON fallback), so
--    these tables are additive — nothing breaks if they are empty.

-- ---------------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------------
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- profiles — one row per auth user (created by trigger on signup)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique not null,
  display_name text,
  avatar_url text,
  bio text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- workshop_assets — schematics, texture packs and scripts
-- ---------------------------------------------------------------------------
create table if not exists public.workshop_assets (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('schematic', 'texture', 'script')),
  title text not null,
  author text not null default 'Unknown',
  description text,
  file_url text,
  image_url text,
  content text,
  tags text[] not null default '{}',
  is_ai boolean not null default false,
  download_count integer not null default 0,
  owner_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint workshop_assets_type_title_unique unique (type, title)
);

create index if not exists workshop_assets_type_idx
  on public.workshop_assets (type);
create index if not exists workshop_assets_created_idx
  on public.workshop_assets (created_at desc);
create index if not exists workshop_assets_tags_idx
  on public.workshop_assets using gin (tags);

-- ---------------------------------------------------------------------------
-- asset_downloads — lightweight download counter / analytics
-- ---------------------------------------------------------------------------
create table if not exists public.asset_downloads (
  id bigint generated always as identity primary key,
  asset_id uuid not null references public.workshop_assets (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- feedback — public feedback & support submissions
-- ---------------------------------------------------------------------------
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  name text,
  email text,
  category text not null default 'general'
    check (category in ('general', 'bug', 'feature', 'support', 'other')),
  message text not null,
  status text not null default 'open'
    check (status in ('open', 'in_progress', 'resolved')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists workshop_assets_set_updated_at on public.workshop_assets;
create trigger workshop_assets_set_updated_at
  before update on public.workshop_assets
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Auto-create a profile on signup
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'username', 'user_' || substr(new.id::text, 1, 8)),
    coalesce(new.raw_user_meta_data ->> 'display_name', new.email)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.workshop_assets enable row level security;
alter table public.asset_downloads enable row level security;
alter table public.feedback enable row level security;

-- profiles: public read, owners can edit their own
drop policy if exists "profiles_select_public" on public.profiles;
create policy "profiles_select_public" on public.profiles
  for select using (true);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

-- workshop_assets: public read, authenticated insert, owner update/delete
drop policy if exists "workshop_select_public" on public.workshop_assets;
create policy "workshop_select_public" on public.workshop_assets
  for select using (true);

drop policy if exists "workshop_insert_auth" on public.workshop_assets;
create policy "workshop_insert_auth" on public.workshop_assets
  for insert to authenticated with check (owner_id = auth.uid());

drop policy if exists "workshop_update_own" on public.workshop_assets;
create policy "workshop_update_own" on public.workshop_assets
  for update to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists "workshop_delete_own" on public.workshop_assets;
create policy "workshop_delete_own" on public.workshop_assets
  for delete to authenticated using (owner_id = auth.uid());

-- asset_downloads: anyone can log a download, only owners/admins read
drop policy if exists "downloads_insert_public" on public.asset_downloads;
create policy "downloads_insert_public" on public.asset_downloads
  for insert with check (true);

drop policy if exists "downloads_select_own" on public.asset_downloads;
create policy "downloads_select_own" on public.asset_downloads
  for select to authenticated
  using (exists (
    select 1 from public.workshop_assets a
    where a.id = asset_id and a.owner_id = auth.uid()
  ));

-- feedback: anyone can submit, only authenticated can read (admin via service role)
drop policy if exists "feedback_insert_public" on public.feedback;
create policy "feedback_insert_public" on public.feedback
  for insert with check (true);

drop policy if exists "feedback_select_auth" on public.feedback;
create policy "feedback_select_auth" on public.feedback
  for select to authenticated using (true);

-- Explicit API grants: RLS policies control which rows each role can see;
-- SQL grants are also required for PostgREST to expose the tables.
grant usage on schema public to anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant select on public.workshop_assets to anon, authenticated;
grant insert, update, delete on public.workshop_assets to authenticated;
grant insert on public.asset_downloads to anon, authenticated;
grant select on public.asset_downloads to authenticated;
grant usage, select on sequence public.asset_downloads_id_seq to anon, authenticated;
grant insert on public.feedback to anon, authenticated;
grant select on public.feedback to authenticated;

-- ---------------------------------------------------------------------------
-- Storage buckets (optional — create via Dashboard → Storage if the
-- `storage` schema is unavailable in your region)
-- ---------------------------------------------------------------------------
-- insert into storage.buckets (id, name, public)
-- values ('workshop-assets', 'workshop-assets', true)
-- on conflict (id) do nothing;
