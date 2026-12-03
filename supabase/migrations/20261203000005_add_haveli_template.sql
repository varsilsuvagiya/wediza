-- Haveli Gramophone template: drop-the-needle opening, postage-stamp date, railway-ticket events, film-reel gallery, telegram RSVP.
-- Its versioned config is created from the built-in config the first time it is used (ensureTemplateVersion).
insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values (
  'haveli',
  'Haveli Gramophone',
  'Haveli Gramophone: a 1940s royal haveli in sepia, a drop-the-needle gramophone opening, the date under postage stamps, railway-ticket events, a film-reel gallery and replies sent as telegrams.',
  549900,
  'draft',
  15
)
on conflict (key) do update
set name = excluded.name,
    description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id
  from public.templates t
  join public.template_categories c on c.slug in ('royal', 'luxury', 'marwari', 'wedding')
 where t.key = 'haveli'
on conflict do nothing;
