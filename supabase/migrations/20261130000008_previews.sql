-- Customer preview links: each sent revision freezes the design (customization_config_id)
-- and a copy of the wedding data (photos stored as upload references, signed at view time).

alter table public.design_revisions
  add column data_snapshot jsonb,
  add column message text check (message is null or length(message) <= 2000),
  add column first_viewed_at timestamptz,
  add column last_viewed_at timestamptz,
  add column revoked_at timestamptz,
  add column pdf_deliverable_id uuid references public.deliverables (id) on delete set null,
  add column changes_requested_at timestamptz;

alter table public.customer_feedback
  add column author_name text check (author_name is null or length(author_name) <= 120);

create index design_revisions_token_idx on public.design_revisions (preview_token_hash) where preview_token_hash is not null;

-- Customer responses (feedback/approval) run server-side with the service role.
grant execute on function public.set_wedding_status(uuid, public.wedding_status, text) to service_role;
