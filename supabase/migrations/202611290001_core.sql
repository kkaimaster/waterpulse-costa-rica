-- Fictional Moracia sessions only. Apply after review to the selected project.
create schema if not exists waterpulse_private;
revoke all on schema waterpulse_private from public, anon, authenticated;
do $$ begin if not exists(select from pg_roles where rolname='waterpulse_api') then create role waterpulse_api nologin noinherit; end if; end $$;
grant usage on schema public, auth, waterpulse_private to waterpulse_api;
grant execute on function auth.uid() to waterpulse_api;
create table waterpulse_private.fixture (id boolean primary key default true check(id), data jsonb not null);
insert into waterpulse_private.fixture values(true, $fixture${"schema_version": "1.0", "dataset_id": "moracia-demo-v1", "is_sample": true, "notice": {"en": "Fictional records; not actual tank sites or government allocations. Replay clock is fixed for demonstration.", "es": "Registros ficticios; no son ubicaciones reales de tanques ni asignaciones del Gobierno. Reloj de simulaci\u00c3\u00b3n fijo."}, "region": {"id": "moracia", "name": "Moracia", "mode": "functional_demo", "locality": "San Antonio, Nicoya, Guanacaste, Costa Rica", "timezone": "America/Costa_Rica", "country_code": "CR"}, "config": {"litres_per_person_day": 15, "horizon_days": 1, "freshness_hours": 24, "replay_at": "2026-11-28T16:00:00Z", "allocation_mode": "pooled_simulation", "transfer_assumption": true, "critical_hours": 24, "fx_crc_per_usd": "444.225", "fx_date": null, "fx_status": "illustrative_undated", "installed_cost_crc": 4500000, "estimated_tank_purchase_crc": 2153581, "allow_real_payments": false, "allow_external_alerts": false}, "zones": [{"id": "Z01", "region_id": "moracia", "name": {"en": "Central Moracia", "es": "Moracia central"}, "population": 400, "priority": 0, "essential_reserve_l": 0, "latitude": null, "longitude": null, "is_sample": true}, {"id": "Z02", "region_id": "moracia", "name": {"en": "Northern Moracia", "es": "Moracia norte"}, "population": 300, "priority": 0, "essential_reserve_l": 0, "latitude": null, "longitude": null, "is_sample": true}, {"id": "Z03", "region_id": "moracia", "name": {"en": "Southern Moracia", "es": "Moracia sur"}, "population": 250, "priority": 0, "essential_reserve_l": 0, "latitude": null, "longitude": null, "is_sample": true}, {"id": "Z04", "region_id": "moracia", "name": {"en": "Western Moracia", "es": "Moracia oeste"}, "population": 250, "priority": 0, "essential_reserve_l": 0, "latitude": null, "longitude": null, "is_sample": true}, {"id": "Z05", "region_id": "moracia", "name": {"en": "Monte Gal\u00c3\u00a1n", "es": "Monte Gal\u00c3\u00a1n"}, "population": 300, "priority": 0, "essential_reserve_l": 0, "latitude": null, "longitude": null, "is_sample": true}], "tanks": [{"id": "T01", "region_id": "moracia", "zone_id": "Z01", "capacity_l": 22000, "stock_l": 1500, "measured_at": "2026-11-28T16:00:00Z", "duplicate_of": null, "status": "available_sample", "is_sample": true}, {"id": "T02", "region_id": "moracia", "zone_id": "Z02", "capacity_l": 22000, "stock_l": 3000, "measured_at": "2026-11-28T16:00:00Z", "duplicate_of": null, "status": "available_sample", "is_sample": true}, {"id": "T03", "region_id": "moracia", "zone_id": "Z03", "capacity_l": 22000, "stock_l": 2500, "measured_at": "2026-11-28T16:00:00Z", "duplicate_of": null, "status": "available_sample", "is_sample": true}, {"id": "T04", "region_id": "moracia", "zone_id": "Z04", "capacity_l": 22000, "stock_l": 2000, "measured_at": "2026-11-28T16:00:00Z", "duplicate_of": null, "status": "available_sample", "is_sample": true}, {"id": "T05", "region_id": "moracia", "zone_id": "Z05", "capacity_l": 22000, "stock_l": 3000, "measured_at": "2026-11-28T16:00:00Z", "duplicate_of": null, "status": "available_sample", "is_sample": true}], "deliveries": [{"id": "D01", "region_id": "moracia", "zone_id": "Z01", "tank_id": "T01", "litres": 5000, "status": "planned", "is_sample": true}], "requests": [{"id": "R01", "region_id": "moracia", "zone_id": "Z01", "litres": 4500, "urgency": "critical", "status": "open", "recipient": "AyA (simulated)", "is_sample": true, "origin": "historical_sample_request"}], "campaigns": [{"id": "F01", "region_id": "moracia", "zone_id": "Z05", "goal_crc": 4500000, "confirmed_support_crc": 0, "is_sample": true}], "pledges": [{"id": "P01", "region_id": "moracia", "campaign_id": "F01", "amount_crc": 50000, "status": "pledged", "kind": "individual", "is_sample": true}]}$fixture$::jsonb);
grant select on waterpulse_private.fixture to waterpulse_api;
create table public.demo_sessions (
 id uuid primary key default gen_random_uuid(), owner_uid uuid not null unique references auth.users(id) on delete cascade,
 region_id text not null default 'moracia' check(region_id='moracia'), is_sample boolean not null default true check(is_sample),
 revision integer not null default 1 check(revision>0), state jsonb not null,
 created_at timestamptz not null default now(), expires_at timestamptz not null default now()+interval '30 days'
);
create table public.plans (
 id uuid primary key default gen_random_uuid(), session_id uuid not null references public.demo_sessions(id) on delete cascade,
 region_id text not null default 'moracia' check(region_id='moracia'), is_sample boolean not null default true check(is_sample),
 idempotency_key uuid not null, input_revision integer not null, inputs jsonb not null, result jsonb not null,
 created_at timestamptz not null default now(), unique(session_id,idempotency_key)
);
create index plans_session_created on public.plans(session_id,created_at desc);
create table public.audit_events(id bigint generated always as identity primary key, event_type text not null, created_at timestamptz not null default now());
alter table public.demo_sessions enable row level security;
alter table public.plans enable row level security;
alter table public.audit_events enable row level security;
create policy own_session on public.demo_sessions to authenticated,waterpulse_api using(owner_uid=auth.uid() and expires_at>now()) with check(owner_uid=auth.uid() and expires_at>now() and region_id='moracia');
create policy own_plan on public.plans to authenticated,waterpulse_api using(exists(select 1 from public.demo_sessions s where s.id=session_id and s.owner_uid=auth.uid() and s.expires_at>now())) with check(exists(select 1 from public.demo_sessions s where s.id=session_id and s.owner_uid=auth.uid() and s.expires_at>now()));
create policy append_audit on public.audit_events for insert to waterpulse_api with check(true);
revoke all on public.demo_sessions, public.plans, public.audit_events from public,anon,authenticated;
grant select on public.demo_sessions,public.plans to authenticated;
grant select,insert,update,delete on public.demo_sessions to waterpulse_api;
grant select,insert,delete on public.plans to waterpulse_api;
grant insert on public.audit_events to waterpulse_api;
grant usage on sequence public.audit_events_id_seq to waterpulse_api;
create function waterpulse_private.apportion(budget bigint, weights bigint[], ids text[]) returns bigint[] language plpgsql immutable set search_path='' as $$
declare total bigint:=0; shares bigint[]:=array[]::bigint[]; remainders numeric[]:=array[]::numeric[]; i integer; j integer; best integer; left_over bigint;
begin
 foreach i in array array(select generate_subscripts(weights,1)) loop total:=total+weights[i]; end loop;
 budget:=least(budget,total);left_over:=budget;
 for i in 1..array_length(weights,1) loop
 if total=0 then shares[i]:=0;remainders[i]:=0;else shares[i]:=floor(budget::numeric*weights[i]/total);remainders[i]:=mod(budget::numeric*weights[i],total);end if;left_over:=left_over-shares[i];end loop;
 while left_over>0 loop best:=null;for j in 1..array_length(weights,1) loop if shares[j]<weights[j] and (best is null or remainders[j]>remainders[best] or (remainders[j]=remainders[best] and ids[j]<ids[best])) then best:=j;end if;end loop;
 shares[best]:=shares[best]+1;remainders[best]:=-1;left_over:=left_over-1;end loop;return shares;
