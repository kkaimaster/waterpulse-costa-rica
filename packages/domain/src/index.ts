import { z } from 'zod';
import sampleJson from '../../../data/moracia-sample.json';

const integer = (max: number) => z.number().int().min(0).max(max);
const timestamp = z.iso.datetime({ offset: true });
const region = z.literal('moracia');
export const datasetSchema = z.looseObject({
  schema_version:z.literal('1.0'), is_sample:z.literal(true),
  region:z.looseObject({id:region, mode:z.literal('functional_demo')}),
  config: z.looseObject({
    litres_per_person_day:z.number().min(1).max(1000).multipleOf(.001),
    horizon_days:z.number().min(.25).max(30).multipleOf(.001),
    freshness_hours:z.number().min(1).max(168), replay_at:timestamp,
    allocation_mode:z.enum(['local_only','pooled_simulation']), transfer_assumption:z.boolean(),
  }),
  zones:z.array(z.looseObject({id:z.string().regex(/^Z[0-9A-Za-z_-]{1,30}$/),region_id:region,is_sample:z.literal(true),name:z.object({en:z.string().min(1).max(100),es:z.string().min(1).max(100)}),population:integer(1_000_000).nullable(),essential_reserve_l:integer(30_000_000_000),latitude:z.number().min(-90).max(90).nullable(),longitude:z.number().min(-180).max(180).nullable()})).min(1).max(50),
  tanks:z.array(z.looseObject({id:z.string().regex(/^T[0-9A-Za-z_-]{1,30}$/),region_id:region,is_sample:z.literal(true),zone_id:z.string(),capacity_l:integer(10_000_000).positive(),stock_l:integer(10_000_000).nullable(),measured_at:timestamp.nullable(),duplicate_of:z.string().nullable(),status:z.enum(['available_sample','unavailable_sample'])})).min(1).max(100),
  deliveries:z.array(z.looseObject({id:z.string().regex(/^[D][0-9A-Za-z_-]{1,30}$/),region_id:region,zone_id:z.string(),tank_id:z.string(),litres:integer(1_000_000_000),status:z.enum(['planned','confirmed','cancelled'])})).optional(),
  requests:z.array(z.looseObject({id:z.string().regex(/^[R][0-9A-Za-z_-]{1,30}$/),region_id:region,zone_id:z.string(),litres:integer(1_000_000_000),urgency:z.string(),status:z.string(),recipient:z.string().optional(),origin:z.string().optional()})).optional(),
  campaigns:z.array(z.looseObject({id:z.string().regex(/^[F][0-9A-Za-z_-]{1,30}$/),region_id:region,zone_id:z.string(),goal_crc:integer(1_000_000_000),confirmed_support_crc:integer(1_000_000_000)})).optional(),
  pledges:z.array(z.looseObject({id:z.string().regex(/^[P][0-9A-Za-z_-]{1,30}$/),region_id:region,campaign_id:z.string(),amount_crc:integer(1_000_000_000),status:z.string(),kind:z.string()})).optional(),
}).superRefine((d,ctx)=>{
  const ids=new Set(d.zones.map(z=>z.id)), tanks=new Set(d.tanks.map(t=>t.id));
  const issue=(message:string)=>ctx.addIssue({code:'custom',message});
  if(ids.size!==d.zones.length||tanks.size!==d.tanks.length) issue('DUPLICATE_ID');
  for(const z of d.zones) if((z.latitude===null)!==(z.longitude===null)) issue('COORDINATE_PAIR');
  for(const t of d.tanks){
    if(!ids.has(t.zone_id)) issue('ZONE_REFERENCE');
    if(t.stock_l!==null&&t.stock_l>t.capacity_l) issue('CAPACITY');
    if(t.duplicate_of!==null&&(!tanks.has(t.duplicate_of)||t.duplicate_of===t.id)) issue('DUPLICATE_REFERENCE');
  }
});
export type Dataset=z.infer<typeof datasetSchema>;
export const sampleDataset = datasetSchema.parse(sampleJson) as Dataset;
export type Item={zone_id:string;demand_l:number;allocated_l:number;deficit_l:number;net_transfer_l:number;remaining_l:number;reserve_unmet_l:number};
export type Allocation={algorithm_version:'1.0';mode:Dataset['config']['allocation_mode'];replay_at:string;population:number;capacity_l:number;known_stock_l:number;demand_l:number;allocated_l:number;deficit_l:number;remaining_l:number;transfer_l:number;fulfillment_percent:number|null;items:Item[]};
export class DataBlocked extends Error { constructor(public codes:string[]){super(codes.join(', '));} }

