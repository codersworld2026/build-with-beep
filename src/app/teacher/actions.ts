'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { allowAttempt, clearAttempts } from '@/lib/data/attempts';
import { addDemoClass, removeDemoClass } from '@/lib/data/demo';
import { newPasswordLink, tidyEmail } from '@/lib/data/families';
import { changePasscode, checkPasscode, MIN_PASSCODE, teacherIsSetUp, teacherMark } from '@/lib/data/teacher';
import { readerToday, requireTeacher, signIn, signOut, visitor } from '@/lib/session';

export async function signInTeacher(_before: { problem: string }, form: FormData): Promise<{ problem: string }> {
  if (!teacherIsSetUp()) {
    return { problem: 'The teacher passcode has not been set up. Add TEACHER_PASSCODE to the site settings, with at least 10 characters.' };
  }
  const key = `teacher:${await visitor()}`;
  if (!(await allowAttempt(key, 8, 15)) || !(await allowAttempt('teacher', 40, 15))) {
    return { problem: 'That was a lot of tries. Please wait 15 minutes, then try again.' };
  }
  const typed = form.get('passcode');
  if (typeof typed !== 'string' || !(await checkPasscode(typed.slice(0, 200)))) return { problem: "That's not the passcode. Please try again." };
  await clearAttempts(key);
  await clearAttempts('teacher');
  await signIn('teacher', await teacherMark());
  redirect('/teacher/class');
}

export async function newPasscode(_before: { problem: string; done?: boolean }, form: FormData): Promise<{ problem: string; done?: boolean }> {
  await requireTeacher();
  const [now, next, again] = ['now', 'next', 'again'].map((name) => String(form.get(name) ?? '').slice(0, 200).trim());
  if (!(await allowAttempt('teacher-change', 10, 15))) return { problem: 'That was a lot of tries. Please wait 15 minutes, then try again.' };
  if (!(await checkPasscode(now))) return { problem: "That's not your passcode now. Nothing was changed." };
  if (next.length < MIN_PASSCODE) return { problem: `Please choose a new passcode with at least ${MIN_PASSCODE} characters.` };
  if (next !== again) return { problem: "The two new passcodes don't match. Please type them again." };
  await changePasscode(next);
  await clearAttempts('teacher-change');
  /* Every other device is signed out, but not this one. */
  await signIn('teacher', await teacherMark());
  return { problem: '', done: true };
}

export type PasswordLink = { problem: string; link?: { parentName: string; email: string; path: string } };

/** Makes a link for a parent who forgot their password. The teacher passes it on. */
export async function makePasswordLink(kidId: string | null, _before: PasswordLink, form: FormData): Promise<PasswordLink> {
  await requireTeacher();
  const email = tidyEmail(form.get('email'));
  if (!kidId && !email) return { problem: "That email address doesn't look right. Please check it." };
  const made = await newPasswordLink(kidId ? { kidId: String(kidId) } : { email });
  if (!made) return { problem: 'No parent has an account with that email. They may have used another one.' };
  return { problem: '', link: { parentName: made.parentName, email: made.email, path: `/parents/new-password/${made.token}` } };
}

export async function signOutTeacher(): Promise<void> {
  await signOut('teacher');
  redirect('/teacher');
}

export async function addPretendClass(): Promise<void> {
  await requireTeacher();
  await addDemoClass((await readerToday()).timeZone);
  revalidatePath('/teacher/class');
}

export async function removePretendClass(): Promise<void> {
  await requireTeacher();
  await removeDemoClass();
  revalidatePath('/teacher/class');
  redirect('/teacher/class');
}