end $$;
create function waterpulse_private.calculate(d jsonb) returns jsonb language plpgsql immutable set search_path='' as $$
declare c jsonb:=d->'config'; z jsonb;t jsonb; ids text[]:=array[]::text[]; demands bigint[]:=array[]::bigint[]; reserves bigint[]:=array[]::bigint[]; stocks bigint[]:=array[]::bigint[]; allocations bigint[]; first_pass bigint[]; remaining bigint[]:=array[]::bigint[]; items jsonb:='[]';i integer:=0;j integer;pop bigint:=0;capacity bigint:=0;pool bigint:=0;demand bigint:=0;allocated bigint:=0;imports bigint:=0;exports bigint;need bigint;rate numeric;days numeric;fresh numeric;replay timestamptz;mode text:=c->>'allocation_mode';
begin
 if d->>'schema_version' is distinct from '1.0' or d->>'is_sample' is distinct from 'true' or d#>>'{region,id}' is distinct from 'moracia' or d#>>'{region,mode}' is distinct from 'functional_demo' then raise exception 'INVALID_SCOPE';end if;
 if jsonb_typeof(d->'zones') is distinct from 'array' or jsonb_typeof(d->'tanks') is distinct from 'array' or jsonb_array_length(d->'zones') not between 1 and 50 or jsonb_array_length(d->'tanks') not between 1 and 100 then raise exception 'INVALID_SIZE';end if;
 rate:=(c->>'litres_per_person_day')::numeric;days:=(c->>'horizon_days')::numeric;fresh:=(c->>'freshness_hours')::numeric;replay:=(c->>'replay_at')::timestamptz;
 if rate is null or days is null or fresh is null or replay is null or rate not between 1 and 1000 or days not between .25 and 30 or fresh not between 1 and 168 or rate<>round(rate,3) or days<>round(days,3) then raise exception 'INVALID_CONFIG';end if;
 if mode is null or mode not in ('local_only','pooled_simulation') or (mode='pooled_simulation' and c->>'transfer_assumption' is distinct from 'true') then raise exception 'TRANSFER_ASSUMPTION';end if;
 for z in select value from jsonb_array_elements(d->'zones') order by value->>'id' loop
 i:=i+1;ids[i]:=z->>'id';if ids[i] is null or ids[i]!~'^Z[0-9A-Za-z_-]{1,30}$' or ids[i]=any(ids[1:i-1]) or z->>'region_id' is distinct from 'moracia' or z->>'is_sample' is distinct from 'true' then raise exception 'INVALID_ZONE';end if;
 if z->>'population' is null or (z->>'population')::numeric not between 0 and 1000000 or (z->>'population')::numeric<>trunc((z->>'population')::numeric) then raise exception 'UNKNOWN_OR_INVALID_POPULATION';end if;
 pop:=pop+(z->>'population')::bigint;demands[i]:=ceil((z->>'population')::numeric*rate*days);demand:=demand+demands[i];reserves[i]:=(z->>'essential_reserve_l')::bigint;
 if reserves[i] is null or reserves[i]<0 or reserves[i]>demands[i] or (z->>'essential_reserve_l')::numeric<>reserves[i] then raise exception 'INVALID_RESERVE';end if;stocks[i]:=0;
 end loop;
 if (select count(*)<>count(distinct value->>'id') from jsonb_array_elements(d->'tanks')) then raise exception 'DUPLICATE_ID';end if;
 for t in select value from jsonb_array_elements(d->'tanks') loop
 j:=array_position(ids,t->>'zone_id');if j is null or t->>'id' is null or t->>'id'!~'^T[0-9A-Za-z_-]{1,30}$' or t->>'region_id' is distinct from 'moracia' or t->>'is_sample' is distinct from 'true' then raise exception 'INVALID_TANK';end if;
 if t->>'duplicate_of' is not null then raise exception 'DUPLICATE';end if;
 if t->>'stock_l' is null or t->>'measured_at' is null then raise exception 'UNKNOWN_STOCK_OR_TIME';end if;
 if t->>'capacity_l' is null or (t->>'capacity_l')::numeric not between 1 and 10000000 or (t->>'stock_l')::numeric not between 0 and (t->>'capacity_l')::numeric or (t->>'capacity_l')::numeric<>trunc((t->>'capacity_l')::numeric) or (t->>'stock_l')::numeric<>trunc((t->>'stock_l')::numeric) then raise exception 'CAPACITY';end if;
 if t->>'status' is distinct from 'available_sample' then raise exception 'UNAVAILABLE';end if;
 if (t->>'measured_at')::timestamptz>replay then raise exception 'FUTURE';end if;
 if extract(epoch from replay-(t->>'measured_at')::timestamptz)>fresh*3600 then raise exception 'STALE';end if;
 capacity:=capacity+(t->>'capacity_l')::bigint;stocks[j]:=stocks[j]+(t->>'stock_l')::bigint;pool:=pool+(t->>'stock_l')::bigint;
 end loop;
 if mode='local_only' then for j in 1..i loop allocations[j]:=least(stocks[j],demands[j]);end loop;
 else first_pass:=waterpulse_private.apportion(pool,reserves,ids);for j in 1..i loop allocated:=allocated+first_pass[j];remaining[j]:=demands[j]-first_pass[j];end loop;allocations:=waterpulse_private.apportion(pool-allocated,remaining,ids);for j in 1..i loop allocations[j]:=allocations[j]+first_pass[j];end loop;end if;
 allocated:=0;for j in 1..i loop allocated:=allocated+allocations[j];imports:=imports+greatest(0,allocations[j]-stocks[j]);end loop;
 for j in 1..i loop need:=greatest(0,allocations[j]-stocks[j]);exports:=case when mode='local_only' then 0 else least(greatest(0,stocks[j]-allocations[j]),imports) end;imports:=imports-exports;
 items:=items||jsonb_build_array(jsonb_build_object('zone_id',ids[j],'demand_l',demands[j],'allocated_l',allocations[j],'deficit_l',demands[j]-allocations[j],'net_transfer_l',need-exports,'remaining_l',stocks[j]+need-exports-allocations[j],'reserve_unmet_l',greatest(0,reserves[j]-allocations[j])));end loop;
 return jsonb_build_object('algorithm_version','1.0','mode',mode,'replay_at',c->>'replay_at','population',pop,'capacity_l',capacity,'known_stock_l',pool,'demand_l',demand,'allocated_l',allocated,'deficit_l',demand-allocated,'remaining_l',pool-allocated,'transfer_l',(select sum(greatest(0,(value->>'net_transfer_l')::bigint)) from jsonb_array_elements(items)),'fulfillment_percent',case when demand=0 then null else round(allocated::numeric/demand*100,2) end,'items',items);
