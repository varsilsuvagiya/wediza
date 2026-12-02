-- Bellissimo template: deep navy and gold foil, wax-sealed envelope opening, lilac paper, love story timeline.
-- Its versioned config is created from the built-in config the first time it is used (ensureTemplateVersion).
insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values (
  'bellissimo',
  'Bellissimo',
  'Bellissimo: navy and gold romance, wax-sealed envelope opening, lilac paper with gold foil, floral linework, love story timeline and a scratch-to-reveal date.',
  549900,
  'draft',
  7
)
on conflict (key) do update
set name = excluded.name,
    description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id
  from public.templates t
  join public.template_categories c on c.slug in ('luxury', 'floral', 'wedding')
 where t.key = 'bellissimo'
on conflict do nothing;
