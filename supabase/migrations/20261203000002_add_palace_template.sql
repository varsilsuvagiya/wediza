-- Royal Palace template: arched palace doors opening, the date under gold leaf, gilded gallery frames, four looks from one layout.
-- Its versioned config is created from the built-in config the first time it is used (ensureTemplateVersion).
insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values (
  'palace',
  'Royal Palace',
  'Royal Palace: a lake-palace invitation opened through arched palace doors, the date under gold leaf, gilded photo frames and four looks from one layout.',
  549900,
  'draft',
  12
)
on conflict (key) do update
set name = excluded.name,
    description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id
  from public.templates t
  join public.template_categories c on c.slug in ('royal', 'luxury', 'wedding')
 where t.key = 'palace'
on conflict do nothing;