end $$;
revoke all on all functions in schema waterpulse_private from public,anon,authenticated;
grant execute on all functions in schema waterpulse_private to waterpulse_api;
create function public.start_demo() returns public.demo_sessions language plpgsql security definer set search_path='' as $$
declare s public.demo_sessions;
begin
 if auth.uid() is null then raise exception 'AUTH_REQUIRED';end if;
 select * into s from public.demo_sessions where owner_uid=auth.uid();if found then return s;end if;
 insert into public.demo_sessions(owner_uid,state) select auth.uid(),data from waterpulse_private.fixture on conflict(owner_uid) do nothing returning * into s;
 if s.id is null then select * into s from public.demo_sessions where owner_uid=auth.uid();end if;
 if s.id is null then raise exception 'SESSION_EXPIRED';end if;
 insert into public.audit_events(event_type) values('start_demo');return s;
end $$;
create function public.save_plan(p_session uuid,p_revision integer,p_key uuid) returns public.plans language plpgsql security definer set search_path='' as $$
declare s public.demo_sessions;p public.plans;r jsonb;
begin
 select * into s from public.demo_sessions where id=p_session and owner_uid=auth.uid() and expires_at>now() for update;
 if not found then raise exception 'SESSION_UNAVAILABLE';end if;
 select * into p from public.plans where session_id=p_session and idempotency_key=p_key;
 if found then if p.input_revision<>p_revision then raise exception 'KEY_REUSE';end if;return p;end if;
 if s.revision<>p_revision then raise exception 'REVISION_CONFLICT';end if;
 if (select count(*) from public.plans where session_id=p_session)>=100 then raise exception 'PLAN_LIMIT';end if;
 r:=waterpulse_private.calculate(s.state);
 insert into public.plans(session_id,idempotency_key,input_revision,inputs,result) values(p_session,p_key,p_revision,s.state,r) returning * into p;
 insert into public.audit_events(event_type) values('save_plan');return p;
