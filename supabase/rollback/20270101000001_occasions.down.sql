-- Undo supabase/migrations/20270101000001_occasions.sql. Loses which occasion each project, form, design and package belongs to.
-- After this, re-run the function from 20261130000006_convert_inquiry.sql: the newer one reads inquiry_forms.occasion.
alter table public.weddings drop column if exists occasion;
alter table public.inquiry_forms drop column if exists occasion;
alter table public.templates drop column if exists occasions;
alter table public.packages drop column if exists occasions;
drop table if exists public.occasions;
