-- Security hardening found in the Phase 13 review.
-- Supabase grants anon/authenticated privileges on new objects by default. Wediza never uses the
-- anon role against the database (all customer/guest access goes through validated server code),
-- so remove anon access everywhere and stop it being granted to future objects.

revoke all on public.order_balances from anon;
revoke execute on function public.is_admin() from anon;

alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public revoke all on sequences from anon;
alter default privileges in schema public revoke execute on functions from anon;
