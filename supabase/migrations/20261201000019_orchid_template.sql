-- Orchid Elegance template (floral-002). Its versioned config is created from the built-in config
-- the first time it is used (ensureTemplateVersion).
insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values ('orchid', 'Orchid Elegance', 'Orchid Elegance (floral-002): white Phalaenopsis orchids on pearl paper, side-opening envelope, editorial botanical layout, champagne gold.', 449900, 'draft', 0)
on conflict (key) do update set name = excluded.name, description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id from public.templates t join public.template_categories c on c.slug in ('floral', 'wedding', 'engagement')
where t.key = 'orchid'
on conflict do nothing;
