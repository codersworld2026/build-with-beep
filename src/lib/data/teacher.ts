/**
 * The teacher's passcode. It starts as TEACHER_PASSCODE in the site's settings.
 * Once the teacher picks a new one on the website, only the new one works.
 * Changing TEACHER_PASSCODE later beats that again, so a forgotten passcode can always be replaced.
 */
import { query, queryOne } from './db.ts';
import { checkSecret, fingerprint, hashSecret, makeToken, readToken, sameText } from './secrets.ts';

export const MIN_PASSCODE = 10;

const fromSettings = () => (process.env.TEACHER_PASSCODE ?? '').trim();
export const teacherIsSetUp = () => fromSettings().length >= MIN_PASSCODE;

/** The passcode picked on the website, unless TEACHER_PASSCODE has been changed since. */
async function picked(): Promise<string | null> {
  const row = await queryOne<{ hash: string; instead: string }>(
    "select value->>'hash' as hash, value->>'instead' as instead from teacher_settings where name = 'passcode'",
  );
  return row && row.instead === fingerprint(fromSettings()) ? row.hash : null;
}

export async function checkPasscode(typed: string): Promise<boolean> {
  if (!teacherIsSetUp()) return false;
  const hash = await picked();
  return hash ? checkSecret(typed.trim(), hash) : sameText(typed.trim(), fromSettings());
}

export async function changePasscode(passcode: string): Promise<void> {
  const value = JSON.stringify({ hash: await hashSecret(passcode.trim()), instead: fingerprint(fromSettings()) });
  await query(
    `insert into teacher_settings (name, value) values ('passcode', $1::text::jsonb)
     on conflict (name) do update set value = excluded.value, changed_at = now()`,
    [value],
  );
}

/** Goes in the teacher's cookie. It changes with the passcode, which signs out every other device. */
export async function teacherMark(): Promise<string> {
  return fingerprint((await picked()) ?? fromSettings());
}

export const LINK_MINUTES = 30;

/** For a link in an email. It is tied to the old passcode, so it stops working as soon as the passcode changes. */
export const passcodeToken = async () => makeToken('new-passcode', await teacherMark(), LINK_MINUTES * 60);

export async function passcodeTokenWorks(token: string): Promise<boolean> {
  const mark = readToken('new-passcode', token);
  return mark !== null && teacherIsSetUp() && sameText(mark, await teacherMark());
}
