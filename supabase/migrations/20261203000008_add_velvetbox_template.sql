-- The Velvet Box template: pull-the-ribbon and lift-the-lid opening, date under gift wrap with a cracking wax seal, gilded event cards, a reply signed with a fountain pen.
-- Its versioned config is created from the built-in config the first time it is used (ensureTemplateVersion).
insert into public.templates (key, name, description, base_price_paise, status, sort_order)
values (
  'velvetbox',
  'The Velvet Box',
  'The Velvet Box: a photoreal luxury unboxing in emerald velvet and champagne gold, an opening where the guest pulls the satin bow and lifts the lid, the date under gift wrap with a cracking wax seal, events as gilded cards and replies signed with a fountain pen.',
  549900,
  'draft',
  18
)
on conflict (key) do update
set name = excluded.name,
    description = excluded.description;

insert into public.template_category_links (template_id, category_id)
select t.id, c.id
  from public.templates t
  join public.template_categories c on c.slug in ('luxury', 'cinematic', 'wedding')
 where t.key = 'velvetbox'
on conflict do nothing;
