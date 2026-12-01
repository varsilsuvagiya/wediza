-- Garden Romance template (floral-003). Its versioned config is created from the built-in config
-- the first time it is used (ensureTemplateVersion).
insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values ('glasshouse', 'Garden Romance', 'Garden Romance (floral-004): secret botanical glasshouse, glass doors opening onto a sunlit garden, winding-path love story, golden-hour finale.', 699900, 'draft', 0)
on conflict (key) do update set name = excluded.name, description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id from public.templates t join public.template_categories c on c.slug in ('floral', 'luxury', 'wedding')
where t.key = 'glasshouse'
on conflict do nothing;
