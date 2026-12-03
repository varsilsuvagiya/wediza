-- Jannat Bagh template: fountain-wheel opening, date under rose petals, events under marble arches, a night garden that lights up.
-- Its versioned config is created from the built-in config the first time it is used (ensureTemplateVersion).
insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values (
  'jannatbagh',
  'Jannat Bagh',
  'Jannat Bagh: a white-marble Mughal garden of roses, cypress and running water, a brass fountain-wheel opening that fills the channel and wakes the garden, the date under rose petals, events under marble arches and a night garden that lights up lantern by lantern.',
  549900,
  'draft',
  16
)
on conflict (key) do update
set name = excluded.name,
    description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id
  from public.templates t
  join public.template_categories c on c.slug in ('royal', 'floral', 'luxury', 'wedding')
 where t.key = 'jannatbagh'
on conflict do nothing;
