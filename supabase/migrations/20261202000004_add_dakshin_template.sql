-- Dakshin template: South Indian heritage, maroon envelope opening sealed in ivory wax, illustrated event cards.
-- Its versioned config is created from the built-in config the first time it is used (ensureTemplateVersion).
insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values (
  'dakshin',
  'Dakshin',
  'Dakshin: South Indian heritage, maroon envelope opening sealed in ivory wax, watercolour florals, temple bells, Sanskrit blessing and illustrated event cards.',
  549900,
  'draft',
  9
)
on conflict (key) do update
set name = excluded.name,
    description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id
  from public.templates t
  join public.template_categories c on c.slug in ('traditional', 'floral', 'hindu', 'wedding')
 where t.key = 'dakshin'
on conflict do nothing;
