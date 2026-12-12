-- PlanetBloxd — optional seed data for local / staging projects.
-- Run after 001_planetbloxd_init.sql. Safe to re-run (upserts by title+type).

insert into public.workshop_assets (type, title, author, description, tags, is_ai)
values
  ('texture', 'PlanetBloxd Starter Pack', 'PlanetBloxd Team',
   'A clean starter texture pack for new Bloxd.io worlds.', '{starter, clean}', false),
  ('schematic', 'Orbit Station Schematic', 'PlanetBloxd Team',
   'A compact space-station build. Import and place anywhere.',
   '{space, build}', false),
  ('script', 'Welcome Script', 'PlanetBloxd Team',
   'Greets players when they join your world.', '{script, welcome}', false)
on conflict (type, title) do nothing;
