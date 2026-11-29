import { readFileSync } from 'node:fs';
import pg from 'pg';

const env = Object.fromEntries(readFileSync('.local/supabase-db.env', 'utf8')
  .split(/\r?\n/).filter(l => l.includes('=')).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
const url = new URL(env.SUPABASE_DB_URL);
const password = decodeURIComponent(url.password);
const ref = url.hostname.split('.')[1];
const regions = ['us-east-1','us-east-2','us-west-1','us-west-2','ca-central-1','sa-east-1','eu-west-1','eu-west-2','eu-west-3','eu-central-1','eu-central-2','eu-north-1','eu-south-1','eu-south-2','ap-southeast-1','ap-southeast-2','ap-northeast-1','ap-northeast-2','ap-south-1','ap-south-2','ap-east-1','me-central-1','me-south-1','af-south-1','il-central-1'];

async function probe(tag, config) {
  const client = new pg.Client({ ...config, database: 'postgres', password, connectionTimeoutMillis: 12000, ssl: { rejectUnauthorized: false } });
  try {
    await client.connect();
    const r = await client.query('select current_user usr, current_database() db');
    await client.end();
    console.log(`[CONNECTED] ${tag} as ${r.rows[0].usr}`);
    return tag;
  } catch (e) {
    const m = String(e.message || e);
    try { await client.end(); } catch {}
    if (/password authentication failed/i.test(m)) console.log(`[TENANT-FOUND] ${tag}: ${m.slice(0, 90)}`);
    else if (/tenant/i.test(m)) console.log(`[no-tenant] ${tag}`);
    else console.log(`[fail] ${tag}: ${m.slice(0, 90)}`);
    return null;
  }
}

let hit = null;
for (const host of [url.hostname]) {
  hit = (await probe(`direct ${host}:5432`, { host, port: 5432, user: 'postgres' })) || hit;
}
for (const gen of ['aws-0', 'aws-1']) {
  for (const region of regions) {
    const host = `${gen}-${region}.pooler.supabase.com`;
    for (const port of [5432, 6543]) {
      const tag = `${host}:${port} postgres.${ref}`;
      hit = (await probe(tag, { host, port, user: `postgres.${ref}` })) || hit;
      if (hit) break;
    }
    if (hit) break;
  }
  if (hit) break;
}
console.log(hit ? `WINNER=${hit}` : 'WINNER=none');
