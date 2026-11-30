-- Wediza core schema
-- Money is stored in paise (integer). Timestamps are timestamptz.

create extension if not exists pgcrypto;
create extension if not exists citext;

-- ─────────────────────────────── helpers ───────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ─────────────────────────────── enums ─────────────────────────────────
create type public.admin_role as enum ('owner');

create type public.wedding_status as enum (
  'new_inquiry', 'form_sent', 'details_received', 'requirements_review',
  'quotation_sent', 'advance_payment', 'design_in_progress', 'preview_ready',
  'customer_feedback', 'revision_in_progress', 'final_approval',
  'remaining_payment', 'pdf_generation', 'website_published',
  'final_delivery', 'completed', 'cancelled'
);

create type public.event_kind as enum ('haldi', 'mehndi', 'garba', 'sangeet', 'ceremony', 'reception', 'custom');
create type public.visibility as enum ('public', 'unlisted', 'password');
create type public.inquiry_form_status as enum ('sent', 'opened', 'draft', 'submitted', 'locked');
create type public.upload_kind as enum ('couple', 'family', 'reference', 'event', 'gallery', 'music', 'preview', 'deliverable', 'custom');
create type public.template_status as enum ('draft', 'active', 'archived');
create type public.revision_status as enum ('draft', 'sent', 'changes_requested', 'approved', 'superseded');
create type public.order_status as enum ('quoted', 'advance_due', 'advance_paid', 'balance_due', 'paid', 'refunded', 'cancelled');
create type public.payment_purpose as enum ('advance', 'balance', 'custom');
create type public.payment_status as enum ('created', 'authorized', 'captured', 'failed', 'refunded', 'partially_refunded');
create type public.deliverable_kind as enum ('website', 'pdf', 'video', 'qr', 'animation');
create type public.deliverable_status as enum ('pending', 'generating', 'ready', 'delivered', 'failed');
create type public.domain_type as enum ('subdomain', 'custom');
create type public.notification_channel as enum ('email', 'in_app');
create type public.notification_status as enum ('queued', 'sent', 'failed', 'read');
create type public.actor_type as enum ('admin', 'customer_token', 'guest', 'system', 'webhook');
create type public.rsvp_status as enum ('pending', 'attending', 'declined', 'maybe');

-- ─────────────────────────────── identity ──────────────────────────────
create table public.admin_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  role public.admin_role not null default 'owner',
  display_name text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ─────────────────────────────── settings ──────────────────────────────
