-- Meenakari: the row that lets an admin save and publish projects with this design.
--
-- STATUS: WRITTEN, NOT RUN. It has not been executed on any database, not even a local one.
--
-- Why it is needed
--   /demo/meenakari works without it. Saving a project's design needs a row in public.templates, because every saved
--   design is tied to a version of its template. Until the row exists, Design Studio answers
--   "Template meenakari is not in the database (run the seed)." and saves nothing.
--   Version 1 is created from the code the first time the design is saved (ensureTemplateVersion), so no version is inserted here.
--
-- What it does
--   Adds one row to public.templates and five rows to public.template_category_links. It changes no table, no other row and no project.
--   Running it twice is safe: the second run only refreshes the name and the description.
--   It does not make the design public. The public list is in the code (designKeys in src/components/marketing/invitation-mock.tsx).
--
-- How to run it, after approval
--   Paste it into the SQL editor of the staging project first, then of the production project.
--   Do NOT use "npm run db:push": that would also apply migrations that wait for approval, and the seed.
--   This file is kept outside supabase/migrations for that reason. To make it part of the history later, copy it there under a new date.
--
-- How to undo it, as long as no project uses the design
--   delete from public.templates where key = 'meenakari';
--   (Once a design was saved with it, the database refuses this. Set status = 'archived' instead.)

begin;

insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values (
  'meenakari',
  'Meenakari',
  'Meenakari: a Hindu wedding as a piece of bridal jewellery in peacock and garnet enamel, champagne gold and pearls, an opening where a tap lights the lamp between two peacocks and parts a veil of pearl strings, the names in an ivory chamber, the couple in pendant frames, the date on an armlet, enamel tiles for the celebrations, in English, Gujarati and Hindi.',
  549900, -- the price of the fifteen newest designs; change it here or later in the row
  'draft',
  22
)
on conflict (key) do update
set name = excluded.name,
    description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id
  from public.templates t
  join public.template_categories c on c.slug in ('luxury', 'traditional', 'gujarati', 'hindu', 'wedding')
 where t.key = 'meenakari'
on conflict do nothing;

commit;

-- Check: one row, five categories.
select t.key, t.name, t.status, t.base_price_paise, t.sort_order, array_agg(c.slug order by c.slug) as categories
  from public.templates t
  left join public.template_category_links l on l.template_id = t.id
  left join public.template_categories c on c.id = l.category_id
 where t.key = 'meenakari'
 group by t.id;
