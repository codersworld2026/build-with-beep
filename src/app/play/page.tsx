import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Logo } from '@/components/Logo';
import { getFamily, listBuddies } from '@/lib/data/families';
import { currentKid, signedInId } from '@/lib/session';
import { BuddyPicker, FamilyCodeForm, NobodyYet } from './KidSignIn';

export const metadata: Metadata = { title: 'Come in' };

export default async function PlayPage() {
  if (await currentKid()) redirect('/workshop');
  const familyId = await signedInId('family');
  const found = familyId ? await getFamily(familyId) : undefined;
  /* Children in a class each type their own code. */
  const family = found?.isClass ? undefined : found;
  const buddies = family ? await listBuddies(family.id) : [];

  return (
    <div className="board flex flex-col">
      <header className="px-5 pt-5"><Logo /></header>
      <main className="flex flex-1 flex-col items-center justify-center px-4 pb-10 pt-24">
        {buddies.length > 0 ? <BuddyPicker buddies={buddies} /> : family ? <NobodyYet /> : <FamilyCodeForm />}
      </main>
    </div>
  );
}
