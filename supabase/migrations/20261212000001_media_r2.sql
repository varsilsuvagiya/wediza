-- Media on Cloudflare R2 (docs/MEDIA_R2_ARCHITECTURE.md). ADDITIVE ONLY: new nullable/defaulted columns, nothing rewritten.
-- Rollback: supabase/rollback/20261212000001_media_r2.down.sql

-- Bumped on every publish; part of every published object's key, so a republish can never be served from an older cache.
alter table public.weddings add column if not exists media_epoch integer not null default 0;

-- Direct browser uploads land as 'pending' and become 'ready' only after the server has read the real bytes.
alter table public.uploads add column if not exists status text not null default 'ready' check (status in ('pending', 'ready', 'rejected'));
alter table public.uploads add column if not exists sha256 text;
-- Soft delete: objects are removed by the daily job 30 days later.
alter table public.uploads add column if not exists deleted_at timestamptz;
alter table public.uploads add column if not exists replaced_by uuid;

create index if not exists uploads_pending_idx on public.uploads (created_at) where status = 'pending';
create index if not exists uploads_deleted_idx on public.uploads (deleted_at) where deleted_at is not null;
