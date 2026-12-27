import 'server-only';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { COOKIES } from './cookies.ts';
import { dayIn, HOME_ZONE, isTimeZone } from './data/days.ts';
import type { Family } from './data/families.ts';
import { getFamily } from './data/families.ts';
import type { Kid } from './data/progress.ts';
import { getKid } from './data/progress.ts';
import { teacherIsSetUp, teacherMark } from './data/teacher.ts';
import type { Role } from './data/secrets.ts';
import { makeToken, readToken } from './data/secrets.ts';

export async function signIn(role: Role, id: string): Promise<void> {
  const { name, lasts } = COOKIES[role];
  (await cookies()).set(name, makeToken(role, id, lasts), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && !process.env.BEEP_ALLOW_HTTP,
    maxAge: lasts,
    path: '/',
  });
}

export async function signOut(role: Role): Promise<void> {
  (await cookies()).delete(COOKIES[role].name);
}

export async function signedInId(role: Role): Promise<string | null> {
  return readToken(role, (await cookies()).get(COOKIES[role].name)?.value);
}

/** The signed-in child, or null. Looks them up every time, so a removed child is signed out at once. */
export const currentKid = cache(async (): Promise<Kid | null> => {
  const id = await signedInId('kid');
  return id ? ((await getKid(id)) ?? null) : null;
});

export const currentParent = cache(async (): Promise<Family | null> => {
  const id = await signedInId('parent');
  return id ? ((await getFamily(id)) ?? null) : null;
});

export async function requireKid(): Promise<Kid> {
  return (await currentKid()) ?? redirect('/play');
}

export async function requireParent(): Promise<Family> {
  return (await currentParent()) ?? redirect('/parents');
}

export async function isTeacher(): Promise<boolean> {
  const mark = await signedInId('teacher');
  return mark !== null && teacherIsSetUp() && mark === (await teacherMark());
}

export async function requireTeacher(): Promise<void> {
  if (!(await isTeacher())) redirect('/teacher');
}

/** Who is asking, for slowing down password guessing. Only ever stored hashed. */
export async function visitor(): Promise<string> {
  const from = (await headers()).get('x-forwarded-for');
  return from?.split(',')[0].trim() || 'this computer';
}

/** Today's date where the reader is. Their browser says which time zone that is. */
export async function readerToday(): Promise<{ today: string; timeZone: string }> {
  const zone = (await cookies()).get(COOKIES.zone.name)?.value;
  const timeZone = isTimeZone(zone) ? zone : HOME_ZONE;
  return { today: dayIn(timeZone), timeZone };
}
