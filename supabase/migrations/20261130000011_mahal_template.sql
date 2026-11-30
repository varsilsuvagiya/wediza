-- New template: Mahal (storybook layout, wax-seal opening).
insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values ('mahal', 'Mahal', 'Storybook palace: wax-seal opening, pages turned like a book over a lakeside palace scene.', 549900, 'draft', 0)
on conflict (key) do update set name = excluded.name, description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id from public.templates t join public.template_categories c on c.slug in ('royal', 'luxury', 'marwari', 'wedding')
where t.key = 'mahal'
on conflict do nothing;
