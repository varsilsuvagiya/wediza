-- Emerald Mahal template (royal-002). Its versioned config is created from the built-in config
-- the first time it is used (ensureTemplateVersion).
insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values ('emerald', 'Emerald Mahal', 'Emerald Mahal (royal-002): Mughal arched doors opening, ivory marble with emerald and gold inlay, arched portraits, events in a royal garden grid.', 599900, 'draft', 0)
on conflict (key) do update set name = excluded.name, description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id from public.templates t join public.template_categories c on c.slug in ('royal', 'luxury', 'hindu', 'wedding')
where t.key = 'emerald'
on conflict do nothing;
