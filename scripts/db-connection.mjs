import { readFileSync } from 'node:fs';
import pg from 'pg';

export function databaseUrl() {
  if (process.env.SUPABASE_DB_URL) return process.env.SUPABASE_DB_URL;
  const source = readFileSync('.local/supabase-db.env', 'utf8');
  const value = source.match(/^SUPABASE_DB_URL\s*=\s*(.+)$/m)?.[1]?.trim();
  if (!value) throw new Error('SUPABASE_DB_URL is missing from ignored local configuration');
  return value.replace(/^['"]|['"]$/g, '');
}

export function databaseClient() {
  const connectionString = databaseUrl();
  const uri = new URL(connectionString);
  const local = ['127.0.0.1', 'localhost'].includes(uri.hostname);
  if (!local && uri.hostname !== 'aws-2-us-east-1.pooler.supabase.com') throw new Error('Unexpected database target');
  if (!local && decodeURIComponent(uri.username) !== 'postgres.vukevfvgsjaofrqlrrsn') throw new Error('Unexpected project identity');
  return new pg.Client({
    connectionString,
    connectionTimeoutMillis: 15000,
    ssl: local ? false : { rejectUnauthorized: true, ca: readFileSync('.local/supabase-ca.crt', 'utf8') },
  });
}
