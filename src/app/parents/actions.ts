'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { allowAttempt, clearAttempts, returnAttempt } from '@/lib/data/attempts';
import {
  addKid, changePictures, checkParent, checkParentPassword, createFamily, MAX_KIDS, readKid, readPictures, removeFamily, removeKid, tidyEmail, tidyParentName, saveNewPassword,
} from '@/lib/data/families';
import { currentKid, requireParent, signIn, signOut, visitor } from '@/lib/session';

/** What a form shows after it has been sent. */
export type FormState = { problem: string; done?: string };

const TOO_MANY = 'That was a lot of tries. Please wait 15 minutes, then try again.';
/** An hour, from one internet connection. A whole school hall of parents can share one. */
const MAX_NEW_ACCOUNTS = 100;
const MIN_PASSWORD = 8;

const text = (form: FormData, name: string, max = 200) => {
  const value = form.get(name);
  return typeof value === 'string' ? value.slice(0, max) : '';
};

/** Signs a parent in, and signs out a child from another family who was using this device. */
async function welcome(familyId: string): Promise<void> {
  const kid = await currentKid();
  if (kid && kid.familyId !== familyId) await signOut('kid');
  await signIn('parent', familyId);
  await signIn('family', familyId);
}

export async function signUp(_before: FormState, form: FormData): Promise<FormState> {
  const parentName = tidyParentName(form.get('parentName'));
  const email = tidyEmail(form.get('email'));
  const password = text(form, 'password');
  if (!parentName) return { problem: 'Please add your first name.' };
  if (!email) return { problem: "That email address doesn't look right. Please check it." };
  if (password.length < MIN_PASSWORD) return { problem: `Please choose a password with at least ${MIN_PASSWORD} characters.` };
  if (form.get('consent') !== 'yes') return { problem: 'Please tick the box to give your permission.' };
  if (!(await allowAttempt(`sign-up:${await visitor()}`, MAX_NEW_ACCOUNTS, 60))) {
    return { problem: 'Lots of people are signing up from your internet connection. Please wait an hour, then try again.' };
  }

  const id = await createFamily({ parentName, email, password });
  if (!id) return { problem: 'That email already has an account. Please sign in instead.' };
  await welcome(id);
  redirect('/parents/add-child');
}

export async function signInParent(_before: FormState, form: FormData): Promise<FormState> {
  const email = tidyEmail(form.get('email'));
  const from = `parent-from:${await visitor()}`;
  if (!(await allowAttempt(from, 30, 15))) return { problem: TOO_MANY };
  if (email && !(await allowAttempt(`parent:${email}`, 10, 15))) return { problem: TOO_MANY };
  const id = email ? await checkParent(email, text(form, 'password')) : null;
  if (!id) return { problem: "That email and password don't match. Please try again." };
  await clearAttempts(`parent:${email}`);
  await returnAttempt(from);
  await welcome(id);
  redirect('/parents/report');
}

export async function chooseNewPassword(token: string, _before: FormState, form: FormData): Promise<FormState> {
  const from = `new-password:${await visitor()}`;
  if (!(await allowAttempt(from, 30, 15))) return { problem: TOO_MANY };
  const password = text(form, 'password');
  if (password.length < MIN_PASSWORD) return { problem: `Please choose a password with at least ${MIN_PASSWORD} characters.` };
  const family = await saveNewPassword(String(token).slice(0, 1000), password);
  if (!family) return { problem: 'This link has been used, or it is too old. Please ask the teacher for a new one.' };
  await clearAttempts(`parent:${family.email.toLowerCase()}`);
  await welcome(family.id);
  redirect('/parents/report');
}

/** Hands the device over. Whoever was building before is signed out, so the right child can pick their buddy. */
export async function startBuilding(): Promise<void> {
  const family = await requireParent();
  await signIn('family', family.id);
  await signOut('kid');
  redirect('/play');
}

export async function signOutParent(): Promise<void> {
  await signOut('parent');
  redirect('/parents');
}

export async function addChild(_before: FormState, form: FormData): Promise<FormState> {
  const family = await requireParent();
  const kid = readKid({
    nickname: form.get('nickname'),
    ageGroup: form.get('ageGroup'),
    buddy: form.get('buddy'),
    buddyColour: form.get('buddyColour'),
    pictures: form.get('pictures'),
  });
  if (typeof kid === 'string') return { problem: kid };
  if (!(await addKid(family.id, kid))) return { problem: `You can add up to ${MAX_KIDS} children to one family.` };
  redirect('/parents/report');
}

export async function changeChildPictures(kidId: string, _before: FormState, form: FormData): Promise<FormState> {
  const family = await requireParent();
  const pictures = readPictures(form.get('pictures'));
  if (!pictures) return { problem: 'Please choose three pictures.' };
  if (!(await changePictures(family.id, String(kidId), pictures))) return { problem: "Those pictures couldn't be saved. Please try again." };
  const id = String(kidId).slice(0, 60);
  await clearAttempts(`kid:${id}`);
  await clearAttempts(`kid-day:${id}`);
  return { problem: '', done: 'Saved. Use the new pictures next time.' };
}

/** Deleting can't be undone, so it always needs the password, in case a child is holding the phone. */
async function passwordProblem(familyId: string, form: FormData): Promise<string> {
  if (!(await allowAttempt(`confirm:${familyId}`, 10, 15))) return TOO_MANY;
  if (!(await checkParentPassword(familyId, text(form, 'password')))) return "That's not your password. Nothing was deleted.";
  await clearAttempts(`confirm:${familyId}`);
  return '';
}

export async function removeChild(kidId: string, _before: FormState, form: FormData): Promise<FormState> {
  const family = await requireParent();
  const problem = await passwordProblem(family.id, form);
  if (problem) return { problem };
  await removeKid(family.id, String(kidId));
  revalidatePath('/parents/report');
  redirect('/parents/report');
}

export async function closeAccount(_before: FormState, form: FormData): Promise<FormState> {
  const family = await requireParent();
  const problem = await passwordProblem(family.id, form);
  if (problem) return { problem };
  await removeFamily(family.id);
  await signOut('parent');
  await signOut('family');
  await signOut('kid');
  redirect('/');
}
