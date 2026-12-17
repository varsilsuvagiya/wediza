-- Admin list and detail queries: indexes for filters and sort orders that had none.
-- Additive only (no table or column changes). Apply on staging first.

-- Project activity: getActivity() filters audit_logs by entity_id alone, which the
-- existing (entity, entity_id, created_at) index cannot serve.
create index if not exists audit_logs_entity_id_idx on public.audit_logs (entity_id, created_at desc);

-- Project detail (forms list) and the retention queue join inquiry forms by wedding.
create index if not exists inquiry_forms_wedding_idx on public.inquiry_forms (wedding_id) where wedding_id is not null;

-- List pages ordered newest first.
create index if not exists inquiry_forms_created_idx on public.inquiry_forms (created_at desc);
create index if not exists customers_created_idx on public.customers (created_at desc) where deleted_at is null;
create index if not exists payments_created_idx on public.payments (created_at desc);
