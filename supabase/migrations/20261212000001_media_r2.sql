-- Media on Cloudflare R2 (docs/MEDIA_R2_ARCHITECTURE.md). ADDITIVE ONLY: new nullable/defaulted columns, nothing rewritten.
-- Rollback: supabase/rollback/20261212000001_media_r2.down.sql

-- Bumped on every publish; part of every published object's key, so a republish can never be served from an older cache.
alter table public.weddings add column if not exists media_epoch integer not null default 0;

-- Soft delete: the file stays for 30 days, then the daily job removes the object and the row.
alter table public.uploads add column if not exists deleted_at timestamptz;
alter table public.uploads add column if not exists replaced_by uuid;

create index if not exists uploads_deleted_idx on public.uploads (deleted_at) where deleted_at is not null;
