/**
 * The database.
 *
 * On your own computer this is a small Postgres that lives in the .data folder,
 * so nothing needs setting up. The live site uses Supabase instead. Its tables
 * come from the same files, which scripts/migrate.mjs runs before each build.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { connect, hostedAddress } from './hosted.ts';

export type Row = Record<string, unknown>;
type Param = string | number | boolean | null | Date;
type Database = { query: <T extends Row>(text: string, params?: Param[]) => Promise<T[]> };

const MIGRATIONS = path.join(process.cwd(), 'supabase', 'migrations');

function openHosted(address: string): Database {
  const sql = connect(address);
  return { query: async <T extends Row>(text: string, params: Param[] = []) => [...(await sql.unsafe<T[]>(text, params))] };
}

async function openLocal(): Promise<Database> {
  const { PGlite } = await import('@electric-sql/pglite');
  const folder = process.env.BEEP_DATA_DIR ?? path.join(process.cwd(), '.data', 'db');
  if (folder !== 'memory') await fs.mkdir(path.dirname(folder), { recursive: true });
  const db = await PGlite.create(folder === 'memory' ? undefined : folder);

  await db.exec('create table if not exists local_migrations (name text primary key)');
  const done = new Set((await db.query<{ name: string }>('select name from local_migrations')).rows.map((row) => row.name));
  for (const name of (await fs.readdir(MIGRATIONS)).filter((file) => file.endsWith('.sql')).sort()) {
    if (done.has(name)) continue;
    const sql = await fs.readFile(path.join(MIGRATIONS, name), 'utf8');
    await db.transaction(async (tx) => {
      await tx.exec(sql);
      await tx.query('insert into local_migrations (name) values ($1)', [name]);
    });
  }
  return { query: async <T extends Row>(text: string, params: Param[] = []) => (await db.query<T>(text, params)).rows };
}

async function open(): Promise<Database> {
  const address = hostedAddress();
  if (address) return openHosted(address);
  if (process.env.VERCEL) throw new Error('The live site has no database. In Vercel, connect the Supabase database to this project, then deploy again.');
  return openLocal();
}

/* Kept on globalThis so that a code change during `npm run dev` reuses the open database. */
const shared = globalThis as typeof globalThis & { beepDatabase?: Promise<Database> };

export async function query<T extends Row>(text: string, params?: Param[]): Promise<T[]> {
  shared.beepDatabase ??= open().catch((error) => {
    shared.beepDatabase = undefined;
    throw error;
  });
  return (await shared.beepDatabase).query<T>(text, params);
}

export async function queryOne<T extends Row>(text: string, params?: Param[]): Promise<T | undefined> {
  return (await query<T>(text, params))[0];
}
