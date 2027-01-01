-- Occasions: what an invitation is for (wedding, engagement, baby shower, ...), managed at /admin/occasions.
-- Additive only. Every existing project, form, design and package becomes 'wedding', so nothing changes for them.
-- New occasions start as drafts: they can be used once the admin assigns at least one design and activates them.
create table public.occasions (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name jsonb not null,        -- { en, gu, hi }
  people jsonb not null,      -- 1-2 labels; the first name is stored in groom_name, the second in bride_name
  date_label jsonb not null,
  functions jsonb not null default '[]'::jsonb, -- suggested functions; empty = built-in list for the wedding, free text for others
  hidden_fields text[] not null default '{}',   -- customer form fields switched off by default
  kankotri boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'active', 'archived')),
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (jsonb_array_length(people) between 1 and 2)
);
create trigger occasions_updated_at before update on public.occasions for each row execute function public.set_updated_at();
-- Server-only table: RLS on, no policies.
alter table public.occasions enable row level security;
revoke all on public.occasions from anon, authenticated;

insert into public.occasions (slug, name, people, date_label, functions, hidden_fields, kankotri, status, sort_order) values
  ('wedding', '{"en": "Wedding", "gu": "લગ્ન", "hi": "विवाह"}', '[{"en": "Groom", "gu": "વર", "hi": "वर"}, {"en": "Bride", "gu": "કન્યા", "hi": "वधू"}]', '{"en": "Wedding date", "gu": "લગ્ન તારીખ", "hi": "विवाह तिथि"}', '[]', '{}', true, 'active', 10),
  ('engagement', '{"en": "Engagement", "gu": "સગાઈ", "hi": "सगाई"}', '[{"en": "Groom-to-be", "gu": "વર", "hi": "वर"}, {"en": "Bride-to-be", "gu": "કન્યા", "hi": "वधू"}]', '{"en": "Engagement date", "gu": "સગાઈની તારીખ", "hi": "सगाई की तिथि"}', '[{"en": "Ring ceremony", "gu": "રિંગ સેરેમની", "hi": "रिंग सेरेमनी"}, {"en": "Gol dhana", "gu": "ગોળ ધાણા", "hi": "गोल धना"}, {"en": "Dinner", "gu": "ભોજન સમારંભ", "hi": "भोज"}]', '{}', false, 'draft', 20),
  ('baby-shower', '{"en": "Baby shower", "gu": "શ્રીમંત", "hi": "गोद भराई"}', '[{"en": "Mother-to-be", "gu": "ભાવિ માતા", "hi": "होने वाली माँ"}, {"en": "Father-to-be", "gu": "ભાવિ પિતા", "hi": "होने वाले पिता"}]', '{"en": "Baby shower date", "gu": "શ્રીમંતની તારીખ", "hi": "गोद भराई की तिथि"}', '[{"en": "Baby shower ceremony", "gu": "શ્રીમંત વિધિ", "hi": "गोद भराई रस्म"}, {"en": "Lunch", "gu": "ભોજન", "hi": "भोजन"}]', '{groom_parents,bride_parents}', false, 'draft', 30),
  ('naming-ceremony', '{"en": "Naming ceremony", "gu": "નામકરણ", "hi": "नामकरण"}', '[{"en": "Baby", "gu": "બાળક", "hi": "शिशु"}]', '{"en": "Date", "gu": "તારીખ", "hi": "तिथि"}', '[{"en": "Naming ceremony", "gu": "નામકરણ વિધિ", "hi": "नामकरण संस्कार"}, {"en": "Lunch", "gu": "ભોજન", "hi": "भोजन"}]', '{}', false, 'draft', 40),
  ('birthday', '{"en": "Birthday", "gu": "જન્મદિવસ", "hi": "जन्मदिन"}', '[{"en": "Birthday person", "gu": "જેમનો જન્મદિવસ છે", "hi": "जिनका जन्मदिन है"}]', '{"en": "Birthday date", "gu": "જન્મદિવસની તારીખ", "hi": "जन्मदिन की तिथि"}', '[{"en": "Cake cutting", "gu": "કેક કટિંગ", "hi": "केक कटिंग"}, {"en": "Dinner", "gu": "ભોજન સમારંભ", "hi": "भोज"}]', '{groom_parents,bride_parents}', false, 'draft', 50),
  ('anniversary', '{"en": "Anniversary", "gu": "લગ્નતિથિ", "hi": "विवाह वर्षगाँठ"}', '[{"en": "Husband", "gu": "પતિ", "hi": "पति"}, {"en": "Wife", "gu": "પત્ની", "hi": "पत्नी"}]', '{"en": "Anniversary date", "gu": "લગ્નતિથિની તારીખ", "hi": "वर्षगाँठ की तिथि"}', '[{"en": "Celebration", "gu": "ઉજવણી", "hi": "समारोह"}, {"en": "Dinner", "gu": "ભોજન સમારંભ", "hi": "भोज"}]', '{groom_parents,bride_parents}', false, 'draft', 60),
  ('housewarming', '{"en": "Housewarming", "gu": "વાસ્તુ પૂજન", "hi": "गृह प्रवेश"}', '[{"en": "Host family", "gu": "યજમાન પરિવાર", "hi": "मेज़बान परिवार"}]', '{"en": "Date", "gu": "તારીખ", "hi": "तिथि"}', '[{"en": "Vastu puja", "gu": "વાસ્તુ પૂજન", "hi": "वास्तु पूजन"}, {"en": "Lunch", "gu": "ભોજન", "hi": "भोजन"}]', '{groom_parents,bride_parents}', false, 'draft', 70)
on conflict (slug) do nothing;

-- Slugs never change and occasions are archived, not deleted, so the arrays below stay valid.
alter table public.weddings add column occasion text not null default 'wedding' references public.occasions (slug);
alter table public.inquiry_forms add column occasion text not null default 'wedding' references public.occasions (slug);
alter table public.templates add column occasions text[] not null default '{wedding}';
alter table public.packages add column occasions text[] not null default '{wedding}';
create index weddings_occasion_idx on public.weddings (occasion) where deleted_at is null;

-- Same function as before, except a converted form passes its occasion to the project.
create or replace function public.convert_inquiry_to_wedding(p_form_id uuid, p_wedding jsonb, p_events jsonb)
returns uuid
language plpgsql security invoker set search_path = public
as $$
declare
  v_form record;
  v_wedding_id uuid;
begin
  select id, customer_id, status, wedding_id, occasion into v_form
  from inquiry_forms where id = p_form_id for update;

  if not found then raise exception 'form not found'; end if;
  if v_form.status <> 'submitted' then raise exception 'form is not submitted (status %)', v_form.status; end if;

  if v_form.wedding_id is not null then
    v_wedding_id := v_form.wedding_id;
    update weddings set
      occasion = v_form.occasion,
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
    insert into weddings (customer_id, occasion, bride_name, groom_name, wedding_date, city, languages, primary_language, content, status)
    values (
      v_form.customer_id,
      v_form.occasion,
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
