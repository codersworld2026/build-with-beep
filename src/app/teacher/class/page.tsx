import type { Metadata } from 'next';
import Form from 'next/form';
import Link from 'next/link';
import { Beep } from '@/components/Beep';
import { Buddy } from '@/components/grownups/Buddy';
import { GrownUpHeader } from '@/components/grownups/GrownUpHeader';
import { KeepFresh } from '@/components/grownups/KeepFresh';
import { TimeZone } from '@/components/grownups/TimeZone';
import { FunButton, FunLink } from '@/components/ui/FunButton';
import { CheckIcon } from '@/components/ui/icons';
import { ago, clockIn, shortTime } from '@/lib/data/days';
import type { ClassKid, ClassReport } from '@/lib/data/reports';
import { CLASS_PAGE, classReport } from '@/lib/data/reports';
import { getLesson, LESSONS } from '@/lib/lessons';
import { readerToday, requireTeacher } from '@/lib/session';
import { cleanName } from '@/lib/words';
import { addPretendClass, removePretendClass, signOutTeacher } from '../actions';
import { InviteLink } from './InviteLink';

export const metadata: Metadata = { title: 'Your class' };

/** Where a child is right now, in words. */
function whereabouts(kid: ClassKid, now: Date): string {
  const mission = kid.current ? `Mission ${kid.current}: ${getLesson(kid.current)?.title}` : 'All six missions finished';
  if (kid.here) return mission;
  return kid.lastSeenAt ? `${mission}. Last here ${ago(kid.lastSeenAt, now)}` : 'Has not signed in yet';
}

function HereDot({ here }: { here: boolean }) {
  return here ? <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-leaf px-2 text-xs font-semibold">Here now</span> : null;
}

function MissionTime({ kid, lesson }: { kid: ClassKid; lesson: number }) {
  const row = kid.lessons.find((l) => l.lesson === lesson);
  if (!row) return <span className="text-ink-soft/70" aria-label="Not started">&ndash;</span>;
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg border-2 px-1.5 text-sm font-semibold ${row.completedAt ? 'border-transparent bg-leaf/35' : 'border-ink bg-sun'}`}>
      {row.completedAt ? <CheckIcon /> : null}
      {shortTime(row.seconds)}
      <span className="sr-only">{row.completedAt ? 'finished' : 'not finished'}</span>
    </span>
  );
}

function Name({ kid, now }: { kid: ClassKid; now: Date }) {
  return (
    <span className="relative flex flex-wrap items-center gap-3 text-left">
      <Buddy hero={kid.buddy} colour={kid.buddyColour} className="w-11 shrink-0" />
      <span className="min-w-0 grow basis-[min(100%,9rem)]">
        <span className="flex flex-wrap items-center gap-x-2">
          {/* Tapping anywhere around the name works too, because short names are hard to hit. */}
          <Link href={`/teacher/kid/${kid.id}`} className="link text-lg [overflow-wrap:anywhere] after:absolute after:inset-0">{kid.nickname}</Link>
          <HereDot here={kid.here} />
        </span>
        <span className="block text-sm text-ink-soft">Ages {kid.ageGroup.replace('-', ' to ')}{kid.isDemo ? ', pretend' : kid.isClass ? `, ${kid.parentName}` : `, ${kid.parentName}'s family`}</span>
        <span className="block text-sm">{whereabouts(kid, now)}</span>
      </span>
    </span>
  );
}

