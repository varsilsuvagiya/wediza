-- Activity and error log. Written only by the server (direct Postgres connection, which bypasses RLS);
-- read only through the admin UI behind requireAdmin(). RLS on with no policies: the Supabase REST API
-- (anon / authenticated roles) can neither read nor write it.

create table public.activity_logs (
  id           bigint generated always as identity primary key,
  created_at   timestamptz not null default now(),
  level        text not null check (level in ('debug', 'info', 'warn', 'error')),
  event        text not null check (length(event) between 1 and 120),
  message      text,
  actor_type   text not null check (actor_type in ('admin', 'customer', 'guest', 'system')),
  actor_id     text,
  entity_type  text,
  entity_id    text,
  request_id   text,
  route        text,
  ip           text,          -- truncated (IPv4 /24, IPv6 /48), never the full address
  user_agent   text,
  duration_ms  integer,
  meta         jsonb not null default '{}'::jsonb,  -- already redacted by the app
  stack        text,
  digest       text
);

create index activity_logs_created_idx on public.activity_logs (created_at desc);
create index activity_logs_actor_idx   on public.activity_logs (actor_id, created_at desc);
create index activity_logs_entity_idx  on public.activity_logs (entity_type, entity_id, created_at desc);
create index activity_logs_level_idx   on public.activity_logs (level, created_at desc);
create index activity_logs_request_idx on public.activity_logs (request_id);

alter table public.activity_logs enable row level security;
revoke all on public.activity_logs from anon, authenticated;

-- Retention: info/debug 90 days, warn/error 1 year. Returns rows deleted.
create or replace function public.prune_activity_logs() returns bigint
language plpgsql security definer set search_path = public as $$
declare n bigint; m bigint;
begin
  delete from activity_logs where level in ('debug', 'info') and created_at < now() - interval '90 days';
  get diagnostics n = row_count;
  delete from activity_logs where level in ('warn', 'error') and created_at < now() - interval '1 year';
  get diagnostics m = row_count;
  return n + m;
end $$;
revoke all on function public.prune_activity_logs() from public, anon, authenticated;

-- Schedule with pg_cron when the extension is available (Supabase). The Vercel daily cron
-- (/api/cron/daily) also calls prune_activity_logs(), so retention works without pg_cron too.
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('prune-activity-logs', '17 3 * * *', 'select public.prune_activity_logs()');
  end if;
exception when others then
  raise notice 'pg_cron not scheduled: %', sqlerrm;
end $$;
