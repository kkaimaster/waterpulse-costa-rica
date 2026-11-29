import { readFileSync } from 'node:fs';
import pg from 'pg';

const env = Object.fromEntries(readFileSync('.local/admin.env', 'utf8')
  .split(/\r?\n/).filter(l => l.includes('=')).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
const ref = env.SUPABASE_PROJECT_REF;
const password = env.SUPABASE_DB_PASSWORD_CANDIDATE;
const regions = ['us-east-1','us-east-2','us-west-1','us-west-2','eu-central-1','eu-west-1','ap-southeast-1','ap-southeast-2','ca-central-1'];
const gens = ['aws-0','aws-1'];
const users = [`postgres.${ref}`, ref, 'postgres'];
const probes = [];
for (const g of gens) for (const r of regions) for (const u of users) probes.push({ host: `${g}-${r}.pooler.supabase.com`, user: u, tag: `${g}-${r}/${u === 'postgres' ? 'pg' : u === ref ? 'ref' : 'pg.ref'}` });
const ports = [5432, 6543];

async function probe(p, port) {
  const client = new pg.Client({ host: p.host, port, user: p.user, password, database: 'postgres', connectionTimeoutMillis: 12000, ssl: { rejectUnauthorized: false } });
  try {
    await client.connect();
    const r = await client.query('select current_user');
    await client.end();
    return `CONNECTED ${p.tag}:${port} user=${r.rows[0].current_user}`;
  } catch (e) {
    const m = String(e.message || e);
    try { await client.end(); } catch {}
    if (/password authentication failed|authentication failed/i.test(m)) return `TENANT_FOUND_WRONG_PASSWORD ${p.tag}:${port}`;
    if (/tenant\/user|not found/i.test(m)) return null;
    return null;
  }
}
const results = await Promise.all(probes.flatMap(p => ports.map(port => probe(p, port))));
const hits = results.filter(Boolean);
if (hits.length) hits.forEach(h => console.log(h)); else console.log('NO_TENANT_FOUND_ANYWHERE');
