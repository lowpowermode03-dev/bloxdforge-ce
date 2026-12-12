-- Add community publishing for Workshop shader ZIPs and file uploads.
-- Safe to rerun in Supabase SQL Editor.

-- Expand the existing catalogue types without assuming the generated
-- constraint name (important for existing installations).
do $$
declare
  constraint_name text;
begin
  for constraint_name in
    select c.conname
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = 'workshop_assets'
      and c.contype = 'c'
      and pg_get_constraintdef(c.oid) ilike '%type%'
      and pg_get_constraintdef(c.oid) ilike '%schematic%'
  loop
    execute format('alter table public.workshop_assets drop constraint %I', constraint_name);
  end loop;
end $$;

alter table public.workshop_assets
  add constraint workshop_assets_type_check
  check (type in ('schematic', 'texture', 'script', 'shader'));

-- Public download URLs, owner-only uploads/updates/deletes. Each object is
-- stored below a folder named with its authenticated user's UUID.
insert into storage.buckets (id, name, public, file_size_limit)
values ('workshop-assets', 'workshop-assets', true, 52428800)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit;

drop policy if exists "workshop_assets_files_public_read" on storage.objects;
create policy "workshop_assets_files_public_read"
  on storage.objects for select
  using (bucket_id = 'workshop-assets');

drop policy if exists "workshop_assets_files_insert_own" on storage.objects;
create policy "workshop_assets_files_insert_own"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'workshop-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "workshop_assets_files_update_own" on storage.objects;
create policy "workshop_assets_files_update_own"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'workshop-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'workshop-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "workshop_assets_files_delete_own" on storage.objects;
create policy "workshop_assets_files_delete_own"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'workshop-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

grant select on public.workshop_assets to anon, authenticated;
grant insert, update, delete on public.workshop_assets to authenticated;
grant select on storage.objects to anon, authenticated;
grant insert, update, delete on storage.objects to authenticated;
