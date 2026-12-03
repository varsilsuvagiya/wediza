-- Garba Nights template: dandiya game opening, circle of dancing guests, bandhani dots, chaniya-choli event cards.
-- Its versioned config is created from the built-in config the first time it is used (ensureTemplateVersion).
insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values (
  'garba',
  'Garba Nights',
  'Garba Nights: a Gujarati wedding in nine nights of colour, a dandiya game opening, a circle of dancing guests, bandhani dots and chaniya-choli event cards.',
  549900,
  'draft',
  13
)
on conflict (key) do update
set name = excluded.name,
    description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id
  from public.templates t
  join public.template_categories c on c.slug in ('traditional', 'gujarati', 'hindu', 'wedding')
 where t.key = 'garba'
on conflict do nothing;
