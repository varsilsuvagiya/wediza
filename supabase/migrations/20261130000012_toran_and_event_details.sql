-- Richer function details (tagline, mini programme, colour swatches) and the Toran template.
alter table public.wedding_events
  add column details jsonb not null default '{}'::jsonb;

insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values ('toran', 'Toran', 'Marigold heritage: invite-and-seal opening, monogram wreath, story thread, rich event cards and rituals explained.', 499900, 'draft', 0)
on conflict (key) do update set name = excluded.name, description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id from public.templates t join public.template_categories c on c.slug in ('traditional', 'gujarati', 'hindu', 'wedding')
where t.key = 'toran'
on conflict do nothing;
