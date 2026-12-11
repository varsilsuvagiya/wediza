-- Undo supabase/migrations/20261212000001_media_r2.sql. Safe at any time: the app does not need these columns in the Supabase storage layout.
-- Keep the data first if anything real was written:
--   pg_dump "$DIRECT_URL" --data-only --column-inserts --table=public.uploads > uploads-before-rollback.sql
drop index if exists public.uploads_deleted_idx;
drop index if exists public.uploads_pending_idx;
alter table public.uploads drop column if exists replaced_by;
alter table public.uploads drop column if exists deleted_at;
alter table public.uploads drop column if exists sha256;
alter table public.uploads drop column if exists status;
alter table public.weddings drop column if exists media_epoch;
