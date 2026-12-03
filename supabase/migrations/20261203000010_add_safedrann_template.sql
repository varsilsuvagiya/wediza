-- Safed Rann · White Desert of Kutch template: drag-the-moon and open-the-bhunga opening, the date under white salt, a walking camel, lamp-lit event niches, a reply carried across the Rann by camel.
-- Its versioned config is created from the built-in config the first time it is used (ensureTemplateVersion).
insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values (
  'safedrann',
  'Safed Rann · White Desert of Kutch',
  'Safed Rann · White Desert of Kutch: a full-moon Gujarati wedding on the white salt of Kutch, an opening where the guest drags the moon into the sky and taps the bhunga''s door to step inside, the date under white salt, a camel that walks in and kneels, events in lamp-lit niches and a reply that is signed, slipped into a potli and carried across the Rann by camel.',
  549900,
  'draft',
  20
)
on conflict (key) do update
set name = excluded.name,
    description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id
  from public.templates t
  join public.template_categories c on c.slug in ('traditional', 'gujarati', 'hindu', 'wedding')
 where t.key = 'safedrann'
on conflict do nothing;
