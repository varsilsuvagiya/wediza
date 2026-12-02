-- Vrindavan template: Pichwai painted cards, red peacock envelope opening.
-- Its versioned config is created from the built-in config the first time it is used (ensureTemplateVersion).
insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values (
  'vrindavan',
  'Vrindavan',
  'Vrindavan: Pichwai paintings on cream paper, red peacock envelope sealed in ivory wax, marigolds and painted event cards.',
  549900,
  'draft',
  10
)
on conflict (key) do update
set name = excluded.name,
    description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id
  from public.templates t
  join public.template_categories c on c.slug in ('traditional', 'gujarati', 'hindu', 'wedding')
 where t.key = 'vrindavan'
on conflict do nothing;
