-- Generated: 2026-05-07
-- Source: docs/supabase.md
--
-- Notes:
-- - This project currently uses permissive anonymous RLS policies for personal use.
-- - If you add Supabase Auth later, replace policies with per-user rules.

begin;

-- 1) Core tables

create table if not exists public.clothes (
  id text primary key,
  name text not null,
  images jsonb default '[]'::jsonb,
  category text not null,
  brand text default '',
  "purchaseDate" text default '',
  "purchasePrice" numeric default 0,
  "purchaseChannel" text default '',
  color text default '',
  size text default '',
  materials jsonb default '[]'::jsonb,
  seasons jsonb default '[]'::jsonb,
  thickness text default '',
  "storageLocation" text default '',
  "washRequirement" text default '',
  notes text default '',
  status text default 'active',
  "createdAt" text not null,
  "updatedAt" text not null
);

create table if not exists public."washBatches" (
  id text primary key,
  "clothesIds" jsonb default '[]'::jsonb,
  "washDate" text not null,
  "washMethod" text not null,
  "waterTemperature" text default '',
  "usedFabricSoftener" boolean default false,
  dried boolean default false,
  notes text default '',
  "createdAt" text not null,
  "updatedAt" text not null
);

create table if not exists public.dictionaries (
  id text primary key,
  items jsonb default '[]'::jsonb,
  "createdAt" text not null,
  "updatedAt" text not null
);

-- 2) Outfits tables (V1.2)

create table if not exists public.outfits (
  id text primary key,
  "clothesIds" jsonb default '[]'::jsonb,
  date text not null,
  weather jsonb default null,
  scene text default '',
  image text default '',
  notes text default '',
  "createdAt" text not null,
  "updatedAt" text not null
);

create table if not exists public."outfitSets" (
  id text primary key,
  name text not null,
  "clothesIds" jsonb default '[]'::jsonb,
  scene text default '',
  "seasonTags" jsonb default '[]'::jsonb,
  "minTemp" numeric,
  "maxTemp" numeric,
  "createdAt" text not null,
  "updatedAt" text not null
);

-- 3) RLS (permissive anon access; personal use)

alter table public.clothes enable row level security;
alter table public."washBatches" enable row level security;
alter table public.dictionaries enable row level security;
alter table public.outfits enable row level security;
alter table public."outfitSets" enable row level security;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public' and tablename = 'clothes' and policyname = 'anon_all_clothes'
  ) then
    create policy "anon_all_clothes" on public.clothes for all using (true);
  end if;

  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public' and tablename = 'washBatches' and policyname = 'anon_all_washBatches'
  ) then
    create policy "anon_all_washBatches" on public."washBatches" for all using (true);
  end if;

  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public' and tablename = 'dictionaries' and policyname = 'anon_all_dictionaries'
  ) then
    create policy "anon_all_dictionaries" on public.dictionaries for all using (true);
  end if;

  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public' and tablename = 'outfits' and policyname = 'anon_all_outfits'
  ) then
    create policy "anon_all_outfits" on public.outfits for all using (true);
  end if;

  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public' and tablename = 'outfitSets' and policyname = 'anon_all_outfitSets'
  ) then
    create policy "anon_all_outfitSets" on public."outfitSets" for all using (true);
  end if;
end $$;

-- 4) Storage policies (bucket: clothes-images)
-- Bucket creation is typically done in Dashboard. Policies below allow anonymous insert/delete.
-- NOTE: For upsert / overwrite, you may also need SELECT/UPDATE policies depending on client behavior.

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'anon_insert_clothes_images'
  ) then
    create policy "anon_insert_clothes_images"
    on storage.objects for insert
    with check (bucket_id = 'clothes-images');
  end if;

  if not exists (
    select 1
    from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'anon_delete_clothes_images'
  ) then
    create policy "anon_delete_clothes_images"
    on storage.objects for delete
    using (bucket_id = 'clothes-images');
  end if;
end $$;

commit;

