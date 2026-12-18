-- Shared music library: MP3s the admin picks from when building a wedding site.
-- Files live in the private bucket under music-library/. Choosing one copies it into the project.
-- Server-only table: RLS on, no policies (service role / direct connection only).
create table if not exists public.music_tracks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  path text not null unique check (path ~ '^music-library/[0-9a-f-]{36}\.mp3$'),
  created_by uuid,
  created_at timestamptz not null default now()
);
alter table public.music_tracks enable row level security;
