/** Slows down guessing: a few tries, then a wait. */
import { createHash } from 'node:crypto';
import { query, queryOne } from './db.ts';

const hashed = (key: string) => createHash('sha256').update(key).digest('hex');

/** Counts a try and says whether it is allowed. */
export async function allowAttempt(key: string, max: number, windowMinutes: number): Promise<boolean> {
  const row = await queryOne<{ attempts: number }>(
    `insert into sign_in_attempts (key, attempts, window_started_at) values ($1, 1, now())
     on conflict (key) do update set
       attempts = case when sign_in_attempts.window_started_at < now() - make_interval(mins => $2::int)
         then 1 else sign_in_attempts.attempts + 1 end,
       window_started_at = case when sign_in_attempts.window_started_at < now() - make_interval(mins => $2::int)
         then now() else sign_in_attempts.window_started_at end
     returning attempts`,
    [hashed(key), windowMinutes],
  );
  return (row?.attempts ?? max + 1) <= max;
}

export async function clearAttempts(key: string): Promise<void> {
  await query('delete from sign_in_attempts where key = $1', [hashed(key)]);
}

/** Takes one try off the count after a right answer. A whole class can share one Wi-Fi, so only wrong answers should add up. */
export async function returnAttempt(key: string): Promise<void> {
  await query('update sign_in_attempts set attempts = greatest(attempts - 1, 0) where key = $1', [hashed(key)]);
}

/** Deletes counts that ended long ago. The longest wait is a day. */
export async function forgetOldAttempts(): Promise<number> {
  return (await query("delete from sign_in_attempts where window_started_at < now() - interval '2 days' returning key")).length;
}
