/** Things that only matter on the live site: the Supabase connection and who can reach the tables. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { connect, hostedAddress, regionOf } from '../src/lib/data/hosted.ts';
import { DATABASE_HOME } from '../src/lib/data/where.ts';

const MIGRATIONS = new URL('../supabase/migrations/', import.meta.url);
const PUBLIC_ROLES = ['anon', 'authenticated'];

test('the address Vercel gives us is cleaned up before it is used', async () => {
  const sql = connect('postgres://postgres.abc:p%40ss@aws-0-eu-west-2.pooler.supabase.com:6543/postgres?sslmode=require&supa=base-pooler.x');
  const { host, port, database, user, pass, ssl, prepare, connection } = sql.options;
  assert.deepEqual([host, port, database, user, pass], [['aws-0-eu-west-2.pooler.supabase.com'], [6543], 'postgres', 'postgres.abc', 'p@ss']);
  assert.equal(ssl, 'require');
  assert.equal(prepare, false);
  assert.deepEqual(Object.keys(connection), ['application_name']);
  await sql.end();
});

test("the address says which part of the world the database is in", () => {
  assert.equal(regionOf('postgres://postgres.abc:pw@aws-0-eu-west-1.pooler.supabase.com:6543/postgres'), DATABASE_HOME.region);
  assert.equal(regionOf('postgres://postgres.abc:pw@aws-1-us-east-1.pooler.supabase.com:6543/postgres'), 'us-east-1');
  assert.equal(regionOf('postgres://postgres.abc:pw@aws-0-ap-southeast-2.pooler.supabase.com:5432/postgres'), 'ap-southeast-2');
  assert.equal(regionOf('postgres://postgres:pw@db.abcdefgh.supabase.co:5432/postgres'), undefined);
});

test('the website runs in the same place as its database', () => {
  const { regions } = JSON.parse(fs.readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')) as { regions: string[] };
  assert.deepEqual(regions, [DATABASE_HOME.website]);
});

test('a computer with no online database uses its own', () => {
  const before = { ...process.env };
  delete process.env.DATABASE_URL;
  delete process.env.POSTGRES_URL;
  assert.equal(hostedAddress(), undefined);
  process.env.POSTGRES_URL = 'postgres://supabase';
  assert.equal(hostedAddress(), 'postgres://supabase');
  process.env = before;
});

test("Supabase's public API can't reach any table, now or later", async () => {
  const db = await PGlite.create();
  /* The way Supabase sets up a new database. */
  await db.exec(`create role anon nologin; create role authenticated nologin;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant all on sequences to anon, authenticated;`);
  for (const file of fs.readdirSync(MIGRATIONS).sort()) await db.exec(fs.readFileSync(new URL(file, MIGRATIONS), 'utf8'));

  const { rows: open } = await db.query("select tablename from pg_tables where schemaname = 'public' and not rowsecurity");
  assert.deepEqual(open, [], 'every table needs row level security');

  await db.exec('create table added_later (id bigint generated always as identity)');
  const { rows: reachable } = await db.query(
    `select role, relname, privilege from unnest($1::text[]) as role, unnest(array['select', 'insert', 'update', 'delete']) as privilege, pg_class
     where relnamespace = 'public'::regnamespace and relkind = 'r' and has_table_privilege(role, pg_class.oid, privilege)`,
    [PUBLIC_ROLES],
  );
  assert.deepEqual(reachable, []);
  await db.close();
});
