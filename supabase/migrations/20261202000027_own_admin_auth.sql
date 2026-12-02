-- Admin authentication moves from Supabase Auth into our own tables.
-- admin_users keeps its user_id values (the old auth.users ids), so every actor column
-- (changed_by, created_by, recorded_by, audit_logs.actor_id) keeps pointing at the same admin.

-- ── credentials on admin_users ─────────────────────────────────────────
alter table public.admin_users
  add column email text,
  add column password_hash text,          -- scrypt$<salt>$<hash>, written by the app
  add column legacy_password_hash text,   -- bcrypt copied from auth.users; cleared on first login
  add column password_changed_at timestamptz;

-- Copy email and the existing bcrypt hash so current admins can sign in with their old password.
do $$
begin
  if exists (select 1 from information_schema.tables where table_schema = 'auth' and table_name = 'users') then
    update public.admin_users a
       set email = lower(u.email),
           legacy_password_hash = u.encrypted_password
      from auth.users u
     where u.id = a.user_id;
  end if;
end $$;

delete from public.admin_users where email is null; -- orphaned rows without a login
alter table public.admin_users alter column email set not null;
alter table public.admin_users add constraint admin_users_email_lower check (email = lower(email));
create unique index admin_users_email_key on public.admin_users (email);

-- Detach from auth.users; new admins get their own id.
alter table public.admin_users drop constraint if exists admin_users_user_id_fkey;
alter table public.admin_users alter column user_id set default gen_random_uuid();

-- Actor columns now reference admin_users(user_id) instead of auth.users(id).
alter table public.wedding_status_history drop constraint if exists wedding_status_history_changed_by_fkey;
update public.wedding_status_history h set changed_by = null
 where changed_by is not null and not exists (select 1 from public.admin_users a where a.user_id = h.changed_by);
alter table public.wedding_status_history
  add constraint wedding_status_history_changed_by_fkey foreign key (changed_by) references public.admin_users (user_id) on delete set null;

alter table public.customization_configs drop constraint if exists customization_configs_created_by_fkey;
update public.customization_configs c set created_by = null
 where created_by is not null and not exists (select 1 from public.admin_users a where a.user_id = c.created_by);
alter table public.customization_configs
  add constraint customization_configs_created_by_fkey foreign key (created_by) references public.admin_users (user_id) on delete set null;

alter table public.payments drop constraint if exists payments_recorded_by_fkey;
update public.payments p set recorded_by = null
 where recorded_by is not null and not exists (select 1 from public.admin_users a where a.user_id = p.recorded_by);
alter table public.payments
  add constraint payments_recorded_by_fkey foreign key (recorded_by) references public.admin_users (user_id) on delete set null;

-- ── sessions ───────────────────────────────────────────────────────────
-- The cookie holds a random token; only its SHA-256 hash is stored.
create table public.admin_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.admin_users (user_id) on delete cascade,
  token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  expires_at timestamptz not null,
  last_seen_at timestamptz not null default now(),
  ip inet,
  user_agent text check (user_agent is null or length(user_agent) <= 500),
  created_at timestamptz not null default now()
);
create index admin_sessions_user_idx on public.admin_sessions (user_id);
create index admin_sessions_expires_idx on public.admin_sessions (expires_at);
-- Server-only table: RLS on with no policies, so only the service role can touch it.
alter table public.admin_sessions enable row level security;
revoke all on public.admin_sessions from anon, authenticated;

-- ── legacy bcrypt check (pgcrypto) ────────────────────────────────────
-- Verifies a password against the bcrypt hash copied from Supabase Auth. Service role only.
create or replace function public.verify_legacy_admin_password(p_user_id uuid, p_password text)
returns boolean
language sql stable security definer set search_path = public, extensions
as $$
  select coalesce(
    (select legacy_password_hash = crypt(p_password, legacy_password_hash)
       from public.admin_users
      where user_id = p_user_id and legacy_password_hash is not null),
    false);
$$;
revoke all on function public.verify_legacy_admin_password(uuid, text) from public, anon, authenticated;
grant execute on function public.verify_legacy_admin_password(uuid, text) to service_role;

-- ── status history actor without auth.uid() ───────────────────────────
-- The app passes the admin id; set_wedding_status stores it in a transaction-local setting.
create or replace function public.current_actor()
returns uuid language sql stable set search_path = public as $$
  select nullif(current_setting('wediza.actor', true), '')::uuid;
$$;

create or replace function public.log_wedding_status()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.status_changed_at := now();
  insert into public.wedding_status_history (wedding_id, from_status, to_status, changed_by, note)
  values (new.id, old.status, new.status, public.current_actor(), nullif(current_setting('wediza.status_note', true), ''));
  return new;
end $$;

create or replace function public.log_wedding_status_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.wedding_status_history (wedding_id, from_status, to_status, changed_by)
  values (new.id, null, new.status, public.current_actor());
  return null;
end $$;

drop function if exists public.set_wedding_status(uuid, public.wedding_status, text);
create function public.set_wedding_status(p_wedding_id uuid, p_status public.wedding_status, p_note text default null, p_actor uuid default null)
returns void
language plpgsql security invoker set search_path = public
as $$
begin
  perform set_config('wediza.actor', coalesce(p_actor::text, ''), true);
  perform set_config('wediza.status_note', coalesce(left(p_note, 1000), ''), true);
  update weddings set status = p_status where id = p_wedding_id and deleted_at is null;
  if not found then raise exception 'project not found'; end if;
  perform set_config('wediza.status_note', '', true);
end $$;
revoke all on function public.set_wedding_status(uuid, public.wedding_status, text, uuid) from public, anon, authenticated;
grant execute on function public.set_wedding_status(uuid, public.wedding_status, text, uuid) to service_role;

-- The app now reaches the database only through the service role (after its own admin check).
grant execute on function public.convert_inquiry_to_wedding(uuid, jsonb, jsonb) to service_role;
grant execute on function public.admin_dashboard_stats() to service_role;
grant select on public.order_balances to service_role;
