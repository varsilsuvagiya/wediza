-- Protection plan, step 3: shared rate counters, scraper scoring, IP block/allow lists, security events.
-- ADDITIVE ONLY: no existing table or function is changed. Rollback: supabase/rollback/20261211000001_security_step3.down.sql
-- Server-only, like activity_logs: RLS on with no policies and every privilege revoked from anon / authenticated,
-- so the Supabase REST API can neither read nor write any of it. The app uses its direct (service) connection after
-- its own owner check (admin actions) or inside the proxy guard.

-- ───────────── settings (single row) ─────────────
create table public.security_settings (
  id                   boolean primary key default true check (id),
  guard_enabled        boolean not null default true,
  pages_per_minute     int not null default 60   check (pages_per_minute     between 10 and 5000),
  distinct_per_minute  int not null default 15   check (distinct_per_minute  between 3 and 500),
  distinct_per_10min   int not null default 40   check (distinct_per_10min   between 5 and 2000),
  art_denied_per_10min int not null default 15   check (art_denied_per_10min between 3 and 500),
  throttle_score       int not null default 60   check (throttle_score       between 10 and 1000),
  block_score          int not null default 100  check (block_score          between 20 and 2000),
  block_minutes        int not null default 60   check (block_minutes        between 1 and 10080),
  event_retention_days int not null default 90   check (event_retention_days between 7 and 730),
  updated_at           timestamptz not null default now(),
  updated_by           uuid,
  check (block_score >= throttle_score)
);
insert into public.security_settings (id) values (true);

-- ───────────── shared counters ─────────────
create table public.rate_counters (
  key          text not null check (length(key) <= 200),
  window_start timestamptz not null,
  count        int not null default 0,
  primary key (key, window_start)
);
create index rate_counters_window_idx on public.rate_counters (window_start);

-- Distinct things (designs, wedding sites, preview links) one hashed IP has opened in a window.
create table public.scrape_seen (
  ip_hash      text not null,
  window_start timestamptz not null,
  item         text not null check (length(item) <= 120),
  primary key (ip_hash, window_start, item)
);
create index scrape_seen_window_idx on public.scrape_seen (window_start);

-- ───────────── block and allow lists ─────────────
create table public.ip_blocks (
  id          uuid primary key default gen_random_uuid(),
  ip          text not null check (length(ip) between 3 and 45),
  source      text not null check (source in ('auto', 'admin')),
  reason      text not null check (length(reason) between 1 and 300),
  score       int,
  created_by  uuid,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz,                 -- null = until an admin lifts it
  released_at timestamptz,
  released_by uuid
);
create unique index ip_blocks_active_ip on public.ip_blocks (ip) where released_at is null;
create index ip_blocks_created_idx on public.ip_blocks (created_at desc);

create table public.ip_allow (
  ip         text primary key check (length(ip) between 3 and 45),
  note       text check (length(note) <= 200),
  created_by uuid,
  created_at timestamptz not null default now()
);

-- ───────────── events (evidence + audit trail) ─────────────
create table public.security_events (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  type           text not null check (length(type) between 1 and 60),
  severity       text not null check (severity in ('info', 'low', 'medium', 'high')),
  request_id     text,
  ip             text,          -- full address: needed to block it; kept for event_retention_days only
  ip_hash        text,
  session_ref    text,
  endpoint       text,
  user_agent     text,
  design_key     text,
  reason         text,
  action         text,
  score          int,
  meta           jsonb not null default '{}'::jsonb,
  false_positive boolean not null default false,
  reviewed_by    uuid,
  reviewed_at    timestamptz
);
create index security_events_created_idx on public.security_events (created_at desc);
create index security_events_type_idx    on public.security_events (type, created_at desc);
create index security_events_ip_idx      on public.security_events (ip, created_at desc);
create index security_events_design_idx  on public.security_events (design_key, created_at desc) where design_key is not null;

-- ───────────── RLS: on, no policies, nothing for the REST roles ─────────────
alter table public.security_settings enable row level security;
alter table public.rate_counters     enable row level security;
alter table public.scrape_seen       enable row level security;
alter table public.ip_blocks         enable row level security;
alter table public.ip_allow          enable row level security;
alter table public.security_events   enable row level security;
revoke all on public.security_settings, public.rate_counters, public.scrape_seen, public.ip_blocks, public.ip_allow, public.security_events from anon, authenticated;

-- ───────────── functions (service role only) ─────────────
create or replace function public.security_sweep() returns void
language sql security definer set search_path = public as $$
  delete from rate_counters where window_start < now() - interval '3 hours';
  delete from scrape_seen   where window_start < now() - interval '3 hours';
$$;

-- Fixed-window counter shared by every server instance. Returns the new count and when the window ends.
create or replace function public.rate_hit(p_key text, p_window_seconds int, p_inc int default 1, p_now timestamptz default null)
returns table (hits int, reset_at timestamptz)
language plpgsql security definer set search_path = public as $$
declare t timestamptz := coalesce(p_now, now()); w timestamptz; n int;
begin
  if p_window_seconds < 1 or p_window_seconds > 86400 then raise exception 'bad window'; end if;
  w := to_timestamp(floor(extract(epoch from t) / p_window_seconds) * p_window_seconds);
  insert into rate_counters as r (key, window_start, count) values (left(p_key, 200), w, greatest(coalesce(p_inc, 0), 0))
    on conflict (key, window_start) do update set count = r.count + greatest(coalesce(p_inc, 0), 0)
    returning r.count into n;
  if random() < 0.005 then perform security_sweep(); end if;
  return query select n, w + make_interval(secs => p_window_seconds);
end $$;

