-- Sheesh Mahal · Palace of Mirrors template: press-and-hold-the-candle opening, live mirror glints, mirror-niche events, mosaic jharokha gallery, a diya lit by every reply.
-- Its versioned config is created from the built-in config the first time it is used (ensureTemplateVersion).
insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values (
  'sheeshmahal',
  'Sheesh Mahal · Palace of Mirrors',
  'Sheesh Mahal · Palace of Mirrors: a painted palace of a thousand mirrors on night blue, an opening where the guest presses and holds one candle to light the whole hall, live mirror glints that follow the pointer or the tilt of the phone, events in mirror niches, photos in mosaic jharokhas and a diya lit by every reply.',
  549900,
  'draft',
  19
)
on conflict (key) do update
set name = excluded.name,
    description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id
  from public.templates t
  join public.template_categories c on c.slug in ('royal', 'cinematic', 'wedding')
 where t.key = 'sheeshmahal'
on conflict do nothing;
