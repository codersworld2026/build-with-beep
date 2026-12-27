'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { allowAttempt, clearAttempts } from '@/lib/data/attempts';
import { addPupils, changeCode, createClass, getClass, MAX_IN_CLASS, readAgeGroup, readNicknames, removeClass, removePupil, tidyClassName } from '@/lib/data/classes';
import { getFamily, listBuddies } from '@/lib/data/families';
import { getKid } from '@/lib/data/progress';
import { checkPasscode } from '@/lib/data/teacher';
import { requireTeacher } from '@/lib/session';

export type AddState = { problem: string; added?: number };

const PERMISSION = 'Please tick the box. Every child needs a yes from their parent or guardian first.';
const GONE = 'That is not there any more. Please go back to your class.';

export async function makeClass(_before: AddState, form: FormData): Promise<AddState> {
  await requireTeacher();
  const name = tidyClassName(form.get('name'));
  const names = readNicknames(form.get('nicknames'));
  const ageGroup = readAgeGroup(form.get('ageGroup'));
  if (!name) return { problem: 'Please give your class a name.' };
  if (typeof names === 'string') return { problem: names };
  if (!ageGroup) return { problem: 'Please choose an age group.' };
  if (form.get('permission') !== 'yes') return { problem: PERMISSION };
  const id = await createClass(name);
  if (!id) return { problem: 'You have a lot of classes now. Please delete one you no longer need.' };
  await addPupils(id, names, ageGroup);
  revalidatePath('/teacher', 'layout');
  redirect(`/teacher/cards/${id}`);
}

export async function addToClass(classId: string, _before: AddState, form: FormData): Promise<AddState> {
  await requireTeacher();
  const group = await getClass(String(classId));
  if (!group) return { problem: GONE };
  const names = readNicknames(form.get('nicknames'), (await listBuddies(group.id)).map((kid) => kid.nickname));
  const ageGroup = readAgeGroup(form.get('ageGroup'));
  if (typeof names === 'string') return { problem: names };
  if (!ageGroup) return { problem: 'Please choose an age group.' };
  if (form.get('permission') !== 'yes') return { problem: PERMISSION };
  if (!(await addPupils(group.id, names, ageGroup))) return { problem: `A class can have up to ${MAX_IN_CLASS} children.` };
  revalidatePath('/teacher', 'layout');
  return { problem: '', added: names.length };
}

/** For a lost code, or one that a friend has seen. */
export async function newCode(kidId: string): Promise<{ problem: string; done?: boolean }> {
  await requireTeacher();
  if (!(await changeCode(String(kidId)))) return { problem: GONE };
  revalidatePath('/teacher', 'layout');
  return { problem: '', done: true };
}

/** Deleting can't be undone, and children are often near the teacher's computer, so it needs the passcode. */
export async function removeForGood(who: { classId: string } | { kidId: string }, _before: { problem: string }, form: FormData): Promise<{ problem: string }> {
  await requireTeacher();
  if (!(await allowAttempt('teacher-change', 10, 15))) return { problem: 'That was a lot of tries. Please wait 15 minutes, then try again.' };
  if (!(await checkPasscode(String(form.get('passcode') ?? '').slice(0, 200)))) return { problem: "That's not your passcode. Nothing was deleted." };
  await clearAttempts('teacher-change');
  let next = '/teacher/cards';
  if ('classId' in who) await removeClass(String(who.classId));
  else {
    const family = (await getKid(String(who.kidId)))?.familyId;
    if (family && (await getFamily(family))?.isClass && (await removePupil(String(who.kidId)))) next = `/teacher/cards/${family}`;
  }
  revalidatePath('/teacher', 'layout');
  redirect(next);
}
