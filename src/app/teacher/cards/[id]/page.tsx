import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Buddy } from '@/components/grownups/Buddy';
import { GrownUpHeader } from '@/components/grownups/GrownUpHeader';
import { BackIcon } from '@/components/ui/icons';
import { getClass, listPupils, MAX_IN_CLASS } from '@/lib/data/classes';
import { requireTeacher } from '@/lib/session';
import { signOutTeacher } from '../../actions';
import { SiteName } from '../SiteName';
import { MoreChildren, PrintCards, RemoveForGood } from '../CardForms';

export const metadata: Metadata = { title: 'One class' };

export default async function OneClassPage({ params }: { params: Promise<{ id: string }> }) {
  await requireTeacher();
  const group = await getClass((await params).id);
  if (!group) notFound();
  const kids = await listPupils(group.id);
  return (
    <div className="quiet">
      <GrownUpHeader>
        <form action={signOutTeacher}><button type="submit" className="min-h-11 hover:underline">Sign out</button></form>
      </GrownUpHeader>
      <main className="mx-auto max-w-2xl px-5 py-6 sm:py-8">
        <Link href="/teacher/cards" className="inline-flex min-h-11 items-center gap-2 font-semibold hover:underline"><BackIcon /> Classes</Link>
        <h1 className="heading mt-2 text-4xl [overflow-wrap:anywhere] sm:text-5xl">{group.name}</h1>
        {kids.length > 0 && (
          <section className="mt-5 rounded-2xl border-2 border-ink bg-sun/45 px-5 py-4 text-lg">
            <h2 className="heading text-2xl">Tell the children</h2>
            <ol className="mt-1 grid list-decimal gap-1 pl-6">
              <li>Go to <strong><SiteName /></strong></li>
              <li>Press <strong>I&rsquo;m a kid</strong></li>
              <li>Type your own code</li>
            </ol>
          </section>
        )}

        <section className="panel mt-6 grid gap-4 p-5 sm:p-6">
          <h2 className="heading text-2xl">{kids.length === 1 ? '1 child' : `${kids.length} children`}</h2>
          {kids.length > 0 && (
            <>
              <ul className="grid">
                {kids.map((kid) => (
                  <li key={kid.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-line py-2 first:border-0">
                    <span className="relative flex min-h-11 min-w-0 items-center gap-3">
                      <Buddy hero={kid.buddy} colour={kid.buddyColour} className="w-10 shrink-0" />
                      <Link href={`/teacher/kid/${kid.id}`} className="link min-w-0 text-lg [overflow-wrap:anywhere] after:absolute after:inset-0">{kid.nickname}</Link>
                    </span>
                    {kid.code ? <span className="kid-code">{kid.code}</span> : <span className="text-ink-soft">No code yet. Press their name.</span>}
                  </li>
                ))}
              </ul>
              <PrintCards name={group.name} pupils={kids} />
              <p>Lost code? It&rsquo;s always here. If someone else has seen it, press the child&rsquo;s name to make a new one.</p>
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
