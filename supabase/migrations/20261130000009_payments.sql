-- Payments via Razorpay Payment Links (hosted checkout), manual payments, refunds, receipts.

alter table public.payments
  add column razorpay_link_id text unique,
  add column short_url text,
  add column link_expires_at timestamptz,
  add column note text check (note is null or length(note) <= 500),
  add column recorded_by uuid references auth.users (id) on delete set null;

alter table public.orders
  add column currency text not null default 'INR';

-- Money summary per order (paid net of refunds), used by admin screens.
create or replace view public.order_balances with (security_invoker = true) as
select
  o.id as order_id,
  o.wedding_id,
  o.total_paise,
  o.advance_paise,
  coalesce(sum(p.amount_paise - p.refunded_paise) filter (where p.status in ('captured', 'partially_refunded', 'refunded')), 0)::int as paid_paise,
  coalesce(sum(p.refunded_paise), 0)::int as refunded_paise
from public.orders o
left join public.payments p on p.order_id = o.id
group by o.id;

grant select on public.order_balances to authenticated;
