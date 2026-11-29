import pg from 'pg';

const client = new pg.Client({ host: '127.0.0.1', port: 55432, user: 'postgres', database: 'postgres' });
try {
  await client.connect();
  await client.query(`
    create role anon nologin;
    create role authenticated nologin;
    create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as
      'select nullif(current_setting(''request.jwt.claim.sub'',true),'''')::uuid';
    grant usage on schema auth to anon,authenticated;
    grant execute on function auth.uid() to anon,authenticated;
    create publication supabase_realtime;
  `);
  console.log('Local test Auth contract and roles created; this is not Supabase Auth.');
} finally { await client.end(); }
