// Vercel runs this before it builds the live site. It adds anything new in
// supabase/migrations to the online database. Each file runs once. If one
// fails, nothing changes and the build stops, so the old site stays up.
import fs from 'node:fs/promises';
import { connect, hostedAddress, regionOf } from '../src/lib/data/hosted.ts';
import { DATABASE_HOME } from '../src/lib/data/where.ts';
import { donatePlace } from '../src/lib/donate.ts';

const folder = new URL('../supabase/migrations/', import.meta.url);
const address = hostedAddress();

if (!address) {
  if (process.env.VERCEL_ENV === 'production') {
    console.error('The live site has no database. In Vercel, connect the Supabase database to this project, then deploy again.');
    process.exit(1);
  }
  console.log('No online database here, so there are no tables to set up.');
  process.exit(0);
}

const region = regionOf(address);
if (region && region !== DATABASE_HOME.region) {
  console.error(`This database is in ${region}, but the privacy page tells parents it is in ${DATABASE_HOME.place} (${DATABASE_HOME.region}). Connect one that is there, or change src/lib/data/where.ts, then deploy again.`);
  process.exit(1);
}
console.log(region ? `The online database is in ${DATABASE_HOME.place}.` : "This address doesn't say where the database is.");

if (process.env.DONATE_LINK?.trim() && !donatePlace()) {
  console.error('DONATE_LINK is not the full address of a payment page, so nobody would see the donate button. Use the link of your own payment page, starting with https://, or take the setting away. Then deploy again.');
  process.exit(1);
}

const sql = connect(address);
try {
  await sql.begin(async (tx) => {
    // If two builds start together, the second waits here for the first.
    await tx`select pg_advisory_xact_lock(20261225)`;
    // The same list Supabase keeps, so its dashboard shows these files too.
    await tx.unsafe(`
      create schema if not exists supabase_migrations;
      create table if not exists supabase_migrations.schema_migrations (version text not null primary key);
      alter table supabase_migrations.schema_migrations add column if not exists statements text[];
      alter table supabase_migrations.schema_migrations add column if not exists name text;
    `);
    const done = new Set((await tx`select version from supabase_migrations.schema_migrations`).map((row) => row.version));
    const files = (await fs.readdir(folder)).filter((name) => name.endsWith('.sql')).sort();

    // The first time, make sure this isn't the database of another website.
    if (!files.some((file) => done.has(file.slice(0, 14)))) {
      const others = (await tx`select tablename from pg_tables where schemaname = 'public' order by 1`).map((row) => row.tablename);
      if (others.length > 0) throw new Error(`This database already belongs to something else. It has these tables: ${others.join(', ')}. Connect an empty Supabase database, then deploy again.`);
    }

    for (const file of files) {
      const [, version, name] = /^(\d{14})_(\w+)\.sql$/.exec(file) ?? [];
      if (!version) throw new Error(`${file} needs a name like 20261225090000_what_it_does.sql`);
      if (done.has(version)) continue;
      const text = await fs.readFile(new URL(file, folder), 'utf8');
      await tx.unsafe(text);
      await tx`insert into supabase_migrations.schema_migrations (version, name, statements) values (${version}, ${name}, array[${text}])`;
      console.log(`Added ${file}`);
    }

    // Supabase can serve tables straight to the internet. Children's data must never be one of them.
    const open = (await tx`
      select relname from pg_class
      where relnamespace = 'public'::regnamespace and relkind in ('r', 'p', 'v', 'm', 'f') and (
        (relkind in ('r', 'p') and not relrowsecurity)
        or exists (select from pg_roles where rolname in ('anon', 'authenticated') and has_table_privilege(pg_roles.oid, pg_class.oid, 'select, insert, update, delete'))
      ) order by 1`).map((row) => row.relname);
    if (open.length > 0) throw new Error(`These tables could be reached from the internet: ${open.join(', ')}. Turn on row level security and take away the rights of anon and authenticated, then deploy again.`);
  });
  console.log('The online database is up to date.');
} finally {
  await sql.end({ timeout: 5 });
}
