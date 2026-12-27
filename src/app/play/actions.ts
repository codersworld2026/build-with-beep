'use server';

import { redirect } from 'next/navigation';
import { allowAttempt, clearAttempts, returnAttempt } from '@/lib/data/attempts';
import { findPupilByCode } from '@/lib/data/classes';
import { checkPictures, findFamilyByCode, readPictures } from '@/lib/data/families';
import { tidyFamilyCode, tidyKidCode } from '@/lib/data/secrets';
import { signedInId, signIn, signOut, visitor } from '@/lib/session';

export type CodeState = { problem: string };

const DAY = 24 * 60;

export async function enterFamilyCode(_before: CodeState, form: FormData): Promise<CodeState> {
  const from = await visitor();
  if (!(await allowAttempt(`code:${from}`, 30, 10))) return { problem: 'That was a lot of tries. Wait 10 minutes, then have another go.' };
  if (!(await allowAttempt(`code-day:${from}`, 100, DAY))) return { problem: 'That was a lot of tries. Ask your grown-up to check the code, then try again tomorrow.' };
  const typed = form.get('code');
  const words = typeof typed === 'string' ? typed.slice(0, 100) : '';
  const [code, own] = [tidyFamilyCode(words), tidyKidCode(words)];
  const pupil = own ? await findPupilByCode(own) : undefined;
  const family = code ? await findFamilyByCode(code) : undefined;
  if (!pupil && !family) return { problem: "I don't know that code. Check it with your grown-up and try again." };
  await returnAttempt(`code:${from}`);
  await returnAttempt(`code-day:${from}`);
  if (pupil) {
    /* The next child on a shared computer types their own code. */
    await signOut('family');
    await signIn('kid', pupil.id);
    redirect('/workshop');
  }
  await signIn('family', family!.id);
  redirect('/play');
}

export async function signInKid(kidId: string, pictures: string): Promise<{ problem: string }> {
  const familyId = await signedInId('family');
  if (!familyId) redirect('/play');
  const id = String(kidId).slice(0, 60);
  if (!(await allowAttempt(`kid:${id}`, 8, 10))) return { problem: 'That was a lot of tries. Wait 10 minutes, or ask your grown-up to pick new pictures.' };
  if (!(await allowAttempt(`kid-day:${id}`, 30, DAY))) return { problem: 'That was a lot of tries. Ask your grown-up to pick new pictures.' };
  const chosen = readPictures(pictures);
  if (!chosen || !(await checkPictures(familyId, id, chosen))) return { problem: 'Not quite! Try your 3 pictures again.' };
  await clearAttempts(`kid:${id}`);
  await returnAttempt(`kid-day:${id}`);
  await signIn('kid', id);
  redirect('/workshop');
}

export async function switchFamily(): Promise<void> {
  await signOut('family');
  await signOut('kid');
  redirect('/play');
}

export async function signOutKid(): Promise<void> {
  await signOut('kid');
  redirect('/play');
}
