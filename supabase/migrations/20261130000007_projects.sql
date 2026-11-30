-- Status changes with an optional note, recorded in wedding_status_history by the trigger.

create or replace function public.log_wedding_status()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.status_changed_at := now();
  insert into public.wedding_status_history (wedding_id, from_status, to_status, changed_by, note)
  values (new.id, old.status, new.status, auth.uid(), nullif(current_setting('wediza.status_note', true), ''));
  return new;
end $$;

-- SECURITY INVOKER: RLS applies (admin only).
create or replace function public.set_wedding_status(p_wedding_id uuid, p_status public.wedding_status, p_note text default null)
returns void
language plpgsql security invoker set search_path = public
as $$
begin
  perform set_config('wediza.status_note', coalesce(left(p_note, 1000), ''), true);
  update weddings set status = p_status where id = p_wedding_id and deleted_at is null;
  if not found then raise exception 'project not found'; end if;
  perform set_config('wediza.status_note', '', true);
end $$;

revoke all on function public.set_wedding_status(uuid, public.wedding_status, text) from public, anon;
grant execute on function public.set_wedding_status(uuid, public.wedding_status, text) to authenticated;

create index wedding_events_starts_idx on public.wedding_events (starts_at);
create index weddings_deadline_idx on public.weddings (delivery_deadline) where deleted_at is null;
