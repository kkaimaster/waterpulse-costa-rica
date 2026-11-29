import { readFileSync } from 'node:fs';
import pg from 'pg';

const env = Object.fromEntries(readFileSync('.local/admin.env', 'utf8')
  .split(/\r?\n/).filter(l => l.includes('=')).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
const ref = env.SUPABASE_PROJECT_REF;
const password = env.SUPABASE_DB_PASSWORD_CANDIDATE;
const targets = [
  { name: 'pooler-aws1-5432-session', host: 'aws-1-us-east-1.pooler.supabase.com', port: 5432, user: `postgres.${ref}` },
  { name: 'pooler-aws1-6543-tx', host: 'aws-1-us-east-1.pooler.supabase.com', port: 6543, user: `postgres.${ref}` },
  { name: 'pooler-aws0-5432-session', host: 'aws-0-us-east-1.pooler.supabase.com', port: 5432, user: `postgres.${ref}` },
  { name: 'direct-5432', host: `db.${ref}.supabase.co`, port: 5432, user: 'postgres' },
];
let connected = null;
for (const t of targets) {
  const client = new pg.Client({ host: t.host, port: t.port, user: t.user, password, database: 'postgres', connectionTimeoutMillis: 15000, ssl: t.name.startsWith('pooler') ? { rejectUnauthorized: false } : undefined });
  try {
    await client.connect();
    const r = await client.query('select current_database() as db, current_user as usr, version() as v');
    console.log(`[OK] ${t.name} -> db=${r.rows[0].db} user=${r.rows[0].usr} ${r.rows[0].v.split(',')[0]}`);
    connected = t;
    await client.end();
    break;
  } catch (e) {
    console.log(`[FAIL] ${t.name}: ${e.code || ''} ${String(e.message).slice(0, 110)}`);
    try { await client.end(); } catch {}
  }
}
console.log(connected ? `CONNECTED_VIA=${connected.name}` : 'CONNECTED_VIA=none');
