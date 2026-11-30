-- Admin dashboard stats in a single round trip.
-- SECURITY INVOKER: runs with the caller's rights, so RLS still applies (admin only).

create or replace function public.admin_dashboard_stats()
returns jsonb
language sql stable security invoker set search_path = public
as $$
  select jsonb_build_object(
    'customers',          (select count(*) from customers where deleted_at is null),
    'inquiries',          (select count(*) from inquiry_forms),
    'forms_pending',      (select count(*) from inquiry_forms where status in ('sent', 'opened', 'draft') and revoked_at is null and expires_at > now()),
    'active_projects',    (select count(*) from weddings where deleted_at is null and status not in ('completed', 'cancelled')),
    'pending_approvals',  (select count(*) from design_revisions where status = 'sent'),
    'pending_payments',   (select count(*) from orders where status in ('advance_due', 'balance_due')),
    'completed_projects', (select count(*) from weddings where deleted_at is null and status = 'completed'),
    'revenue_paise',      (select coalesce(sum(amount_paise - refunded_paise), 0) from payments where status in ('captured', 'partially_refunded', 'refunded')),
    'by_status', coalesce((
      select jsonb_object_agg(status, n) from (
        select status, count(*) n from weddings where deleted_at is null group by status
      ) s
    ), '{}'::jsonb),
    'upcoming', coalesce((
      select jsonb_agg(w order by w.wedding_date) from (
        select id, code, bride_name, groom_name, wedding_date, city, status
        from weddings
        where deleted_at is null and status <> 'cancelled'
          and wedding_date between current_date and current_date + 60
        order by wedding_date limit 8
      ) w
    ), '[]'::jsonb),
    'expiring', coalesce((
      select jsonb_agg(w order by w.expires_at) from (
        select id, code, bride_name, groom_name, slug, expires_at
        from weddings
        where deleted_at is null and published_at is not null
          and expires_at between now() and now() + interval '30 days'
        order by expires_at limit 8
      ) w
    ), '[]'::jsonb)
  );
$$;

revoke all on function public.admin_dashboard_stats() from public, anon;
grant execute on function public.admin_dashboard_stats() to authenticated;