end $$;
create function public.update_config(p_session uuid,p_revision integer,p_mode text,p_transfer boolean,p_rate numeric,p_days numeric) returns public.demo_sessions language plpgsql security definer set search_path='' as $$
declare s public.demo_sessions;
begin
 select * into s from public.demo_sessions where id=p_session and owner_uid=auth.uid() for update;
 if not found then raise exception 'SESSION_UNAVAILABLE';end if;
 if s.revision<>p_revision then raise exception 'REVISION_CONFLICT';end if;
 s.state:=jsonb_set(s.state,'{config}',(s.state->'config')||jsonb_build_object('allocation_mode',p_mode,'transfer_assumption',p_transfer,'litres_per_person_day',p_rate,'horizon_days',p_days));
 perform waterpulse_private.calculate(s.state);
 update public.demo_sessions set state=s.state,revision=revision+1 where id=s.id returning * into s;
 insert into public.audit_events(event_type) values('update_config');return s;
end $$;
create function public.delete_demo(p_session uuid) returns void language plpgsql security definer set search_path='' as $$
begin delete from public.demo_sessions where id=p_session and owner_uid=auth.uid();insert into public.audit_events(event_type) values('delete_demo');end $$;
alter function public.start_demo() owner to waterpulse_api;
alter function public.save_plan(uuid,integer,uuid) owner to waterpulse_api;
alter function public.update_config(uuid,integer,text,boolean,numeric,numeric) owner to waterpulse_api;
alter function public.delete_demo(uuid) owner to waterpulse_api;
revoke all on function public.start_demo(),public.save_plan(uuid,integer,uuid),public.update_config(uuid,integer,text,boolean,numeric,numeric),public.delete_demo(uuid) from public,anon;
grant execute on function public.start_demo(),public.save_plan(uuid,integer,uuid),public.update_config(uuid,integer,text,boolean,numeric,numeric),public.delete_demo(uuid) to authenticated;
-- Maintenance must run as the approved database administrator, never as a browser RPC:
-- delete from public.demo_sessions where expires_at <= now();
-- delete from public.audit_events where created_at < now()-interval '90 days';