export type TankIssue={tank_id:string;codes:string[]};
export type ZoneSummary={id:string;nombre:{en:string,es:string};population:number|null;demand_l:number|null;essential_reserve_l:number;known_stock_l:number;capacity_l:number;unknown:boolean;issues:TankIssue[]};
export type Summary={region_id:'moracia';replay_at:string;zones:ZoneSummary[];population:number|null;capacity_l:number;known_stock_l:number;demand_l:number|null;issues:TankIssue[];transfer_assumption:boolean};

const tankIssues=(d:Dataset,t:Dataset['tanks'][number]):string[]=>{
  const issues:string[]=[];
  if(t.stock_l===null)issues.push('UNKNOWN_STOCK');
  if(t.measured_at===null)issues.push('UNKNOWN_TIME');
  else{
    const age=Date.parse(d.config.replay_at)-Date.parse(t.measured_at);
    if(age<0)issues.push('FUTURE');else if(age>d.config.freshness_hours*3600000)issues.push('STALE');
  }
  const isDuplicate = t.duplicate_of!==null || d.tanks.some(o=>o.duplicate_of===t.id&&o.id!==t.id);
  if(isDuplicate)issues.push('DUPLICATE');
  if(t.status!=='available_sample')issues.push('UNAVAILABLE');
  return issues;
};

