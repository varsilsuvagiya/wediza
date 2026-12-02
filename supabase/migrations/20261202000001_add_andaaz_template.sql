insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values (
  'andaaz',
  'Andaaz',
  'Warm ivory invitation, carved doorway details, antique gold and a family led wedding layout.',
  449900,
  'draft',
  6
)
on conflict (key) do update
set name = excluded.name,
    description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id
  from public.templates t
  join public.template_categories c on (t.key, c.slug) in (('andaaz', 'traditional'), ('andaaz', 'wedding'))
 where t.key = 'andaaz'
on conflict do nothing;
