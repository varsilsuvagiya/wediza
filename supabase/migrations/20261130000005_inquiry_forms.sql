-- Inquiry form additions: display language, admin label, last customer activity.
alter table public.inquiry_forms
  add column language text not null default 'en' check (language in ('en', 'gu', 'hi')),
  add column label text,
  add column last_saved_at timestamptz;

-- Fast lookups for the admin inbox.
create index inquiry_forms_submitted_idx on public.inquiry_forms (submitted_at desc) where submitted_at is not null;
create index uploads_form_field_idx on public.uploads (inquiry_form_id, field_key);
