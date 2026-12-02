-- Sage & Silk template (minimal-004). Its versioned config is created from the built-in config
-- the first time it is used (ensureTemplateVersion).
insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values ('sage', 'Sage & Silk', 'Sage & Silk (minimal-004): quiet organic luxury, ivory silk and handmade paper, sage satin ribbon opening, embossed initials, botanical linework.', 649900, 'draft', 0)
on conflict (key) do update set name = excluded.name, description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id from public.templates t join public.template_categories c on c.slug in ('minimal', 'luxury', 'wedding')
where t.key = 'sage'
on conflict do nothing;
