-- Run only through the approved project administrator; never expose as client RPC.
-- Rehearse in a test database and review affected counts before the DELETE step.
begin;
select count(*) as expired_sessions from public.demo_sessions where expires_at<=now();
delete from public.demo_sessions where expires_at<=now();
delete from public.audit_events where created_at<now()-interval '90 days';
-- Clean up anonymous technical Auth identities after all operational data expires.
delete from auth.users u where u.is_anonymous=true
  and u.created_at<now()-interval '30 days'
  and not exists(select 1 from public.demo_sessions s where s.owner_uid=u.id);
commit;
