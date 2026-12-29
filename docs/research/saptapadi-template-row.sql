-- Saptapadi: the row that lets an admin save and publish projects with this design.
--
-- STATUS: WRITTEN, NOT RUN. It has not been executed on any database.
--
-- Adds one row to public.templates and five rows to public.template_category_links. It changes no table, no other row and no project.
-- The public list is in the code, not in this row. Run it only after approval, in the SQL editor of staging first. Do NOT use npm run db:push.
-- Undo, as long as no project uses the design: delete from public.templates where key = 'saptapadi';

begin;

insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values (
  'saptapadi',
  'Saptapadi',
  'Saptapadi: a Hindu wedding as a night mandap lit by the sacred fire, an ivory arch with the names, the seven steps with their vows as a path down the page, an opening where the fire and seven heaps of rice light one by one, in English, Gujarati and Hindi. No deity is part of the art.',
  549900, -- the price of the fifteen newest designs; change it here or later in the row
  'draft',
  25
)
on conflict (key) do update
set name = excluded.name,
    description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id
  from public.templates t
  join public.template_categories c on c.slug in ('luxury', 'traditional', 'gujarati', 'hindu', 'wedding')
 where t.key = 'saptapadi'
on conflict do nothing;

commit;

-- Check: one row, five categories.
select t.key, t.name, t.status, t.base_price_paise, t.sort_order, array_agg(c.slug order by c.slug) as categories
  from public.templates t
  left join public.template_category_links l on l.template_id = t.id
  left join public.template_categories c on c.id = l.category_id
 where t.key = 'saptapadi'
 group by t.id;
