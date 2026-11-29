-- 0002: canonical preview, scoped reading + zone edits, realtime publication.
-- Applies after 202611290001_core.sql. Review before applying to any shared project.

create or replace function public.preview_plan(p_session uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare s public.demo_sessions;
begin
  select * into s from public.demo_sessions where id=p_session and owner_uid=auth.uid() and expires_at>now();
  if not found then raise exception 'SESSION_UNAVAILABLE'; end if;
  return waterpulse_private.calculate(s.state);
end $$;

create or replace function public.record_stock(p_session uuid, p_revision integer, p_tank_id text, p_stock bigint, p_measured_at timestamptz) returns public.demo_sessions
language plpgsql security definer set search_path='' as $$
declare s public.demo_sessions; tanks jsonb; target jsonb; idx integer; capacity bigint;
begin
  select * into s from public.demo_sessions where id=p_session and owner_uid=auth.uid() and expires_at>now() for update;
  if not found then raise exception 'SESSION_UNAVAILABLE'; end if;
  if s.revision<>p_revision then raise exception 'REVISION_CONFLICT'; end if;
  if p_stock is null or p_measured_at is null then raise exception 'UNKNOWN_NOT_WRITEABLE'; end if;
  if p_stock<0 or p_stock>10000000 then raise exception 'INVALID_STOCK'; end if;
  tanks:=s.state->'tanks';
  select (jsonb_array_length(tanks)) into idx;
  for idx in select generate_subscripts(tanks,1) loop
    if tanks->idx->>'id' = p_tank_id then
      target:=tanks->idx;
      exit;
    end if;
  end loop;
  if target is null then raise exception 'TANK_NOT_FOUND'; end if;
  capacity:=(target->>'capacity_l')::bigint;
  if p_stock>capacity then raise exception 'CAPACITY'; end if;
  if p_measured_at>(s.state->'config'->>'replay_at')::timestamptz then raise exception 'FUTURE'; end if;
  s.state:=jsonb_set(s.state,'{tanks}',(select jsonb_agg(case when value->>'id'=p_tank_id then value||jsonb_build_object('stock_l',to_jsonb(p_stock),'measured_at',to_char(p_measured_at at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS"Z"')) else value end) from jsonb_array_elements(s.state->'tanks')));
  perform waterpulse_private.calculate(s.state);
  update public.demo_sessions set state=s.state, revision=revision+1 where id=s.id returning * into s;
  insert into public.audit_events(event_type) values('record_stock');
  return s;
end $$;

create or replace function public.update_zone(p_session uuid, p_revision integer, p_zone_id text, p_population integer, p_reserve bigint) returns public.demo_sessions
language plpgsql security definer set search_path='' as $$
declare s public.demo_sessions;
begin
  select * into s from public.demo_sessions where id=p_session and owner_uid=auth.uid() and expires_at>now() for update;
  if not found then raise exception 'SESSION_UNAVAILABLE'; end if;
  if s.revision<>p_revision then raise exception 'REVISION_CONFLICT'; end if;
  if p_population is null or p_population<0 or p_population>1000000 then raise exception 'INVALID_POPULATION'; end if;
  if p_reserve is null or p_reserve<0 or p_reserve>30000000000 then raise exception 'INVALID_RESERVE'; end if;
  if not exists (select 1 from jsonb_array_elements(s.state->'zones') z where z.value->>'id'=p_zone_id) then raise exception 'ZONE_NOT_FOUND'; end if;
  s.state:=jsonb_set(s.state,'{zones}',(select jsonb_agg(case when value->>'id'=p_zone_id then value||jsonb_build_object('population',to_jsonb(p_population),'essential_reserve_l',to_jsonb(p_reserve)) else value end) from jsonb_array_elements(s.state->'zones')));
  perform waterpulse_private.calculate(s.state);
  update public.demo_sessions set state=s.state, revision=revision+1 where id=s.id returning * into s;
  insert into public.audit_events(event_type) values('update_zone');
  return s;
end $$;

create or replace function public.update_tank(p_session uuid, p_revision integer, p_tank_id text, p_capacity bigint, p_status text) returns public.demo_sessions
language plpgsql security definer set search_path='' as $$
declare s public.demo_sessions;
begin
  select * into s from public.demo_sessions where id=p_session and owner_uid=auth.uid() and expires_at>now() for update;
  if not found then raise exception 'SESSION_UNAVAILABLE'; end if;
  if s.revision<>p_revision then raise exception 'REVISION_CONFLICT'; end if;
  if p_capacity is null or p_capacity<1 or p_capacity>10000000 then raise exception 'INVALID_CAPACITY'; end if;
  if p_status not in ('available_sample','unavailable_sample') then raise exception 'INVALID_STATUS'; end if;
  if exists (select 1 from jsonb_array_elements(s.state->'tanks') t
             where t.value->>'id'=p_tank_id
               and jsonb_typeof(t.value->'stock_l')='number'
               and (t.value->>'stock_l')::numeric > p_capacity) then
    raise exception 'CAPACITY';
  end if;
  s.state:=jsonb_set(s.state,'{tanks}',(
    select jsonb_agg(case
      when value->>'id'=p_tank_id then value||jsonb_build_object('capacity_l',to_jsonb(p_capacity))
      else value end)
    from jsonb_array_elements(s.state->'tanks')));
  perform waterpulse_private.calculate(s.state);
  update public.demo_sessions set state=s.state, revision=revision+1 where id=s.id returning * into s;
  insert into public.audit_events(event_type) values('update_tank');
  return s;
end $$;

do $$ begin
  alter publication supabase_realtime add table public.demo_sessions;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.plans;
exception when duplicate_object then null; end $$;

alter function public.preview_plan(uuid) owner to waterpulse_api;
alter function public.record_stock(uuid,integer,text,bigint,timestamptz) owner to waterpulse_api;
alter function public.update_zone(uuid,integer,text,integer,bigint) owner to waterpulse_api;
alter function public.update_tank(uuid,integer,text,bigint,text) owner to waterpulse_api;
revoke all on function public.preview_plan(uuid), public.record_stock(uuid,integer,text,bigint,timestamptz), public.update_zone(uuid,integer,text,integer,bigint), public.update_tank(uuid,integer,text,bigint,text) from public, anon;
grant execute on function public.preview_plan(uuid), public.record_stock(uuid,integer,text,bigint,timestamptz), public.update_zone(uuid,integer,text,integer,bigint), public.update_tank(uuid,integer,text,bigint,text) to authenticated;
