import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Buddy } from '@/components/grownups/Buddy';
import { GrownUpHeader } from '@/components/grownups/GrownUpHeader';
import { BackIcon } from '@/components/ui/icons';
import { getClass, MAX_IN_CLASS } from '@/lib/data/classes';
import { listBuddies } from '@/lib/data/families';
import { requireTeacher } from '@/lib/session';
import { signOutTeacher } from '../../actions';
import { MoreChildren, NewCards, RemoveForGood } from '../CardForms';

export const metadata: Metadata = { title: 'One class' };

export default async function OneClassPage({ params }: { params: Promise<{ id: string }> }) {
  await requireTeacher();
  const group = await getClass((await params).id);
  if (!group) notFound();
  const kids = await listBuddies(group.id);
  return (
    <div className="quiet">
      <GrownUpHeader>
        <form action={signOutTeacher}><button type="submit" className="min-h-11 hover:underline">Sign out</button></form>
      </GrownUpHeader>
      <main className="mx-auto max-w-2xl px-5 py-6 sm:py-8">
        <Link href="/teacher/cards" className="inline-flex min-h-11 items-center gap-2 font-semibold hover:underline"><BackIcon /> Class cards</Link>
        <h1 className="heading mt-2 text-4xl [overflow-wrap:anywhere] sm:text-5xl">{group.name}</h1>
        <p className="mt-3 text-lg">The class code is <strong className="ml-1 inline-block rounded-xl border-2 border-ink bg-sun px-3 py-1 font-display text-xl font-normal">{group.code}</strong></p>

        <section className="panel mt-6 grid gap-4 p-5 sm:p-6">
          <h2 className="heading text-2xl">{kids.length === 1 ? '1 child' : `${kids.length} children`}</h2>
          {kids.length > 0 && (
            <>
              <ul className="grid gap-x-5 gap-y-1 sm:grid-cols-2">
                {kids.map((kid) => (
                  <li key={kid.id} className="relative flex min-h-12 items-center gap-3">
                    <Buddy hero={kid.buddy} colour={kid.buddyColour} className="w-10 shrink-0" />
                    <Link href={`/teacher/kid/${kid.id}`} className="link min-w-0 text-lg [overflow-wrap:anywhere] after:absolute after:inset-0">{kid.nickname}</Link>
                  </li>
                ))}
              </ul>
              <p>Lost one card? Press the child&rsquo;s name to make them a new one.</p>
              <details>
                <summary className="min-h-11 cursor-pointer py-2 font-semibold">New cards for everyone</summary>
                <div className="grid gap-3 pb-1">
                  <p>Everyone gets new secret pictures, and the old cards stop working. Their games and stickers stay.</p>
                  <NewCards who={{ classId: group.id }} label="Make new cards" />
                </div>
              </details>
            </>
          )}
        </section>

        {kids.length < MAX_IN_CLASS && (
          <section className="panel mt-6 p-5 sm:p-6">
            <details open={kids.length === 0}>
              <summary className="heading min-h-11 cursor-pointer text-2xl">Add more children</summary>
              <div className="mt-3"><MoreChildren classId={group.id} /></div>
            </details>
          </section>
        )}

        <details className="mt-6">
          <summary className="min-h-11 cursor-pointer py-2 font-semibold text-ink-soft">Delete this class</summary>
          <div className="panel mt-2 grid gap-3 p-5">
            <p>This deletes every child in {group.name}, their games, their stickers and everything they told Beep. It can&rsquo;t be undone.</p>
            <RemoveForGood who={{ classId: group.id }} label="Delete the class" />
          </div>
        </details>
      </main>
    </div>
  );
}
