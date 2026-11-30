-- Convert a submitted inquiry form into a wedding project, atomically.
-- SECURITY INVOKER: RLS applies, so only the admin can run it.
-- p_wedding: columns for public.weddings (mapped from the submission in application code).
-- p_events:  array of wedding_events rows.

create or replace function public.convert_inquiry_to_wedding(p_form_id uuid, p_wedding jsonb, p_events jsonb)
returns uuid
language plpgsql security invoker set search_path = public
as $$
declare
  v_form record;
  v_wedding_id uuid;
begin
  select id, customer_id, status, wedding_id into v_form
  from inquiry_forms where id = p_form_id for update;

  if not found then raise exception 'form not found'; end if;
  if v_form.status <> 'submitted' then raise exception 'form is not submitted (status %)', v_form.status; end if;

  if v_form.wedding_id is not null then
    v_wedding_id := v_form.wedding_id;
    update weddings set
      bride_name = p_wedding->>'bride_name',
      groom_name = p_wedding->>'groom_name',
      wedding_date = nullif(p_wedding->>'wedding_date', '')::date,
      city = p_wedding->>'city',
      languages = coalesce((select array_agg(x) from jsonb_array_elements_text(p_wedding->'languages') x), '{en}'),
      primary_language = coalesce(p_wedding->>'primary_language', 'en'),
      content = coalesce(p_wedding->'content', '{}'::jsonb),
      status = case when status in ('new_inquiry', 'form_sent', 'details_received') then 'requirements_review' else status end
    where id = v_wedding_id;
    delete from wedding_events where wedding_id = v_wedding_id;
  else
    insert into weddings (customer_id, bride_name, groom_name, wedding_date, city, languages, primary_language, content, status)
    values (
      v_form.customer_id,
      p_wedding->>'bride_name',
      p_wedding->>'groom_name',
      nullif(p_wedding->>'wedding_date', '')::date,
      p_wedding->>'city',
      coalesce((select array_agg(x) from jsonb_array_elements_text(p_wedding->'languages') x), '{en}'),
      coalesce(p_wedding->>'primary_language', 'en'),
      coalesce(p_wedding->'content', '{}'::jsonb),
      'requirements_review'
    )
    returning id into v_wedding_id;
  end if;

  insert into wedding_events (wedding_id, kind, name, starts_at, ends_at, venue_name, address, maps_url, description, dress_code, sort_order)
  select
    v_wedding_id,
    (e->>'kind')::event_kind,
    coalesce(e->'name', '{}'::jsonb),
    nullif(e->>'starts_at', '')::timestamptz,
    nullif(e->>'ends_at', '')::timestamptz,
    nullif(e->>'venue_name', ''),
    nullif(e->>'address', ''),
    nullif(e->>'maps_url', ''),
    coalesce(e->'description', '{}'::jsonb),
    nullif(e->>'dress_code', ''),
    (ord - 1)::int
  from jsonb_array_elements(coalesce(p_events, '[]'::jsonb)) with ordinality as t(e, ord);

  update uploads set wedding_id = v_wedding_id where inquiry_form_id = p_form_id;
  update inquiry_forms set status = 'locked', wedding_id = v_wedding_id where id = p_form_id;

  return v_wedding_id;
end $$;

revoke all on function public.convert_inquiry_to_wedding(uuid, jsonb, jsonb) from public, anon;
grant execute on function public.convert_inquiry_to_wedding(uuid, jsonb, jsonb) to authenticated;
