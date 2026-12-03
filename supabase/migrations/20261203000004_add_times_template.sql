-- The Shaadi Times template: a newspaper front page, spinning "EXTRA! EXTRA!" opening, news ticker, classifieds, word jumble, letters-to-the-editor RSVP.
-- Its versioned config is created from the built-in config the first time it is used (ensureTemplateVersion).
insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values (
  'times',
  'The Shaadi Times',
  'The Shaadi Times: the invitation as the front page of a newspaper, a spinning EXTRA! EXTRA! opening, a live news ticker, events as classified ads, a word jumble and letters to the editor that stop the press.',
  549900,
  'draft',
  14
)
on conflict (key) do update
set name = excluded.name,
    description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id
  from public.templates t
  join public.template_categories c on c.slug in ('cinematic', 'wedding')
 where t.key = 'times'
on conflict do nothing;