/** A table on a computer, and a card for each child on a phone. */
function ClassList({ kids, now }: { kids: ClassKid[]; now: Date }) {
  return (
    <>
      <div className="panel mt-4 hidden overflow-x-auto lg:block">
        <table className="w-full border-collapse text-center">
          <thead>
            <tr className="border-b-2 border-ink align-bottom text-sm">
              <th scope="col" className="px-4 py-3 text-left">Child</th>
              {LESSONS.map((lesson) => <th key={lesson.number} scope="col" className="w-24 px-2 py-3 font-semibold text-balance">{lesson.number}. {lesson.title}</th>)}
              <th scope="col" className="px-3 py-3">Today</th>
              <th scope="col" className="px-4 py-3">All time</th>
            </tr>
          </thead>
          <tbody>
            {kids.map((kid) => (
              <tr key={kid.id} className="border-b border-line last:border-0 hover:bg-mist/60">
                <th scope="row" className="max-w-80 px-4 py-3 font-normal"><Name kid={kid} now={now} /></th>
                {LESSONS.map((lesson) => <td key={lesson.number} className="px-2 py-3"><MissionTime kid={kid} lesson={lesson.number} /></td>)}
                <td className="whitespace-nowrap px-3 py-3 tabular-nums">{shortTime(kid.todaySeconds)}</td>
                <td className="whitespace-nowrap px-4 py-3 font-semibold tabular-nums">{shortTime(kid.totalSeconds)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:hidden">
        {kids.map((kid) => (
          <li key={kid.id} className="panel p-4">
            <Name kid={kid} now={now} />
            <ol className="tiles mt-3 [--columns:3]">
              {LESSONS.map((lesson) => (
                <li key={lesson.number} className="flex items-center gap-1.5 text-sm">
                  <span className="text-ink-soft" aria-label={`Mission ${lesson.number}`}>{lesson.number}.</span>
                  <MissionTime kid={kid} lesson={lesson.number} />
                </li>
              ))}
            </ol>
            <p className="mt-3 border-t border-line pt-2 text-sm"><strong>{shortTime(kid.todaySeconds)}</strong> today, <strong>{shortTime(kid.totalSeconds)}</strong> in all</p>
          </li>
        ))}
      </ul>
    </>
  );
}

/** A smaller class fits on the screen, so there is nothing to look for. */
const FIND_FROM = 12;

/** Only this many are listed until the teacher asks for the rest. */
const STUCK_FIRST = 6;

function NeedAHand({ stuck }: { stuck: ClassReport['stuck'] }) {
  const list = (some: ClassReport['stuck']) => (
    <ul className="mt-2 grid gap-1.5">
      {some.map((kid) => (
        <li key={kid.id}>
          <Link href={`/teacher/kid/${kid.id}`} className="link">{kid.nickname}</Link>: {kid.why}, {getLesson(kid.lesson)?.title}
        </li>
      ))}
    </ul>
  );
  const more = stuck.slice(STUCK_FIRST);
  return (
    <section className="mt-6 rounded-2xl border-2 border-ink bg-tang/35 px-5 py-4">
      <h2 className="heading text-2xl">Might need a hand</h2>
      {list(stuck.slice(0, STUCK_FIRST))}
      {more.length > 0 && (
        <details className="mt-2">
          <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold hover:underline">Show {more.length} more</summary>
          {list(more)}
        </details>
      )}
    </section>
  );
}

/** Finding one child, once there are too many to spot them at a glance. */
function FindAChild({ find, found }: { find: string; found: number }) {
  return (
    <div className="mt-4">
      {/* The answer shows right under the box, so the page stays where it is. */}
      <Form action="/teacher/class" scroll={false} className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <label htmlFor="find" className="w-full font-semibold sm:w-auto">Find a child</label>
        <input key={find} id="find" name="find" type="search" defaultValue={find} maxLength={40} autoComplete="off" placeholder="Child, parent or class" className="field w-auto min-w-0 max-w-full flex-1 sm:max-w-64" />
        <FunButton type="submit" size="small" tone="sky">Find</FunButton>
      </Form>
      {find && (
        <p className="mt-2" role="status">
          {found === 0 ? 'Nobody' : found === 1 ? '1 child' : `${found} children`} found for “{find}”.{' '}
          <Link href="/teacher/class" scroll={false} className="link">Show everyone</Link>
        </p>
      )}
    </div>
  );
}

function Pages({ find, report }: { find: string; report: ClassReport }) {
  const { page, pages, found } = report;
  if (pages === 1) return null;
  /* The next page of children opens at the first of them, and not at the top of the page. */
  const at = (number: number) => `/teacher/class?${new URLSearchParams({ ...(find && { find }), page: String(number) })}#children`;
  return (
    <nav aria-label="Pages of children" className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p>Children {(page - 1) * CLASS_PAGE + 1} to {Math.min(page * CLASS_PAGE, found)} of {found}</p>
      <div className="flex gap-3">
        {page > 1 && <FunLink href={at(page - 1)} size="small" tone="paper">Back {CLASS_PAGE}</FunLink>}
        {page < pages && <FunLink href={at(page + 1)} size="small" tone="paper">Next {CLASS_PAGE}</FunLink>}
      </div>
    </nav>
  );
}

export default async function ClassPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireTeacher();
  const asked = await searchParams;
  const find = cleanName(asked.find).slice(0, 40);
  const { today, timeZone } = await readerToday();
  const now = new Date();
  const report = await classReport({ find, page: Number(asked.page) }, now);
  const { kids, total } = report;
  const date = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${today}T12:00:00Z`));
  const stats = [
    { label: 'Here now', value: String(report.here) },
    { label: 'Built today', value: `${report.builtToday} of ${total}` },
    { label: 'Stickers won today', value: String(report.stickersToday) },
    { label: 'Time built today', value: shortTime(report.secondsToday) },
  ];

  return (
    <div className="quiet">
      <TimeZone used={timeZone} />
      <KeepFresh seconds={report.here > 0 ? 15 : 60} />
      <GrownUpHeader>
        <Link href="/teacher/cards" className="inline-flex min-h-11 items-center hover:underline">Class cards</Link>
        <Link href="/teacher/settings" className="inline-flex min-h-11 items-center hover:underline">Settings</Link>
        <form action={signOutTeacher}><button type="submit" className="min-h-11 hover:underline">Sign out</button></form>
      </GrownUpHeader>
      <main className="mx-auto max-w-6xl px-5 py-8 sm:py-10">
        <h1 className="heading text-4xl sm:text-5xl">Your class</h1>
        <p className="mt-2 text-lg">{date}, {clockIn(timeZone, now)}. This page keeps itself up to date.</p>

        {total === 0 ? (
          <section className="panel mt-7 grid gap-6 p-6 sm:grid-cols-[8rem_1fr] sm:p-8">
            <Beep className="w-28" />
            <div className="grid justify-items-start gap-4">
              <h2 className="heading text-3xl">Nobody has joined yet</h2>
              <p className="max-w-prose text-lg">Send parents this link. They set up their child, and you see them here the moment they start.</p>
              <InviteLink />
              <div className="mt-3 grid justify-items-start gap-2 border-t-2 border-line pt-5">
                <p>Teaching a group? Add the children yourself and print a card for each one.</p>
                <FunLink href="/teacher/cards" tone="sun">Make class cards</FunLink>
              </div>
              <form action={addPretendClass} className="mt-3 grid justify-items-start gap-2 border-t-2 border-line pt-5">
                <p>Want to see how this page looks with children in it?</p>
                <FunButton type="submit" tone="leaf">Add a pretend class</FunButton>
              </form>
            </div>
          </section>
        ) : (
          <>
            {report.hasDemo && (
              <form action={removePretendClass} className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-ink bg-sky/30 px-5 py-3">
                <p className="font-semibold">Maya, Leo, Zara and Noah are pretend, so you can see how this page works.</p>
                <FunButton type="submit" size="small" tone="paper">Remove them</FunButton>
              </form>
            )}

            <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label} className="panel flex flex-col-reverse justify-end px-5 py-4">
                  <dt className="text-ink-soft">{stat.label}</dt>
                  <dd className="heading text-3xl">{stat.value}</dd>
                </div>
              ))}
            </dl>

            {report.stuck.length > 0 && <NeedAHand stuck={report.stuck} />}

            <section id="children" className="mt-8">
              <h2 className="heading text-2xl">Time on each mission</h2>
              <p className="mt-1 text-ink-soft">Green with a tick is finished. Yellow is where they are now. Today and all time also count playing their own game. Whoever is here now is at the top. Press a name to see what they told Beep.</p>
              {(total > FIND_FROM || find) && <FindAChild find={find} found={report.found} />}
              {kids.length > 0 && <ClassList kids={kids} now={now} />}
              <Pages find={find} report={report} />
            </section>

            <section className="panel mt-8 grid gap-3 p-5 sm:p-6">
              <h2 className="heading text-2xl">Invite more families</h2>
              <p>Send parents this link. Their child shows up here as soon as they are added.</p>
              <InviteLink />
              <p className="mt-2">Teaching a group? <Link href="/teacher/cards" className="link">Add the children yourself and print their cards</Link>.</p>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
