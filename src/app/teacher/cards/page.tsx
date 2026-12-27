import type { Metadata } from 'next';
import Link from 'next/link';
import { GrownUpHeader } from '@/components/grownups/GrownUpHeader';
import { BackIcon } from '@/components/ui/icons';
import { listClasses } from '@/lib/data/classes';
import { requireTeacher } from '@/lib/session';
import { signOutTeacher } from '../actions';
import { NewClass } from './CardForms';

export const metadata: Metadata = { title: 'Class cards' };

export default async function CardsPage() {
  await requireTeacher();
  const classes = await listClasses();
  return (
    <div className="quiet">
      <GrownUpHeader>
        <form action={signOutTeacher}><button type="submit" className="min-h-11 hover:underline">Sign out</button></form>
      </GrownUpHeader>
      <main className="mx-auto max-w-2xl px-5 py-6 sm:py-8">
        <Link href="/teacher/class" className="inline-flex min-h-11 items-center gap-2 font-semibold hover:underline"><BackIcon /> Your class</Link>
        <h1 className="heading mt-2 text-4xl sm:text-5xl">Class cards</h1>
        <p className="mt-3 text-lg text-pretty">Add the children yourself, print a card for each one, and hand them out. The card shows how to get in.</p>
        {classes.length > 0 && (
          <ul className="mt-6 grid gap-3">
            {classes.map((group) => (
              <li key={group.id} className="panel relative flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-4">
                <Link href={`/teacher/cards/${group.id}`} className="link text-xl [overflow-wrap:anywhere] after:absolute after:inset-0">{group.name}</Link>
                <span>{group.kids === 1 ? '1 child' : `${group.kids} children`}, code <strong className="font-display text-lg font-normal">{group.code}</strong></span>
              </li>
            ))}
          </ul>
        )}
        <section className="panel mt-6 grid gap-4 p-5 sm:p-6">
          <h2 className="heading text-2xl">{classes.length > 0 ? 'Add another class' : 'Add your class'}</h2>
          <NewClass />
        </section>
        <p className="mt-5 text-ink-soft">Children you add here have no parent&rsquo;s account, so you see their reports and their parents don&rsquo;t. If parents want a daily report, send them the parents&rsquo; link instead.</p>
      </main>
    </div>
  );
}
