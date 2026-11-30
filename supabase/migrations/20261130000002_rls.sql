-- Row Level Security
-- Model: only the active admin can touch tables through the API.
-- Customer/guest flows (inquiry form, preview, RSVP, public wedding pages) never use the anon role
-- against tables; they go through server code that validates a token and uses the service role,
-- scoped to that single record. Therefore: no anon policies at all.

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = auth.uid() and active
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

do $$
declare t text;
begin
  foreach t in array array[
    'admin_users', 'studio_settings', 'customers', 'packages', 'addons', 'template_categories',
    'templates', 'template_category_links', 'template_versions', 'weddings', 'wedding_status_history',
    'inquiry_form_templates', 'inquiry_forms', 'inquiry_submissions', 'uploads', 'wedding_events',
    'guests', 'rsvps', 'customization_configs', 'design_revisions', 'customer_feedback', 'orders',
    'order_items', 'payments', 'payment_webhook_events', 'deliverables', 'domains', 'notifications',
    'audit_logs'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format(
      'create policy admin_all on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())',
      t
    );
  end loop;
end $$;

-- admin_users: an admin may read their own row even before is_admin() resolves elsewhere.
create policy admin_self_read on public.admin_users
  for select to authenticated using (user_id = auth.uid());

-- audit_logs: admins can read and insert, never update/delete (trigger also blocks it).
drop policy admin_all on public.audit_logs;
create policy audit_read on public.audit_logs for select to authenticated using (public.is_admin());
create policy audit_insert on public.audit_logs for insert to authenticated with check (public.is_admin());

-- payment_webhook_events: written only by the server (service role). Admin read-only.
drop policy admin_all on public.payment_webhook_events;
create policy webhook_read on public.payment_webhook_events for select to authenticated using (public.is_admin());
