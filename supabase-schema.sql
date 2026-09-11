-- KalaSetu production persistence schema
-- Run this once in Supabase SQL Editor.

create table if not exists public.kalaa_records (
  collection_name text not null,
  id text not null,
  data jsonb not null,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (collection_name, id)
);

create index if not exists kalaa_records_collection_sort_idx
  on public.kalaa_records (collection_name, sort_order, id);

create table if not exists public.kalaa_sessions (
  id text primary key,
  user_id text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists kalaa_sessions_user_idx
  on public.kalaa_sessions (user_id);
create index if not exists kalaa_sessions_expiry_idx
  on public.kalaa_sessions (expires_at);

-- The Node server uses the Supabase service-role key, so these tables do not
-- need public/anon write access. Keep RLS enabled if desired for defense in depth.
alter table public.kalaa_records enable row level security;
alter table public.kalaa_sessions enable row level security;

-- Public product/profile/review images are stored in this bucket.
insert into storage.buckets (id, name, public)
values ('kalaa-images', 'kalaa-images', true)
on conflict (id) do update set public = excluded.public;

-- Anyone can read public KalaSetu images. Upload/delete is performed only by
-- the server with the service-role key.
drop policy if exists "Kalaa public image read" on storage.objects;
create policy "Kalaa public image read"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'kalaa-images');