export function summarize(input:unknown):Summary{
  const d=datasetSchema.parse(input),c=d.config;
  const zones=[...d.zones].sort((a,b)=>a.id<b.id?-1:1);
  const rate=Math.round(c.litres_per_person_day*1000),days=Math.round(c.horizon_days*1000);
  const all:TankIssue[]=[];
  const zoned:ZoneSummary[]=zones.map(z=>{
    const tanks=d.tanks.filter(t=>t.zone_id===z.id);
    const issues=tanks.map(t=>({tank_id:t.id,codes:tankIssues(d,t)}));
    issues.forEach(i=>{if(i.codes.length)all.push(i);});
    const usable=tanks.filter(t=>!issues.find(i=>i.tank_id===t.id)?.codes.length);
    const demand=z.population===null?null:Number((BigInt(z.population)*BigInt(rate)*BigInt(days)+999999n)/1000000n);
    if(demand!==null&&z.essential_reserve_l>demand)throw new DataBlocked(['RESERVE_EXCEEDS_DEMAND']);
    return {id:z.id,nombre:z.name,population:z.population,demand_l:demand,essential_reserve_l:z.essential_reserve_l,
      known_stock_l:usable.reduce((a,t)=>a+(t.stock_l??0),0),capacity_l:tanks.reduce((a,t)=>a+t.capacity_l,0),
      unknown:tanks.length>usable.length||z.population===null,issues:issues.filter(i=>i.codes.length)};
  });
  const populations=zones.map(z=>z.population);
  const populationKnown = populations.length>0 && populations.every(p=>p!==null);
  return {region_id:'moracia',replay_at:c.replay_at,zones:zoned,
    population:populationKnown?populations.reduce((a,b)=>a+(b??0),0):null,
    capacity_l:d.tanks.reduce((a,t)=>a+t.capacity_l,0),
    known_stock_l:zoned.reduce((a,z)=>a+Math.round(z.known_stock_l),0),
    demand_l:zoned.some(z=>z.demand_l===null)?null:zoned.reduce((a,z)=>a+(z.demand_l??0),0),
    issues:all,transfer_assumption:c.transfer_assumption};
}
const sum=(xs:number[])=>xs.reduce((a,b)=>a+b,0);
export function apportion(pool:number,weights:number[],ids:string[]):number[]{
  const total=sum(weights), budget=Math.min(pool,total);
  if(total===0) return weights.map(()=>0);
  const shares=weights.map((w,i)=>{const n=BigInt(budget)*BigInt(w);return {i,q:Number(n/BigInt(total)),r:n%BigInt(total)};});
  let rest=budget-sum(shares.map(s=>s.q));
  for(const s of [...shares].sort((a,b)=>a.r===b.r?(ids[a.i]<ids[b.i]?-1:1):(a.r>b.r?-1:1))) if(rest>0&&s.q<weights[s.i]){s.q++;rest--;}
  return shares.map(s=>s.q);
}
export function allocate(input:unknown):Allocation {
  const d=datasetSchema.parse(input), c=d.config, issues:string[]=[];
  const duplicateIds=new Set(d.tanks.flatMap(t=>t.duplicate_of?[t.id,t.duplicate_of]:[]));
  for(const t of d.tanks){
    if(t.stock_l===null) issues.push('UNKNOWN_STOCK');
    if(t.measured_at===null) issues.push('UNKNOWN_TIME');
    else {const age=Date.parse(c.replay_at)-Date.parse(t.measured_at);if(age<0)issues.push('FUTURE');if(age>c.freshness_hours*3600000)issues.push('STALE');}
    if(duplicateIds.has(t.id))issues.push('DUPLICATE');
    if(t.status!=='available_sample')issues.push('UNAVAILABLE');
  }
  if(d.zones.some(z=>z.population===null)) issues.push('UNKNOWN_POPULATION');
  if(c.allocation_mode==='pooled_simulation'&&!c.transfer_assumption)issues.push('TRANSFER_ASSUMPTION');
  if(issues.length)throw new DataBlocked([...new Set(issues)]);
  const zones=[...d.zones].sort((a,b)=>a.id<b.id?-1:1),ids=zones.map(z=>z.id);
  const demands=zones.map(z=>Number((BigInt(z.population!)*BigInt(Math.round(c.litres_per_person_day*1000))*BigInt(Math.round(c.horizon_days*1000))+999999n)/1000000n));
  const reserves=zones.map(z=>z.essential_reserve_l);
  if(reserves.some((r,i)=>r>demands[i]))throw new DataBlocked(['RESERVE_EXCEEDS_DEMAND']);
  const stocks=zones.map(z=>sum(d.tanks.filter(t=>t.zone_id===z.id).map(t=>t.stock_l!)));
  const pool=sum(stocks),demand=sum(demands);
  let allocations:number[];
  if(c.allocation_mode==='local_only')allocations=stocks.map((s,i)=>Math.min(s,demands[i]));
  else {const first=apportion(pool,reserves,ids), remainder=apportion(pool-sum(first),demands.map((n,i)=>n-first[i]),ids);allocations=first.map((n,i)=>n+remainder[i]);}
  // Transfers describe only matched movements. Surplus stays at its source.
  let imports=sum(allocations.map((a,i)=>Math.max(0,a-stocks[i])));
  const items=zones.map((z,i)=>{
    const need=Math.max(0,allocations[i]-stocks[i]);
    const exported=c.allocation_mode==='local_only'?0:Math.min(Math.max(0,stocks[i]-allocations[i]),imports);
    imports-=exported;
    return {zone_id:z.id,demand_l:demands[i],allocated_l:allocations[i],deficit_l:demands[i]-allocations[i],net_transfer_l:need-exported,remaining_l:stocks[i]+need-exported-allocations[i],reserve_unmet_l:Math.max(0,reserves[i]-allocations[i])};
  });
  const allocated=sum(allocations);
  return {algorithm_version:'1.0',mode:c.allocation_mode,replay_at:c.replay_at,population:sum(zones.map(z=>z.population!)),capacity_l:sum(d.tanks.map(t=>t.capacity_l)),known_stock_l:pool,demand_l:demand,allocated_l:allocated,deficit_l:demand-allocated,remaining_l:pool-allocated,transfer_l:sum(items.map(i=>Math.max(0,i.net_transfer_l))),fulfillment_percent:demand?Math.round(allocated/demand*10000)/100:null,items};
}
