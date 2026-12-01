-- Midnight Royale template (royal-003). Its versioned config is created from the built-in config
-- the first time it is used (ensureTemplateVersion).
insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values ('midnight', 'Midnight Royale', 'Midnight Royale (royal-003): celestial night sky, astrolabe gold rings, moon phases and constellations, champagne gold on navy.', 599900, 'draft', 0)
on conflict (key) do update set name = excluded.name, description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id from public.templates t join public.template_categories c on c.slug in ('royal', 'luxury', 'wedding')
where t.key = 'midnight'
on conflict do nothing;
