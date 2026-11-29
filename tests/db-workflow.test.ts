import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import pg from 'pg';
import baseline from '../data/moracia-sample.json';
import oracle from '../data/expected-baseline.json';

const uri=process.env.SUPABASE_DB_URL;
const enabled=!!uri&&process.env.SUPABASE_MIGRATIONS_APPLIED==='1';
async function transaction(run:(c:pg.Client)=>Promise<void>) {
  const local=uri&&['127.0.0.1','localhost'].includes(new URL(uri).hostname);
  const c=new pg.Client({connectionString:uri,ssl:local?false:{rejectUnauthorized:true,ca:readFileSync('.local/supabase-ca.crt','utf8')}});
  await c.connect();
  try {await c.query('begin');await run(c);}finally {await c.query('rollback');await c.end();}
}
const a='6c74c1b4-9115-491e-a9e4-f33e0f6fe8a1',b='6c74c1b4-9115-491e-a9e4-f33e0f6fe8b2';
async function identity(c:pg.Client,id:string){await c.query('reset role');await c.query("select set_config('request.jwt.claim.sub',$1,true)",[id]);await c.query('set local role authenticated');}
async function rejected(c:pg.Client,sql:string,args:unknown[],code:string) {
  await c.query('savepoint refused');
  try {await c.query(sql,args);throw new Error('Unexpected success');}
  catch(e){await c.query('rollback to savepoint refused');expect((e as Error).message).toMatch(code);}
}
describe.skipIf(!enabled)('database workflows with rollback-only fictional identities',()=>{
  it('saves, retries, retrieves, conflicts and isolates two owners',()=>transaction(async c=>{
    await c.query('insert into auth.users(id) values($1),($2)',[a,b]);
    await identity(c,a);
    const s=(await c.query('select * from public.start_demo()')).rows[0];
    expect(s.owner_uid).toBe(a);
    const key='938f778b-f7dc-40c0-a7bc-b7ebf3726e62';
    const p=(await c.query('select * from public.save_plan($1,$2,$3)',[s.id,s.revision,key])).rows[0];
    expect(p.result.allocated_l).toBe(oracle.allocated_l);
    expect(p.result.items.map((i:{allocated_l:number})=>i.allocated_l)).toEqual(oracle.pooled_plan.map(i=>i.allocated_l));
    const retry=(await c.query('select * from public.save_plan($1,$2,$3)',[s.id,s.revision,key])).rows[0];
    expect(retry.id).toBe(p.id);
    expect((await c.query('select result from public.plans where id=$1',[p.id])).rows[0].result).toEqual(p.result);
    await c.query("select public.update_config($1,$2,'local_only',false,15,1)",[s.id,s.revision]);
    await rejected(c,'select public.save_plan($1,$2,$3)',[s.id,s.revision,crypto.randomUUID()],'REVISION_CONFLICT');
    await rejected(c,'select public.save_plan($1,$2,$3)',[s.id,s.revision+1,key],'KEY_REUSE');
    await identity(c,b);
    const sb=(await c.query('select * from public.start_demo()')).rows[0];
    expect(sb.id).not.toBe(s.id);
    expect((await c.query('select * from public.plans where id=$1',[p.id])).rowCount).toBe(0);
    await rejected(c,'select public.save_plan($1,$2,$3)',[s.id,2,crypto.randomUUID()],'SESSION_UNAVAILABLE');
    await c.query('select public.delete_demo($1)',[s.id]);
    await identity(c,a);
    expect((await c.query('select * from public.demo_sessions where id=$1',[s.id])).rowCount).toBe(1);
  }));
  it('blocks every unsafe fixture on the server and accepts known zero',()=>transaction(async c=>{
    for(const [field,value,code] of [['stock_l',null,'UNKNOWN'],['stock_l',23000,'CAPACITY'],['measured_at','2026-11-26T16:00:00Z','STALE'],['measured_at','2026-11-29T16:00:00Z','FUTURE'],['duplicate_of','T02','DUPLICATE']] as const){
      const d=structuredClone(baseline);Object.assign(d.tanks[0],{[field]:value});
      await rejected(c,'select waterpulse_private.calculate($1::jsonb)',[JSON.stringify(d)],code);
    }
    const d=structuredClone(baseline);d.tanks[0].stock_l=0;
    expect((await c.query('select waterpulse_private.calculate($1::jsonb) as p',[JSON.stringify(d)])).rows[0].p.known_stock_l).toBe(10500);
  }));
  it('validates edits, preserves unknown, and blocks expired owners',()=>transaction(async c=>{
    await c.query('insert into auth.users(id) values($1)',[a]);await identity(c,a);
    const s=(await c.query('select * from public.start_demo()')).rows[0];
    await rejected(c,"select public.record_stock($1,1,'T01',23000,'2026-11-28T16:00:00Z')",[s.id],'CAPACITY');
    const updated=(await c.query("select * from public.record_stock($1,1,'T01',0,'2026-11-28T16:00:00Z')",[s.id])).rows[0];
    expect(updated.state.tanks[0].stock_l).toBe(0);
    await c.query("select public.record_stock($1,2,'T01',null,null)",[s.id]);
    await rejected(c,'select public.save_plan($1,3,$2)',[s.id,crypto.randomUUID()],'UNKNOWN');
    await c.query('reset role');await c.query("update public.demo_sessions set expires_at=now()-interval '1 day' where id=$1",[s.id]);await identity(c,a);
    expect((await c.query('select * from public.demo_sessions')).rowCount).toBe(0);
    await rejected(c,'select public.save_plan($1,3,$2)',[s.id,crypto.randomUUID()],'SESSION_UNAVAILABLE');
  }));
  it('derives requests, confirms stock once, and separates simulated funding',()=>transaction(async c=>{
    await c.query('insert into auth.users(id) values($1)',[a]);await identity(c,a);
    let s=(await c.query('select * from public.start_demo()')).rows[0];
    const plan=(await c.query('select * from public.save_plan($1,1,$2)',[s.id,crypto.randomUUID()])).rows[0];
    const act=async(action:string,payload:Record<string,unknown>,key=crypto.randomUUID())=>{
      s=(await c.query('select * from public.simulate_action($1,$2,$3,$4,$5::jsonb)',[s.id,s.revision,key,action,JSON.stringify(payload)])).rows[0];return s;
    };
    await act('create_request',{plan_id:plan.id,zone_id:'Z01'});
    const request=s.state.requests.at(-1);expect(request.litres).toBe(2800);
    await act('transition_request',{id:request.id,status:'acknowledged'});
    await act('schedule_delivery',{request_id:request.id,tank_id:'T01',litres:2800});
    expect(s.state.tanks[0].stock_l).toBe(1500);
    const delivery=s.state.deliveries.at(-1),key=crypto.randomUUID();
    await act('confirm_delivery',{id:delivery.id},key);
    expect(s.state.tanks[0].stock_l).toBe(4300);
    const revision=s.revision;
    await act('confirm_delivery',{id:delivery.id},key);
    expect(s.revision).toBe(revision);expect(s.state.tanks[0].stock_l).toBe(4300);
    await rejected(c,'select public.simulate_action($1,$2,$3,$4,$5::jsonb)',[s.id,s.revision,crypto.randomUUID(),'confirm_delivery',JSON.stringify({id:delivery.id})],'DELIVERY_NOT_PLANNED');
    await act('transition_request',{id:request.id,status:'resolved'});
    const before=(await c.query('select public.preview_plan($1) as p',[s.id])).rows[0].p;
    await act('create_pledge',{campaign_id:'F01',kind:'materials',amount_crc:20000});
    expect(s.state.pledges.at(-1).status).toBe('pledged');
    const pledge=s.state.pledges.at(-1);
    await act('transition_pledge',{id:pledge.id,status:'received_simulated'});
    const after=(await c.query('select public.preview_plan($1) as p',[s.id])).rows[0].p;
    expect(after).toEqual(before);
  }));
});
