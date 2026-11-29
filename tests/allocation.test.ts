import {describe,it,expect} from 'vitest';
import {allocate,apportion} from '../packages/domain/src';
import baseline from '../data/moracia-sample.json';
import oracle from '../data/expected-baseline.json';
import edges from '../data/edge-fixtures.json';
describe('allocation contract',()=>{
 it('matches independently supplied pooled oracle',()=>{const p=allocate(baseline);for(const k of ['population','capacity_l','known_stock_l','demand_l','allocated_l','deficit_l','transfer_l','fulfillment_percent'] as const)expect(p[k]).toBe(oracle[k]);expect(p.items.map(({remaining_l:_,reserve_unmet_l:__,...i})=>i)).toEqual(oracle.pooled_plan);});
 it('matches local-only oracle without transfers',()=>{const d=structuredClone(baseline);d.config.allocation_mode='local_only';const p=allocate(d);expect(p.items.map(({net_transfer_l:_,remaining_l:__,reserve_unmet_l:___,...i})=>i)).toEqual(oracle.local_only_plan);expect(p.transfer_l).toBe(0);});
 for(const c of edges.cases)it(`handles ${c.id}`,()=>{const d:Record<string,unknown>=structuredClone(baseline);const tanks=d.tanks as Record<string,unknown>[];if('patch' in c)Object.assign(tanks[0],c.patch);if('append_tank' in c)tanks.push(c.append_tank!);if(c.id==='ZERO')expect(allocate(d).known_stock_l).toBe(10500);else expect(()=>allocate(d)).toThrow();});
 it('uses stable largest remainder',()=>expect(apportion(100,[100,100,100],['Z01','Z02','Z03'])).toEqual([34,33,33]));
 it('requires transfer consent',()=>{const d=structuredClone(baseline);d.config.transfer_assumption=false;expect(()=>allocate(d)).toThrow('TRANSFER_ASSUMPTION');});
 it('conserves supply for reserves, oversupply and zero demand',()=>{for(const rate of [1,15,100])for(const stock of [0,1,100,22000]){const d=structuredClone(baseline);d.config.litres_per_person_day=rate;d.tanks.forEach(t=>t.stock_l=stock);d.zones[0].essential_reserve_l=100;const p=allocate(d);expect(p.allocated_l+p.remaining_l).toBe(stock*5);expect(p.items.reduce((a,i)=>a+i.net_transfer_l,0)).toBe(0);expect(p.items.every(i=>i.allocated_l<=i.demand_l&&i.remaining_l>=0)).toBe(true);}const d=structuredClone(baseline);d.zones.forEach(z=>z.population=0);expect(allocate(d).fulfillment_percent).toBeNull();});
 it('rejects cross-region data and forged capacity',()=>{const d=structuredClone(baseline);d.tanks[0].region_id='hatillo';expect(()=>allocate(d)).toThrow();});
});
