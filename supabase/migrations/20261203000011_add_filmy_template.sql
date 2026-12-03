-- Filmy Forever template: film-leader countdown opening, poster, certificate of love, rolling credits, clapperboard scenes, soundtrack of events, a seat-booking RSVP.
-- Its versioned config is created from the built-in config the first time it is used (ensureTemplateVersion).
insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values (
  'filmy',
  'Filmy Forever',
  'Filmy Forever: the wedding as a Bollywood blockbuster in velvet red and gold, a film-leader countdown that parts the curtains, a poster, a certificate of love with a slamming stamp, rolling credits, clapperboard scenes, an original soundtrack of the events and a box office where guests book their seats.',
  549900,
  'draft',
  21
)
on conflict (key) do update
set name = excluded.name,
    description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id
  from public.templates t
  join public.template_categories c on c.slug in ('cinematic', 'wedding')
 where t.key = 'filmy'
on conflict do nothing;
