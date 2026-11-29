create or replace function public.record_stock(p_session uuid, p_revision integer, p_tank_id text, p_stock bigint, p_measured_at timestamptz) returns public.demo_sessions
language plpgsql security definer set search_path='' as $$
declare s public.demo_sessions; tanks jsonb; target jsonb; idx integer; capacity bigint;
begin
  select * into s from public.demo_sessions where id=p_session and owner_uid=waterpulse_private.owner_uid() and expires_at>now() for update;
  if not found then raise exception 'SESSION_UNAVAILABLE'; end if;
  if s.revision<>p_revision then raise exception 'REVISION_CONFLICT'; end if;
  if p_stock is not null and (p_stock<0 or p_stock>10000000) then raise exception 'INVALID_STOCK'; end if;
  tanks:=s.state->'tanks';
  for idx in 0..jsonb_array_length(tanks)-1 loop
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
  s.state:=jsonb_set(s.state,'{readings}',coalesce(s.state->'readings','[]')||jsonb_build_array(jsonb_build_object('tank_id',p_tank_id,'stock_l',p_stock,'measured_at',p_measured_at,'recorded_at',now(),'is_sample',true)));
  update public.demo_sessions set state=s.state, revision=revision+1 where id=s.id returning * into s;
  insert into public.audit_events(event_type) values('record_stock');
  return s;
end $$;

alter function public.record_stock(uuid,integer,text,bigint,timestamptz) owner to waterpulse_api;
revoke all on function public.record_stock(uuid,integer,text,bigint,timestamptz) from public,anon;
grant execute on function public.record_stock(uuid,integer,text,bigint,timestamptz) to authenticated;
