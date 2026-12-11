-- Undo supabase/migrations/20261211000001_security_step3.sql. Nothing else depends on these objects.
-- BEFORE running it on a database that holds real data, keep the evidence:
--   pg_dump "$DIRECT_URL" --data-only --table=public.security_events --table=public.ip_blocks --table=public.ip_allow --table=public.security_settings > security-step3-backup.sql
-- The app falls back to its in-memory limiter when these functions are missing, so rolling back is safe at any time.
drop function if exists public.security_prune();
drop function if exists public.block_ip(text, text, text, int, int, uuid);
drop function if exists public.guard_hit(text, text, int, int, int, int, int, timestamptz);
drop function if exists public.signal_once(text, timestamptz);
drop function if exists public.rate_hit(text, int, int, timestamptz);
drop function if exists public.security_sweep();
drop table if exists public.security_events;
drop table if exists public.ip_allow;
drop table if exists public.ip_blocks;
drop table if exists public.scrape_seen;
drop table if exists public.rate_counters;
drop table if exists public.security_settings;
