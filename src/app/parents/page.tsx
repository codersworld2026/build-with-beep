import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { GrownUpHeader } from '@/components/grownups/GrownUpHeader';
import { currentParent, signedInId } from '@/lib/session';
import { ParentDoor } from './ParentDoor';

export const metadata: Metadata = { title: 'Parents' };

export default async function ParentsPage() {
  if (await currentParent()) redirect('/parents/report');
  const beenBefore = (await signedInId('family')) !== null;
  return (
    <div className="quiet">
      <GrownUpHeader><Link href="/play" className="inline-flex min-h-11 items-center hover:underline">I&rsquo;m a kid</Link></GrownUpHeader>
      <main className="mx-auto grid max-w-5xl gap-8 px-5 py-8 md:grid-cols-[1fr_1.05fr] md:grid-rows-[auto_1fr] md:gap-x-14 md:py-14">
        <div>
          <h1 className="heading text-4xl sm:text-5xl">See what your child builds</h1>
          <p className="mt-4 text-lg text-pretty">
            Your child builds a superhero game by telling Beep, a friendly robot, what to make. You get a report of what they did each day.
          </p>
        </div>
        <div className="md:col-start-2 md:row-span-2 md:row-start-1"><ParentDoor beenBefore={beenBefore} /></div>
        <div>
          <h2 className="sr-only">How it works</h2>
          <ol className="grid gap-4">
            {[
              ['Create your account', 'It only needs your first name, your email and a password.'],
              ['Add your child', 'Pick a nickname, a buddy and three secret pictures together.'],
              ['Hand over the device', 'They sign in with the pictures and start mission 1.'],
            ].map(([title, words], i) => (
              <li key={title} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-sun font-display text-xl">{i + 1}</span>
                <span><strong className="block text-lg">{title}</strong>{words}</span>
              </li>
            ))}
          </ol>
        </div>
      </main>
    </div>
  );
}
