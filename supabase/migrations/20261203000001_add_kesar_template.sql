-- Kesar template: painted courtyard hero, illustrated couples per celebration, sage envelope opening.
-- Its versioned config is created from the built-in config the first time it is used (ensureTemplateVersion).
insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values (
  'kesar',
  'Kesar',
  'Kesar: painted courtyard with a Ganesh blessing, sage envelope sealed in ivory wax, rose script names and an illustrated couple for every celebration.',
  549900,
  'draft',
  11
)
on conflict (key) do update
set name = excluded.name,
    description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id
  from public.templates t
  join public.template_categories c on c.slug in ('traditional', 'floral', 'hindu', 'wedding')
 where t.key = 'kesar'
on conflict do nothing;
