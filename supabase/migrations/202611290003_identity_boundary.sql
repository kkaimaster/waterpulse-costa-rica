-- Managed Supabase does not let postgres delegate USAGE on its Auth schema.
-- This helper returns only the existing JWT identity, under a fixed search path.
-- The RPC role remains NOLOGIN/NOINHERIT and receives no Auth-table permissions.
create function waterpulse_private.owner_uid() returns uuid
language sql stable security definer set search_path='' as $$ select auth.uid() $$;
revoke all on function waterpulse_private.owner_uid() from public,anon,authenticated;
grant execute on function waterpulse_private.owner_uid() to waterpulse_api;

do $$
declare routine record;
begin
  for routine in
    select p.oid,pg_get_functiondef(p.oid) as definition
    from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='public' and p.proowner='waterpulse_api'::regrole
  loop
    execute replace(routine.definition,'auth.uid()','waterpulse_private.owner_uid()');
  end loop;
end $$;

drop policy own_session on public.demo_sessions;
create policy session_read on public.demo_sessions for select to authenticated
using(owner_uid=auth.uid() and expires_at>now());
create policy session_rpc on public.demo_sessions to waterpulse_api
using(owner_uid=waterpulse_private.owner_uid() and expires_at>now())
with check(owner_uid=waterpulse_private.owner_uid() and expires_at>now() and region_id='moracia');

drop policy own_plan on public.plans;
create policy plan_read on public.plans for select to authenticated
using(exists(select 1 from public.demo_sessions s where s.id=session_id and s.owner_uid=auth.uid() and s.expires_at>now()));
create policy plan_rpc on public.plans to waterpulse_api
using(exists(select 1 from public.demo_sessions s where s.id=session_id and s.owner_uid=waterpulse_private.owner_uid() and s.expires_at>now()))
with check(exists(select 1 from public.demo_sessions s where s.id=session_id and s.owner_uid=waterpulse_private.owner_uid() and s.expires_at>now()));
