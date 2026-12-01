-- The Minimal Edit template (minimal-001). Its versioned config is created from the built-in config
-- the first time it is used (ensureTemplateVersion).
insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values ('minimal', 'The Minimal Edit', 'The Minimal Edit (minimal-001): Swiss editorial wedding publication, oversized serif names, monochrome photography, typographic reveal opening, luxury programme.', 599900, 'draft', 0)
on conflict (key) do update set name = excluded.name, description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id from public.templates t join public.template_categories c on c.slug in ('minimal', 'luxury', 'wedding')
where t.key = 'minimal'
on conflict do nothing;
