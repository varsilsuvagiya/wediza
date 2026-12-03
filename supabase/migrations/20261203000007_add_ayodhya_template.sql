-- Ayodhya template: aarti-thali opening that swings the temple doors open, date under kumkum, events under carved temple arches, a Deepotsav finale.
-- Its versioned config is created from the built-in config the first time it is used (ensureTemplateVersion).
insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values (
  'ayodhya',
  'Ayodhya · Siya Ram',
  'Ayodhya · Siya Ram: a painted Ram Mandir in pink sandstone and saffron, an aarti-thali opening that swings the temple doors open on a golden sanctum, the date under kumkum, events under carved temple arches and a Deepotsav finale where Ayodhya lights up with diyas.',
  549900,
  'draft',
  17
)
on conflict (key) do update
set name = excluded.name,
    description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id
  from public.templates t
  join public.template_categories c on c.slug in ('royal', 'traditional', 'hindu', 'wedding')
 where t.key = 'ayodhya'
on conflict do nothing;
