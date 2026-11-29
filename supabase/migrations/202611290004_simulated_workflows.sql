-- All operations affect only an authenticated owner's fictional Moracia session.
create table public.operation_receipts (
 session_id uuid not null references public.demo_sessions(id) on delete cascade,
 key uuid not null, action text not null, payload jsonb not null,
 result jsonb not null, created_at timestamptz not null default now(),
 primary key(session_id,key)
);
alter table public.operation_receipts enable row level security;
revoke all on public.operation_receipts from public,anon,authenticated;
grant select,insert,delete on public.operation_receipts to waterpulse_api;
create policy receipt_rpc on public.operation_receipts to waterpulse_api
using(exists(select 1 from public.demo_sessions s where s.id=session_id and s.owner_uid=waterpulse_private.owner_uid() and s.expires_at>now()))
with check(exists(select 1 from public.demo_sessions s where s.id=session_id and s.owner_uid=waterpulse_private.owner_uid() and s.expires_at>now()));

create function public.simulate_action(p_session uuid,p_revision integer,p_key uuid,p_action text,p_payload jsonb)
returns public.demo_sessions language plpgsql security definer set search_path='' as $$
declare s public.demo_sessions; prior public.operation_receipts; plan public.plans;
 entity jsonb; target jsonb; entry jsonb; identifier text; parent text; amount bigint; existing bigint; stage text; next_stage text;
