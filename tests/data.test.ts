import { describe, it, expect } from 'vitest';
import { researchRegions, sources, getSource, getRegion } from '../packages/research/src';
import { summarize, sampleDataset, allocate, DataBlocked } from '../packages/domain/src';
import { readFileSync } from 'node:fs';
import baseline from '../data/moracia-sample.json';
import oracle from '../data/expected-baseline.json';
import edges from '../data/edge-fixtures.json';

describe('research dataset contract', () => {
  it('exposes exactly nine read-only research regions', () => {
    expect(researchRegions).toHaveLength(9);
    const ids = new Set(researchRegions.map((r) => r.id));
    expect(ids.size).toBe(9);
    for (const r of researchRegions) {
      expect(r.mode).toBe('research_only');
      expect(r.implementation_status).toBe('not_implemented');
      expect(r.source_ids.length).toBeGreaterThan(0);
      if ((r.latitude === null) !== (r.longitude === null)) throw new Error(`half coordinates ${r.id}`);
      for (const sid of r.source_ids) expect(getSource(sid), `source ${sid}`).toBeDefined();
    }
  });
  it('resolves regions by slug and sources by id', () => {
    expect(researchRegions).toHaveLength(9);
    expect(sources.length).toBe(32);
    expect(getRegion('iguanita')?.name).toBe('Iguanita');
    expect(getRegion('unknown-place')).toBeUndefined();
    expect(getSource('G')?.publisher).toBe('Minds On Fire');
  });
  it('keeps unverified research numbers null, not zero', () => {
    const anyNull = researchRegions.some((r) => r.population === null && r.proposed_cost_crc === null);
    expect(anyNull).toBe(true);
    for (const r of researchRegions) {
      expect(r.population !== 0 || r.population === null).toBe(true);
    }
  });
});

describe('oracle self-consistency', () => {
  it('pooled and local plans conserve litres', () => {
    const pooledSum = oracle.pooled_plan.reduce((a, i) => a + i.allocated_l, 0);
    const pooledDeficit = oracle.pooled_plan.reduce((a, i) => a + i.deficit_l, 0);
    const localSum = oracle.local_only_plan.reduce((a, i) => a + i.allocated_l, 0);
    expect(pooledSum).toBe(oracle.known_stock_l);
    expect(pooledSum + pooledDeficit).toBe(oracle.demand_l);
    expect(localSum).toBeLessThanOrEqual(oracle.known_stock_l);
    const net = oracle.pooled_plan.reduce((a, i) => a + i.net_transfer_l, 0);
    expect(net).toBe(0);
    expect(oracle.planned_delivery_not_counted_l).toBe(5000);
  });
});

describe('migration fixture parity', () => {
  it('embedded SQL fixture equals the committed sample JSON', () => {
    const sql = readFileSync('supabase/migrations/202611290001_core.sql', 'utf8');
    const start = sql.indexOf('$fixture$') + '$fixture$'.length;
    const end = sql.indexOf('$fixture$', start);
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    const embedded = JSON.parse(sql.slice(start, end));
    expect(embedded).toEqual(baseline);
  });
});

describe('summary contract', () => {
  it('reports full known baseline', () => {
    const s = summarize(baseline);
    expect(s.population).toBe(1500);
    expect(s.known_stock_l).toBe(12000);
    expect(s.demand_l).toBe(22500);
    expect(s.issues).toHaveLength(0);
    expect(s.capacity_l).toBe(110000);
  });
  it('keeps known zero distinct from unknown and reports partial volumes', () => {
    const zero = structuredClone(sampleDataset);
    const t01 = zero.tanks.find((t) => t.id === 'T01')!;
    t01.stock_l = 0;
    const s = summarize(zero);
    expect(s.issues).toHaveLength(0);
    expect(s.known_stock_l).toBe(10500);
    expect(s.zones.find((z) => z.id === 'Z01')!.known_stock_l).toBe(0);

    const missing = structuredClone(sampleDataset) as { tanks: { id: string; stock_l: number | null }[] };
    missing.tanks.find((t) => t.id === 'T01')!.stock_l = null;
    const s2 = summarize(missing as unknown as typeof sampleDataset);
    expect(s2.issues.map((i) => `${i.tank_id}:${i.codes.join('+')}`).sort()).toEqual(['T01:UNKNOWN_STOCK']);
    expect(s2.known_stock_l).toBe(10500);
    expect(s2.issues.length === 0 ? allocate(missing) : null).toBeNull();

    const stale = structuredClone(sampleDataset) as typeof sampleDataset;
    stale.tanks[0].measured_at = '2026-11-26T16:00:00Z';
    const s3 = summarize(stale);
    expect(s3.issues[0].codes).toContain('STALE');
    expect(() => allocate(stale)).toThrow(DataBlocked);
  });
  it('excludes unresolved duplicate pair from usable stock', () => {
    const dup = structuredClone(sampleDataset) as typeof sampleDataset;
    const dupCase = edges.cases.find((c) => c.id === 'DUPLICATE')!;
    if (!('append_tank' in dupCase)) throw new Error('fixture missing append_tank');
    (dup as unknown as { tanks: unknown[] }).tanks.push(dupCase.append_tank);
    const s = summarize(dup);
    expect(s.issues.map((i) => i.tank_id).sort()).toEqual(['T01', 'T08']);
    expect(s.known_stock_l).toBe(10500);
    expect(() => allocate(dup)).toThrow(DataBlocked);
  });
});