-- True the first time a named signal trips in a window, so points are added once per window, not per request.
create or replace function public.signal_once(p_key text, p_window timestamptz) returns boolean
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  insert into rate_counters (key, window_start, count) values (left(p_key, 200), p_window, 1) on conflict do nothing;
  get diagnostics n = row_count;
  return n = 1;
end $$;

-- One round trip per guarded request: count the request, note the item opened, add points for newly tripped signals,
-- return the current counts and the IP's score for this 10-minute window.
--   +40 over the per-minute request limit, +60 more at 3x the limit,
--   +40 too many distinct items in a minute, +60 too many in 10 minutes,
--   + p_extra_points on every call (a scripted client is guilty each time),
--   + p_weak_points once per 10 minutes (weak hints such as missing browser headers must never add up request by request).
create or replace function public.guard_hit(
  p_ip_hash text, p_item text, p_pages_limit int, p_distinct_min int, p_distinct_10m int,
  p_extra_points int default 0, p_weak_points int default 0, p_now timestamptz default null
) returns table (pages int, distinct_min int, distinct_10m int, score int)
language plpgsql security definer set search_path = public as $$
declare
  t    timestamptz := coalesce(p_now, now());
  w60  timestamptz := to_timestamp(floor(extract(epoch from t) / 60) * 60);
  w600 timestamptz := to_timestamp(floor(extract(epoch from t) / 600) * 600);
  c_pages int; c_dmin int := 0; c_d10 int := 0; s int;
  pts  int := greatest(coalesce(p_extra_points, 0), 0);
begin
  insert into rate_counters as r (key, window_start, count) values ('pages:' || p_ip_hash, w60, 1)
    on conflict (key, window_start) do update set count = r.count + 1
    returning r.count into c_pages;

  if p_item is not null then
    insert into scrape_seen (ip_hash, window_start, item) values (p_ip_hash, w60,  left(p_item, 120)) on conflict do nothing;
    insert into scrape_seen (ip_hash, window_start, item) values (p_ip_hash, w600, left(p_item, 120)) on conflict do nothing;
    select count(*)::int into c_dmin from scrape_seen where ip_hash = p_ip_hash and window_start = w60;
    select count(*)::int into c_d10  from scrape_seen where ip_hash = p_ip_hash and window_start = w600;
  end if;

  if coalesce(p_weak_points, 0) > 0 and signal_once('weak:' || p_ip_hash, w600) then pts := pts + p_weak_points; end if;
  if c_pages > p_pages_limit     and signal_once('over:'  || p_ip_hash, w60)  then pts := pts + 40; end if;
  if c_pages > p_pages_limit * 3 and signal_once('burst:' || p_ip_hash, w60)  then pts := pts + 60; end if;
  if c_dmin  > p_distinct_min    and signal_once('dmin:'  || p_ip_hash, w60)  then pts := pts + 40; end if;
  if c_d10   > p_distinct_10m    and signal_once('d10:'   || p_ip_hash, w600) then pts := pts + 60; end if;

  insert into rate_counters as r (key, window_start, count) values ('score:' || p_ip_hash, w600, pts)
    on conflict (key, window_start) do update set count = r.count + pts
    returning r.count into s;

  if random() < 0.005 then perform security_sweep(); end if;
  return query select c_pages, c_dmin, c_d10, s;
end $$;

-- Block an address (auto = scorer, admin = owner). An allow-listed address is never auto-blocked.
-- Returns the block id, or null when nothing was blocked. An existing active block is only ever extended.
create or replace function public.block_ip(p_ip text, p_source text, p_reason text, p_minutes int, p_score int default null, p_by uuid default null)
returns uuid
language plpgsql security definer set search_path = public as $$
declare v uuid; exp timestamptz;
begin
  if p_source = 'auto' and exists (select 1 from ip_allow where ip = p_ip) then return null; end if;
  exp := case when p_minutes is null then null else now() + make_interval(mins => p_minutes) end;
  update ip_blocks set released_at = now() where ip = p_ip and released_at is null and expires_at is not null and expires_at <= now();
  insert into ip_blocks (ip, source, reason, score, created_by, expires_at)
    values (p_ip, p_source, left(p_reason, 300), p_score, p_by, exp)
    on conflict (ip) where released_at is null do update
      set expires_at = case when ip_blocks.expires_at is null or excluded.expires_at is null then null
                            else greatest(ip_blocks.expires_at, excluded.expires_at) end
    returning id into v;
  return v;
end $$;

-- Retention. Returns rows deleted. Called by the daily cron (/api/cron/daily).
create or replace function public.security_prune() returns bigint
language plpgsql security definer set search_path = public as $$
declare n bigint := 0; m bigint; days int;
begin
  select event_retention_days into days from security_settings where id;
  delete from security_events where created_at < now() - make_interval(days => coalesce(days, 90));
  get diagnostics m = row_count; n := n + m;
  delete from rate_counters where window_start < now() - interval '3 hours';
  get diagnostics m = row_count; n := n + m;
  delete from scrape_seen where window_start < now() - interval '3 hours';
  get diagnostics m = row_count; n := n + m;
  delete from ip_blocks where released_at < now() - interval '30 days'
     or (expires_at is not null and expires_at < now() - interval '30 days');
  get diagnostics m = row_count; n := n + m;
  return n;
end $$;

revoke all on function public.security_sweep() from public, anon, authenticated;
revoke all on function public.rate_hit(text, int, int, timestamptz) from public, anon, authenticated;
revoke all on function public.signal_once(text, timestamptz) from public, anon, authenticated;
revoke all on function public.guard_hit(text, text, int, int, int, int, int, timestamptz) from public, anon, authenticated;
revoke all on function public.block_ip(text, text, text, int, int, uuid) from public, anon, authenticated;
revoke all on function public.security_prune() from public, anon, authenticated;
