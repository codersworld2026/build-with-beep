import type { Metadata } from 'next';
import Link from 'next/link';
import { GrownUpHeader } from '@/components/grownups/GrownUpHeader';
import { listBuddies, MAX_KIDS } from '@/lib/data/families';
import { requireParent } from '@/lib/session';
import { signOutParent } from '../actions';
import { CloseAccount } from '../report/Settings';
import { ChildForm } from './ChildForm';

export const metadata: Metadata = { title: 'Add a child' };

export default async function AddChildPage() {
  const family = await requireParent();
  const kids = await listBuddies(family.id);
  return (
    <div className="quiet">
      <GrownUpHeader>
        {kids.length > 0 && <Link href="/parents/report" className="inline-flex min-h-11 items-center hover:underline">Today&rsquo;s report</Link>}
        <form action={signOutParent}><button type="submit" className="min-h-11 hover:underline">Sign out</button></form>
      </GrownUpHeader>
      <main className="mx-auto max-w-3xl px-5 py-8 sm:py-10">
        <h1 className="heading text-4xl sm:text-5xl">{kids.length > 0 ? 'Add another child' : `Hello ${family.parentName}! Who’s building?`}</h1>
        <p className="mb-6 mt-3 text-lg">It takes a minute, and it&rsquo;s more fun with them next to you.</p>
        {kids.length >= MAX_KIDS ? (
          <p className="panel p-6 text-lg">You already have {MAX_KIDS} children on this account, which is as many as it can hold.</p>
        ) : <ChildForm />}
        {kids.length === 0 && <CloseAccount />}
      </main>
    </div>
  );
}
