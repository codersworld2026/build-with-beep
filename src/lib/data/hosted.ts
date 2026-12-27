/** Connecting to the online database, for the website and for scripts/migrate.mjs. */
import postgres from 'postgres';

/** Where the online database is, if there is one. Vercel sets POSTGRES_URL when Supabase is connected to the project. */
export const hostedAddress = (): string | undefined => process.env.DATABASE_URL || process.env.POSTGRES_URL || undefined;

/** Which part of the world a Supabase database is in, going by its address, such as aws-0-eu-west-2.pooler.supabase.com. */
export const regionOf = (address: string): string | undefined => /^aws-\d+-([a-z]+(?:-[a-z]+)+-\d+)\.pooler\.supabase\.com$/.exec(new URL(address).hostname)?.[1];

export function connect(address: string) {
  const url = new URL(address);
  /* Vercel adds a note of its own after the "?". The driver would pass it on to Postgres, which refuses settings it doesn't know. */
  url.search = '';
  const nearby = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  return postgres(url.href, {
    /* What Supabase's connection pooler needs. */
    prepare: false,
    max: 5,
    ssl: nearby ? false : 'require',
    /* Lets go of quiet connections, so the site never wakes up holding a dead one. */
    idle_timeout: 20,
    connect_timeout: 15,
    /* Remarks such as "already exists, skipping" aren't worth a line in the log. */
    onnotice: () => {},
  });
}