begin
 select * into s from public.demo_sessions where id=p_session and owner_uid=waterpulse_private.owner_uid() and expires_at>now() for update;
 if not found then raise exception 'SESSION_UNAVAILABLE';end if;
 if p_key is null or p_action is null or p_payload is null or jsonb_typeof(p_payload)<>'object' or octet_length(p_payload::text)>4096 then raise exception 'INVALID_OPERATION';end if;
 select * into prior from public.operation_receipts where session_id=p_session and key=p_key;
 if found then
  if prior.action<>p_action or prior.payload<>p_payload then raise exception 'KEY_REUSE';end if;
  return s;
 end if;
 if s.revision<>p_revision then raise exception 'REVISION_CONFLICT';end if;
 if (select count(*) from public.operation_receipts where session_id=p_session)>=500 then raise exception 'OPERATION_LIMIT';end if;
 if p_action='create_request' then
  select * into plan from public.plans where id=(p_payload->>'plan_id')::uuid and session_id=p_session;
  if not found then raise exception 'PLAN_UNAVAILABLE';end if;
  if plan.inputs->'config' is distinct from s.state->'config' or plan.inputs->'zones' is distinct from s.state->'zones' or plan.inputs->'tanks' is distinct from s.state->'tanks' then raise exception 'STALE_PLAN';end if;
  select value into entity from jsonb_array_elements(plan.result->'items') where value->>'zone_id'=p_payload->>'zone_id';
  amount:=(entity->>'deficit_l')::bigint;
  if amount is null or amount<=0 then raise exception 'NO_DEFICIT';end if;
  if exists(select 1 from jsonb_array_elements(s.state->'requests') where value->>'plan_id'=plan.id::text and value->>'zone_id'=p_payload->>'zone_id' and value->>'status'<>'cancelled') then raise exception 'REQUEST_EXISTS';end if;
  if jsonb_array_length(s.state->'requests')>=100 then raise exception 'REQUEST_LIMIT';end if;
  entry:=jsonb_build_object('id','R'||substr(replace(gen_random_uuid()::text,'-',''),1,30),'region_id','moracia','zone_id',p_payload->>'zone_id','litres',amount,'confirmed_l',0,'urgency','shortage','status','open','recipient','AyA (simulated)','is_sample',true,'plan_id',plan.id,'origin','saved_plan_deficit');
  s.state:=jsonb_set(s.state,'{requests}',(s.state->'requests')||jsonb_build_array(entry));
 elsif p_action='transition_request' then
  select value into entity from jsonb_array_elements(s.state->'requests') where value->>'id'=p_payload->>'id';
  if entity is null then raise exception 'REQUEST_UNAVAILABLE';end if;
  stage:=entity->>'status';next_stage:=p_payload->>'status';
  if next_stage is null or not ((stage='open' and next_stage='acknowledged') or (stage='delivered' and next_stage='resolved') or (stage in ('open','acknowledged','scheduled') and next_stage='cancelled')) then raise exception 'INVALID_TRANSITION';end if;
  s.state:=jsonb_set(s.state,'{requests}',(select jsonb_agg(case when value->>'id'=entity->>'id' then value||jsonb_build_object('status',next_stage) else value end) from jsonb_array_elements(s.state->'requests')));
 elsif p_action='schedule_delivery' then
  select value into entity from jsonb_array_elements(s.state->'requests') where value->>'id'=p_payload->>'request_id';
  if entity is null or entity->>'status' not in ('acknowledged','scheduled') then raise exception 'INVALID_TRANSITION';end if;
  select value into target from jsonb_array_elements(s.state->'tanks') where value->>'id'=p_payload->>'tank_id' and value->>'zone_id'=entity->>'zone_id';
  if target is null then raise exception 'TANK_UNAVAILABLE';end if;
  if jsonb_typeof(p_payload->'litres') is distinct from 'number' or (p_payload->>'litres')::numeric<>trunc((p_payload->>'litres')::numeric) then raise exception 'INVALID_LITRES';end if;
  amount:=(p_payload->>'litres')::bigint;
  select coalesce(sum((value->>'litres')::bigint),0) into existing from jsonb_array_elements(s.state->'deliveries') where value->>'request_id'=entity->>'id' and value->>'status'='planned';
  if amount is null or amount<=0 or amount>(entity->>'litres')::bigint-coalesce((entity->>'confirmed_l')::bigint,0)-existing then raise exception 'INVALID_LITRES';end if;
  if jsonb_array_length(s.state->'deliveries')>=100 then raise exception 'DELIVERY_LIMIT';end if;
  entry:=jsonb_build_object('id','D'||substr(replace(gen_random_uuid()::text,'-',''),1,30),'region_id','moracia','zone_id',entity->>'zone_id','tank_id',target->>'id','request_id',entity->>'id','litres',amount,'status','planned','is_sample',true);
  s.state:=jsonb_set(s.state,'{deliveries}',(s.state->'deliveries')||jsonb_build_array(entry));
  s.state:=jsonb_set(s.state,'{requests}',(select jsonb_agg(case when value->>'id'=entity->>'id' then value||jsonb_build_object('status','scheduled') else value end) from jsonb_array_elements(s.state->'requests')));
 elsif p_action='confirm_delivery' then
  select value into entity from jsonb_array_elements(s.state->'deliveries') where value->>'id'=p_payload->>'id';
  if entity is null or entity->>'status'<>'planned' then raise exception 'DELIVERY_NOT_PLANNED';end if;
  select value into target from jsonb_array_elements(s.state->'tanks') where value->>'id'=entity->>'tank_id' and value->>'zone_id'=entity->>'zone_id';
  if target is null or target->>'stock_l' is null then raise exception 'UNKNOWN_STOCK';end if;
  amount:=(entity->>'litres')::bigint;
  if (target->>'stock_l')::bigint+amount>(target->>'capacity_l')::bigint then raise exception 'CAPACITY';end if;
  if entity->>'request_id' is not null and not exists(select 1 from jsonb_array_elements(s.state->'requests') where value->>'id'=entity->>'request_id' and value->>'status'='scheduled') then raise exception 'INVALID_TRANSITION';end if;
  s.state:=jsonb_set(s.state,'{tanks}',(select jsonb_agg(case when value->>'id'=target->>'id' then value||jsonb_build_object('stock_l',(target->>'stock_l')::bigint+amount,'measured_at',s.state#>>'{config,replay_at}') else value end) from jsonb_array_elements(s.state->'tanks')));
  s.state:=jsonb_set(s.state,'{deliveries}',(select jsonb_agg(case when value->>'id'=entity->>'id' then value||jsonb_build_object('status','confirmed','confirmed_at',now()) else value end) from jsonb_array_elements(s.state->'deliveries')));
  s.state:=jsonb_set(s.state,'{requests}',(select jsonb_agg(case when value->>'id'=entity->>'request_id' then value||jsonb_build_object('confirmed_l',coalesce((value->>'confirmed_l')::bigint,0)+amount,'status',case when coalesce((value->>'confirmed_l')::bigint,0)+amount>=(value->>'litres')::bigint then 'delivered' else 'scheduled' end) else value end) from jsonb_array_elements(s.state->'requests')));
  s.state:=jsonb_set(s.state,'{readings}',coalesce(s.state->'readings','[]')||jsonb_build_array(jsonb_build_object('tank_id',target->>'id','stock_l',(target->>'stock_l')::bigint+amount,'measured_at',s.state#>>'{config,replay_at}','recorded_at',now(),'source','simulated_delivery')));
 elsif p_action='create_pledge' then
  select value into entity from jsonb_array_elements(s.state->'campaigns') where value->>'id'=p_payload->>'campaign_id';
  if entity is null then raise exception 'CAMPAIGN_UNAVAILABLE';end if;
  if jsonb_typeof(p_payload->'amount_crc') is distinct from 'number' or (p_payload->>'amount_crc')::numeric<>trunc((p_payload->>'amount_crc')::numeric) then raise exception 'INVALID_AMOUNT';end if;
  amount:=(p_payload->>'amount_crc')::bigint;
  if amount is null or amount not between 1 and 1000000000 or p_payload->>'kind' is null or p_payload->>'kind' not in ('individual','corporate','materials','transport') then raise exception 'INVALID_PLEDGE';end if;
  if jsonb_array_length(s.state->'pledges')>=100 then raise exception 'PLEDGE_LIMIT';end if;
  entry:=jsonb_build_object('id','P'||substr(replace(gen_random_uuid()::text,'-',''),1,30),'region_id','moracia','campaign_id',entity->>'id','amount_crc',amount,'kind',p_payload->>'kind','status','pledged','is_sample',true);
  s.state:=jsonb_set(s.state,'{pledges}',(s.state->'pledges')||jsonb_build_array(entry));
 elsif p_action='transition_pledge' then
  next_stage:=p_payload->>'status';
  select value into entity from jsonb_array_elements(s.state->'pledges') where value->>'id'=p_payload->>'id';
  if entity is null or entity->>'status'<>'pledged' or next_stage is null or next_stage not in ('received_simulated','cancelled') then raise exception 'INVALID_TRANSITION';end if;
  s.state:=jsonb_set(s.state,'{pledges}',(select jsonb_agg(case when value->>'id'=entity->>'id' then value||jsonb_build_object('status',next_stage) else value end) from jsonb_array_elements(s.state->'pledges')));
 else raise exception 'ACTION_NOT_ALLOWED';
 end if;
 s.state:=jsonb_set(s.state,'{request_events}',coalesce(s.state->'request_events','[]')||jsonb_build_array(jsonb_build_object('action',p_action,'event_at',now(),'is_sample',true)));
 update public.demo_sessions set state=s.state,revision=revision+1 where id=s.id returning * into s;
 insert into public.operation_receipts(session_id,key,action,payload,result) values(p_session,p_key,p_action,p_payload,jsonb_build_object('revision',s.revision));
 insert into public.audit_events(event_type) values(p_action);
 return s;
end $$;
alter function public.simulate_action(uuid,integer,uuid,text,jsonb) owner to waterpulse_api;
revoke all on function public.simulate_action(uuid,integer,uuid,text,jsonb) from public,anon;
grant execute on function public.simulate_action(uuid,integer,uuid,text,jsonb) to authenticated;
