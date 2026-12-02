-- Cathedral template: black and white editorial, black envelope opening sealed in gold, polaroid gallery.
-- Its versioned config is created from the built-in config the first time it is used (ensureTemplateVersion).
insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values (
  'cathedral',
  'Cathedral',
  'Cathedral: black and white editorial, black envelope opening sealed in gold, monochrome photography, script names, polaroid gallery and a hushed countdown.',
  549900,
  'draft',
  8
)
on conflict (key) do update
set name = excluded.name,
    description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id
  from public.templates t
  join public.template_categories c on c.slug in ('minimal', 'luxury', 'cinematic', 'wedding')
 where t.key = 'cathedral'
on conflict do nothing;
