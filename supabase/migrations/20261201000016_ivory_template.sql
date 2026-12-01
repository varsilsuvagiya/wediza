-- Ivory Dynasty template (royal-004). Its versioned config is created from the built-in config
-- the first time it is used (ensureTemplateVersion).
insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values ('ivory', 'Ivory Dynasty', 'Ivory Dynasty (royal-004): cotton paper, embossed borders and fine gold foil, editorial asymmetric layouts, folding card opening.', 599900, 'draft', 0)
on conflict (key) do update set name = excluded.name, description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id from public.templates t join public.template_categories c on c.slug in ('royal', 'luxury', 'wedding')
where t.key = 'ivory'
on conflict do nothing;