-- Single-row studio settings (monthly slots, contact numbers, etc.)
create table public.studio_settings (
  id boolean primary key default true check (id),
  monthly_slots int not null default 10 check (monthly_slots >= 0),
  whatsapp_number text,
  contact_email citext,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ─────────────────────────────── CRM ───────────────────────────────────
create table public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (length(full_name) between 1 and 200),
  phone text check (phone ~ '^\+[1-9][0-9]{6,14}$'),
  whatsapp text check (whatsapp ~ '^\+[1-9][0-9]{6,14}$'),
  email citext,
  city text,
  source text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index customers_phone_idx on public.customers (phone) where deleted_at is null;
create index customers_email_idx on public.customers (email) where deleted_at is null;
create index customers_name_idx on public.customers using gin (to_tsvector('simple', full_name));

-- ─────────────────────────────── catalog ───────────────────────────────
create table public.packages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  description text,
  price_paise int not null check (price_paise >= 0),
  advance_percent int not null default 50 check (advance_percent between 0 and 100),
  deliverables public.deliverable_kind[] not null default '{website}',
  revisions_included int not null default 2 check (revisions_included >= 0),
  hosting_days int check (hosting_days > 0), -- null = lifetime
  features jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.addons (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  description text,
  price_paise int not null check (price_paise >= 0),
  active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ─────────────────────────────── templates ─────────────────────────────
create table public.template_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  kind text not null default 'style' check (kind in ('style', 'tradition', 'occasion')),
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.templates (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (key ~ '^[a-z0-9-]+$'), -- matches code theme folder
  name text not null,
  description text,
  base_price_paise int check (base_price_paise >= 0),
  status public.template_status not null default 'draft',
  preview_path text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.template_category_links (
  template_id uuid not null references public.templates (id) on delete cascade,
  category_id uuid not null references public.template_categories (id) on delete cascade,
  primary key (template_id, category_id)
);
create index template_category_links_category_idx on public.template_category_links (category_id);

create table public.template_versions (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.templates (id) on delete restrict,
  version int not null check (version > 0),
  config jsonb not null,
  changelog text,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  unique (template_id, version)
);

-- ─────────────────────────────── weddings (projects) ───────────────────
create table public.weddings (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  customer_id uuid not null references public.customers (id) on delete restrict,
  package_id uuid references public.packages (id) on delete set null,
  status public.wedding_status not null default 'new_inquiry',
  status_changed_at timestamptz not null default now(),
  bride_name text,
  groom_name text,
  wedding_date date,
  city text,
  languages text[] not null default '{en}' check (languages <@ array['en', 'gu', 'hi']),
  primary_language text not null default 'en' check (primary_language in ('en', 'gu', 'hi')),
  content jsonb not null default '{}'::jsonb,
  delivery_deadline date,
  internal_notes text,
  slug text unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  visibility public.visibility not null default 'unlisted',
  password_hash text,
  music_upload_id uuid,
  published_at timestamptz,
  published_snapshot jsonb,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  check (visibility <> 'password' or password_hash is not null)
);
create index weddings_status_idx on public.weddings (status) where deleted_at is null;
create index weddings_date_idx on public.weddings (wedding_date) where deleted_at is null;
create index weddings_expires_idx on public.weddings (expires_at) where published_at is not null;
create index weddings_customer_idx on public.weddings (customer_id);

create sequence public.wedding_code_seq;
create or replace function public.assign_wedding_code()
returns trigger language plpgsql as $$
begin
  if new.code is null then
    new.code := 'WD-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.wedding_code_seq')::text, 4, '0');
  end if;
  return new;
end $$;
create trigger weddings_code before insert on public.weddings
  for each row execute function public.assign_wedding_code();

create table public.wedding_status_history (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  from_status public.wedding_status,
  to_status public.wedding_status not null,
  changed_by uuid references auth.users (id) on delete set null,
  note text,
  created_at timestamptz not null default now()
);
create index wedding_status_history_wedding_idx on public.wedding_status_history (wedding_id, created_at desc);

-- Record every status change automatically.
create or replace function public.log_wedding_status()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.status_changed_at := now();
  insert into public.wedding_status_history (wedding_id, from_status, to_status, changed_by)
  values (new.id, old.status, new.status, auth.uid());
  return new;
end $$;
-- AFTER INSERT so the FK target exists; BEFORE UPDATE so status_changed_at is written.
create or replace function public.log_wedding_status_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.wedding_status_history (wedding_id, from_status, to_status, changed_by)
  values (new.id, null, new.status, auth.uid());
  return null;
end $$;
create trigger weddings_status_insert after insert on public.weddings
  for each row execute function public.log_wedding_status_insert();
create trigger weddings_status_update before update of status on public.weddings
  for each row when (new.status is distinct from old.status)
  execute function public.log_wedding_status();

-- ─────────────────────────────── intake ────────────────────────────────
create table public.inquiry_form_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  schema jsonb not null,
  version int not null default 1,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.inquiry_forms (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers (id) on delete cascade,
  wedding_id uuid references public.weddings (id) on delete set null,
  form_template_id uuid references public.inquiry_form_templates (id) on delete set null,
  schema_snapshot jsonb not null,
  token_hash text not null unique, -- sha256 hex of the raw token; raw token never stored
  status public.inquiry_form_status not null default 'sent',
  expires_at timestamptz not null,
  opened_at timestamptz,
  submitted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index inquiry_forms_customer_idx on public.inquiry_forms (customer_id);
create index inquiry_forms_status_idx on public.inquiry_forms (status);

create table public.inquiry_submissions (
  id uuid primary key default gen_random_uuid(),
  inquiry_form_id uuid not null unique references public.inquiry_forms (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  is_draft boolean not null default true,
  submitted_ip inet,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.uploads (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid references public.weddings (id) on delete cascade,
  inquiry_form_id uuid references public.inquiry_forms (id) on delete cascade,
  kind public.upload_kind not null,
  field_key text, -- which form field it belongs to
  bucket text not null check (bucket in ('customer-private', 'wedding-public', 'deliverables', 'studio-assets')),
  path text not null,
  mime text not null,
  bytes int not null check (bytes > 0),
  width int,
  height int,
  caption text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (bucket, path)
);
create index uploads_wedding_idx on public.uploads (wedding_id, kind);
create index uploads_form_idx on public.uploads (inquiry_form_id);

alter table public.weddings
  add constraint weddings_music_fk foreign key (music_upload_id) references public.uploads (id) on delete set null;

create table public.wedding_events (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  kind public.event_kind not null,
  name jsonb not null default '{}'::jsonb, -- { en, gu, hi }
  starts_at timestamptz,
  ends_at timestamptz,
  venue_name text,
  address text,
  maps_url text check (maps_url is null or maps_url ~ '^https://'),
  lat double precision,
  lng double precision,
  description jsonb not null default '{}'::jsonb,
  dress_code text,
  image_upload_id uuid references public.uploads (id) on delete set null,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at >= starts_at)
);
create index wedding_events_wedding_idx on public.wedding_events (wedding_id, sort_order);

-- ─────────────────────────────── guests & RSVP ─────────────────────────
create table public.guests (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  name text not null,
  phone text,
  party_size int not null default 1 check (party_size between 1 and 50),
  event_ids uuid[] not null default '{}',
  token_hash text unique,
  invited_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index guests_wedding_idx on public.guests (wedding_id);

create table public.rsvps (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  guest_id uuid references public.guests (id) on delete set null,
  event_ids uuid[] not null default '{}',
  guest_name text not null check (length(guest_name) between 1 and 120),
  phone text,
  guests_count int not null default 1 check (guests_count between 1 and 50),
  status public.rsvp_status not null,
  message text check (length(message) <= 1000),
  ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index rsvps_wedding_idx on public.rsvps (wedding_id, created_at desc);

-- ─────────────────────────────── design & review ───────────────────────
create table public.customization_configs (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  revision int not null check (revision > 0),
  base_template_version_id uuid not null references public.template_versions (id) on delete restrict,
  overrides jsonb not null default '{}'::jsonb,
  note text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (wedding_id, revision)
);

create table public.design_revisions (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  number int not null check (number > 0),
  customization_config_id uuid not null references public.customization_configs (id) on delete restrict,
  preview_token_hash text unique,
  status public.revision_status not null default 'draft',
  sent_at timestamptz,
  expires_at timestamptz,
  approved_at timestamptz,
  approved_by_name text,
  approved_ip inet,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (wedding_id, number),
  check (status <> 'approved' or approved_at is not null)
);
create index design_revisions_wedding_idx on public.design_revisions (wedding_id, number desc);

create table public.customer_feedback (
  id uuid primary key default gen_random_uuid(),
  design_revision_id uuid not null references public.design_revisions (id) on delete cascade,
  section_key text,
  message text not null check (length(message) between 1 and 5000),
  attachment_upload_ids uuid[] not null default '{}',
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);
create index customer_feedback_revision_idx on public.customer_feedback (design_revision_id);

-- ─────────────────────────────── money ─────────────────────────────────
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null unique references public.weddings (id) on delete restrict,
  package_id uuid references public.packages (id) on delete set null,
  subtotal_paise int not null check (subtotal_paise >= 0),
  discount_paise int not null default 0 check (discount_paise >= 0),
  total_paise int generated always as (greatest(subtotal_paise - discount_paise, 0)) stored,
  advance_paise int not null default 0 check (advance_paise >= 0),
  status public.order_status not null default 'quoted',
  quote_note text,
  quote_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  addon_id uuid references public.addons (id) on delete set null,
  description text not null,
  quantity int not null default 1 check (quantity > 0),
  unit_price_paise int not null check (unit_price_paise >= 0),
  created_at timestamptz not null default now()
);
create index order_items_order_idx on public.order_items (order_id);

create sequence public.receipt_seq;
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete restrict,
  purpose public.payment_purpose not null,
  amount_paise int not null check (amount_paise > 0),
  currency text not null default 'INR',
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  status public.payment_status not null default 'created',
  method text,
  receipt_no text unique default ('WDZ-' || lpad(nextval('public.receipt_seq')::text, 6, '0')),
  paid_at timestamptz,
  refunded_paise int not null default 0 check (refunded_paise >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index payments_order_idx on public.payments (order_id);

create table public.payment_webhook_events (
  id uuid primary key default gen_random_uuid(),
  event_id text not null unique, -- x-razorpay-event-id, for idempotency
  event_type text not null,
  payload jsonb not null,
  signature_valid boolean not null,
  processed_at timestamptz,
  error text,
  received_at timestamptz not null default now()
);

-- ─────────────────────────────── delivery & ops ────────────────────────
create table public.deliverables (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  kind public.deliverable_kind not null,
  status public.deliverable_status not null default 'pending',
  upload_id uuid references public.uploads (id) on delete set null,
  url text,
  meta jsonb not null default '{}'::jsonb,
  error text,
  delivered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index deliverables_wedding_idx on public.deliverables (wedding_id);

create table public.domains (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  hostname citext not null unique,
  type public.domain_type not null,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  channel public.notification_channel not null,
  recipient text not null,
  template text not null,
  subject text,
  payload jsonb not null default '{}'::jsonb,
  wedding_id uuid references public.weddings (id) on delete set null,
  status public.notification_status not null default 'queued',
  error text,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_status_idx on public.notifications (channel, status, created_at desc);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid,
  actor_type public.actor_type not null,
  action text not null,
  entity text not null,
  entity_id uuid,
  diff jsonb,
  ip inet,
  created_at timestamptz not null default now()
);
create index audit_logs_entity_idx on public.audit_logs (entity, entity_id, created_at desc);

-- audit_logs is append-only
create or replace function public.prevent_audit_mutation()
returns trigger language plpgsql as $$
begin
  raise exception 'audit_logs is append-only';
end $$;
create trigger audit_logs_no_update before update or delete on public.audit_logs
  for each row execute function public.prevent_audit_mutation();

-- ─────────────────────────────── updated_at triggers ───────────────────
do $$
declare t text;
begin
  foreach t in array array[
    'admin_users', 'studio_settings', 'customers', 'packages', 'addons', 'template_categories',
    'templates', 'weddings', 'inquiry_form_templates', 'inquiry_forms', 'inquiry_submissions',
    'uploads', 'wedding_events', 'guests', 'rsvps', 'design_revisions', 'orders', 'payments',
    'deliverables', 'domains'
  ] loop
    execute format(
      'create trigger %I_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      t, t
    );
  end loop;
end $$;
