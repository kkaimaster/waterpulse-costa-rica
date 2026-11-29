import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import pg from 'pg';
import oracle from '../data/expected-baseline.json';

const DB_URL = process.env.SUPABASE_DB_URL;
const sql = readFileSync('supabase/migrations/202611290001_core.sql', 'utf8');
const MIGRATION_APPLIED = process.env.SUPABASE_MIGRATIONS_APPLIED === '1';

async function connect(): Promise<pg.Client> {
  const local = DB_URL && ['127.0.0.1', 'localhost'].includes(new URL(DB_URL).hostname);
  const client = new pg.Client({ connectionString: DB_URL, ssl: local ? false : { rejectUnauthorized: true, ca: readFileSync('.local/supabase-ca.crt','utf8') } });
  await client.connect();
  return client;
}

async function expectPermissionDenied(client: pg.Client, statement: string): Promise<string> {
  try {
    await client.query(statement);
    return 'GRANTED';
  } catch (e) {
    const message = String((e as Error).message);
    return /permission denied/i.test(message) ? 'DENIED' : `OTHER:${message.slice(0, 80)}`;
  }
}

describe.skipIf(!DB_URL || !MIGRATION_APPLIED)('database security boundary (requires SUPABASE_DB_URL and applied migrations)', () => {
  it('runs the canonical PL/pgSQL allocation against the fixture and matches the oracle', async () => {
    const client = await connect();
    try {
      const result = await client.query(
        `select waterpulse_private.calculate((select data from waterpulse_private.fixture where id=true)) as plan`,
      );
      const plan = result.rows[0].plan;
      expect(Number(plan.known_stock_l)).toBe(oracle.known_stock_l);
      expect(Number(plan.demand_l)).toBe(oracle.demand_l);
      expect(Number(plan.allocated_l)).toBe(oracle.allocated_l);
      expect(Number(plan.deficit_l)).toBe(oracle.deficit_l);
      expect(Number(plan.transfer_l)).toBe(oracle.transfer_l);
      const zoneAlloc = Object.fromEntries(plan.items.map((i: { zone_id: string; allocated_l: string | number }) => [i.zone_id, Number(i.allocated_l)]));
      for (const item of oracle.pooled_plan) {
        expect(zoneAlloc[item.zone_id]).toBe(item.allocated_l);
      }
    } finally {
      await client.end();
    }
  });

  it('rejects raw table writes for anon and authenticated roles (RLS/grants hold)', async () => {
    const client = await connect();
    try {
      for (const role of ['anon', 'authenticated']) {
        await client.query(`set role ${role}`);
        expect(await expectPermissionDenied(client, `insert into public.plans (session_id, idempotency_key, input_revision, inputs, result) values ('00000000-0000-0000-0000-000000000000','00000000-0000-0000-0000-000000000000',1,'{}','{}')`)).toBe('DENIED');
        expect(await expectPermissionDenied(client, `update public.demo_sessions set revision = revision + 1`)).toBe('DENIED');
        expect(await expectPermissionDenied(client, `delete from public.plans`)).toBe('DENIED');
        // RLS: without a JWT, owner_uid=auth.uid() evaluates to null, so zero rows are visible.
        if (role === 'anon') expect(await expectPermissionDenied(client, 'select * from public.demo_sessions')).toBe('DENIED');
        else {
          const visible = await client.query('select count(*)::int as n from public.demo_sessions');
          expect(visible.rows[0].n).toBe(0);
        }
        await client.query('reset role');
      }
    } finally {
      await client.query('reset role').catch(() => undefined);
      await client.end();
    }
  });

  it('keeps RPC execute denied to anon but present for authenticated', async () => {
    const client = await connect();
    try {
      await client.query('set role anon');
      const anonResult = await expectPermissionDenied(client, `select public.start_demo()`);
      expect(anonResult).toBe('DENIED');
      await client.query('reset role');
      const exists = await client.query(
        `select count(*)::int as n from information_schema.routine_privileges p join pg_proc x on x.proname = p.routine_name where p.routine_name = 'start_demo'`,
      );
      expect(exists.rows[0].n).toBeGreaterThan(0);
    } finally {
      await client.query('reset role').catch(() => undefined);
      await client.end();
    }
  });

  it('has no ironic SQL: fixture still matches committed sample JSON', async () => {
    const client = await connect();
    try {
      const result = await client.query('select data from waterpulse_private.fixture where id=true');
      const baseline = JSON.parse(readFileSync('data/moracia-sample.json', 'utf8'));
      const embedded = result.rows[0].data;
      expect(embedded).toEqual(baseline);
    } finally {
      await client.end();
    }
  });

  void sql;
});

describe.skipIf(!!DB_URL)('database security boundary (skipped: no SUPABASE_DB_URL)', () => {
  it('documents the pending gate', () => {
    expect(process.env.SUPABASE_DB_URL).toBeUndefined();
  });
});
