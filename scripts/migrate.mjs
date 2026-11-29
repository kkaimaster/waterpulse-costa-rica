import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { databaseClient } from './db-connection.mjs';

const client = databaseClient();
try {
  await client.connect();
  await client.query('begin');
  await client.query("select pg_advisory_xact_lock(hashtext('waterpulse-migrations'))");
  await client.query('create schema if not exists waterpulse_migrations');
  await client.query('revoke all on schema waterpulse_migrations from public, anon, authenticated');
  await client.query('create table if not exists waterpulse_migrations.history (name text primary key, sha256 text not null, applied_at timestamptz not null default now())');
  // Supabase's postgres is an administrator, not a superuser. Function ownership
  // transfer needs temporary membership and schema CREATE on the target role.
  await client.query("do $$ begin if not exists(select from pg_roles where rolname='waterpulse_api') then create role waterpulse_api nologin noinherit; end if; end $$");
  await client.query('grant waterpulse_api to postgres');
  await client.query('grant create on schema public to waterpulse_api');
  for (const name of readdirSync('supabase/migrations').filter(n => n.endsWith('.sql')).sort()) {
    const sql = readFileSync(`supabase/migrations/${name}`, 'utf8');
    const hash = createHash('sha256').update(sql).digest('hex');
    const normalized = sql.replace(/\r\n/g, '\n');
    const equivalentHashes = [hash, ...[normalized, normalized.replace(/\n/g, '\r\n')].map(text => createHash('sha256').update(text).digest('hex'))];
    const prior = await client.query('select sha256 from waterpulse_migrations.history where name=$1', [name]);
    if (prior.rows.length) {
      if (!equivalentHashes.includes(prior.rows[0].sha256)) throw new Error(`Previously applied migration differs: ${name}`);
      console.log(`Already applied: ${name}`);
      continue;
    }
    await client.query(sql);
    await client.query('insert into waterpulse_migrations.history(name,sha256) values($1,$2)', [name, hash]);
    console.log(`Applied: ${name}`);
  }
  await client.query('revoke create on schema public from waterpulse_api');
  await client.query('revoke waterpulse_api from postgres');
  await client.query("notify pgrst, 'reload schema'");
  await client.query('commit');
  console.log('Migration transaction committed.');
} catch (error) {
  await client.query('rollback').catch(() => {});
  console.error(JSON.stringify({ migrationFailed: true, code: error.code, message: error.message }));
  process.exitCode = 1;
} finally { await client.end().catch(() => {}); }
