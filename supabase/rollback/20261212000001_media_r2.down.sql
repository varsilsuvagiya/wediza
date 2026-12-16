-- Undo supabase/migrations/20261212000001_media_r2.sql. Safe at any time: the app does not need the column in the Supabase storage layout.
alter table public.weddings drop column if exists media_epoch;
