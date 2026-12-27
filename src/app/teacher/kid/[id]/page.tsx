import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GamePicture } from '@/components/game/GamePicture';
import { MissionRows } from '@/components/grownups/Bars';
import { GrownUpHeader } from '@/components/grownups/GrownUpHeader';
import { KeepFresh } from '@/components/grownups/KeepFresh';
import { Art } from '@/components/ui/Art';
import { BackIcon } from '@/components/ui/icons';
import type { Told } from '@/lib/beep/build';
import { ago, clockIn, dayIn, dayName, HOME_ZONE, placeOf, shortTime } from '@/lib/data/days';
import { getPupil } from '@/lib/data/classes';
import type { TimelineEntry } from '@/lib/data/reports';
import { kidTimeline } from '@/lib/data/reports';
import { heroUrl } from '@/lib/game/art';
import { getLesson, LESSON_COUNT, LESSONS } from '@/lib/lessons';
import { readerToday, requireTeacher } from '@/lib/session';
import { signOutTeacher } from '../../actions';
import { NewCode, PrintCards, RemoveForGood } from '../../cards/CardForms';
import { PasswordLinkForm } from '../../PasswordLinkForm';

export const metadata: Metadata = { title: 'One child' };

const tell = (list: Told[]) => list.map((row) => `${row.label.toLowerCase()}: ${row.value}`).join('; ');

function Entry({ entry, zone }: { entry: TimelineEntry; zone: string }) {
  const { ask } = entry;
  const title = getLesson(entry.lesson)?.title ?? '';
  return (
    <li className="grid gap-x-4 gap-y-0.5 border-t border-line py-3 first:border-0 sm:grid-cols-[5.5rem_1fr]">
      <time dateTime={entry.at.toISOString()} className="text-sm text-ink-soft tabular-nums sm:pt-0.5">{clockIn(zone, entry.at)}</time>
      <div>
        {entry.kind === 'start' && <p>Started <strong>{title}</strong></p>}
        {entry.kind === 'finish' && <p>Finished <strong>{title}</strong> and won the {getLesson(entry.lesson)?.sticker} sticker</p>}
        {ask && (
          <>
            <p className="text-lg font-semibold [overflow-wrap:anywhere]">“{ask.said}”</p>
            {!ask.understood && <p className="text-ink-soft">Beep couldn&rsquo;t work this one out, so they had to try again.</p>}
            {ask.got.length > 0 && <p className="text-ink-soft">They chose {tell(ask.got)}</p>}
            {ask.guessed.length > 0 && <p className="text-ink-soft">Beep guessed {tell(ask.guessed)}</p>}
          </>
        )}
      </div>
    </li>
  );
}

export default async function KidPage({ params }: { params: Promise<{ id: string }> }) {
  await requireTeacher();
  const found = await kidTimeline((await params).id);
  if (!found) notFound();
  const { kid, timeline, more } = found;
  const pupil = kid.isClass ? await getPupil(kid.id) : undefined;
  const { timeZone } = await readerToday();
  const now = new Date();
  const zone = kid.timeZone ?? HOME_ZONE;
  const today = dayIn(zone, now);
  const days = [...new Set(timeline.map((entry) => entry.day))].reverse();
  const stickers = kid.lessons.filter((row) => row.completedAt).length;
  const rows = LESSONS.map((lesson) => {
    const row = kid.lessons.find((l) => l.lesson === lesson.number);
    return { lesson: lesson.number, title: lesson.title, seconds: row ? row.seconds : null, tries: row?.tries ?? 0, state: row?.completedAt ? 'finished' : 'not finished yet' };
  });
  if (kid.playSeconds > 0) rows.push({ lesson: 0, title: 'Playing their own game', seconds: kid.playSeconds, tries: 0, state: '' });
  const stats = [
    { label: 'Today', value: shortTime(kid.todaySeconds) },
    { label: 'All time', value: shortTime(kid.totalSeconds) },
    { label: 'Stickers', value: `${stickers} of ${LESSON_COUNT}` },
  ];

  return (
    <div className="quiet">
      <KeepFresh seconds={15} />
      <GrownUpHeader>
        <Link href="/teacher/cards" className="inline-flex min-h-11 items-center hover:underline">Classes</Link>
        <Link href="/teacher/settings" className="inline-flex min-h-11 items-center hover:underline">Settings</Link>
        <form action={signOutTeacher}><button type="submit" className="min-h-11 hover:underline">Sign out</button></form>
      </GrownUpHeader>
      <main className="mx-auto max-w-5xl px-5 py-6 sm:py-8">
        <Link href="/teacher/class" className="inline-flex min-h-11 items-center gap-2 font-semibold hover:underline"><BackIcon /> Your class</Link>

        <header className="mt-2 flex flex-wrap items-center gap-4">
          <Art src={heroUrl(kid.buddy, kid.buddyColour)} className="w-20 shrink-0" />
          <div className="min-w-0 grow basis-[min(100%,10rem)]">
            <h1 className="heading text-4xl [overflow-wrap:anywhere] sm:text-5xl">{kid.nickname}</h1>
            <p className="mt-1 text-lg">
              Ages {kid.ageGroup.replace('-', ' to ')}{kid.isDemo ? ', pretend' : kid.isClass ? `, ${kid.parentName}` : `, ${kid.parentName}'s family`}.{' '}
              {kid.here ? <strong>Here now</strong> : kid.lastSeenAt ? `Last here ${ago(kid.lastSeenAt, now)}` : 'Has not signed in yet'}
              {kid.current ? `, on mission ${kid.current}` : ', with all six missions finished'}.
            </p>
          </div>
        </header>

        {kid.stuck && (
          <p className="mt-5 rounded-2xl border-2 border-ink bg-tang/35 px-5 py-3">
            <strong>Might need a hand:</strong> {kid.stuck}, {getLesson(kid.current ?? 0)?.title}.
          </p>
        )}

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_14rem]">
          <div className="grid grid-cols-1 content-start gap-6">
            <dl className="grid grid-cols-3 gap-3">
              {stats.map((stat) => (
                <div key={stat.label} className="panel flex flex-col-reverse justify-end px-2.5 py-3 sm:px-4">
                  <dt className="text-sm text-ink-soft">{stat.label}</dt>
                  <dd className="heading text-xl sm:text-2xl">{stat.value}</dd>
                </div>
              ))}
            </dl>
            <section className="panel p-5 sm:p-6"><MissionRows rows={rows} /></section>
          </div>
          <div>
            <h2 className="font-semibold">{kid.game.title || 'Their game so far'}</h2>
            <div className="card mt-2 max-w-52 overflow-hidden md:max-w-none"><GamePicture game={kid.game} /></div>
          </div>
        </div>

        <section className="panel mt-6 p-5 sm:p-6">
          <h2 className="heading text-2xl">What they did, step by step</h2>
          {timeZone !== zone && timeline.length > 0 && <p className="mt-1 text-ink-soft">Times are on {kid.nickname}&rsquo;s own clock, in {placeOf(zone)}.</p>}
          {more && <p className="mt-1 text-ink-soft">These are the latest {timeline.length} things. Older ones aren&rsquo;t shown.</p>}
          {timeline.length === 0 && <p className="mt-2 text-lg">Nothing yet. This fills in as soon as {kid.nickname} starts mission 1.</p>}
          {days.map((day) => (
            <section key={day} className="mt-5">
              <h3 className="font-semibold">{dayName(day, today)}</h3>
              <ol className="mt-1">
                {timeline.filter((entry) => entry.day === day).map((entry, i) => <Entry key={i} entry={entry} zone={zone} />)}
              </ol>
            </section>
          ))}
        </section>

        {pupil && (
          <section className="panel mt-6 grid gap-3 p-5 sm:p-6">
            <h2 className="heading text-2xl">{kid.nickname}&rsquo;s code</h2>
            {pupil.code && <p className="kid-code">{pupil.code}</p>}
            <PrintCards name={kid.parentName} pupils={[pupil]} />
            <p>Has someone else seen it? Make a new code and this one stops working. Their game and stickers stay.</p>
            <NewCode kidId={kid.id} nickname={kid.nickname} />
            <details>
              <summary className="min-h-11 cursor-pointer py-2 font-semibold text-ink-soft">Remove {kid.nickname}</summary>
              <div className="grid gap-3 pb-1">
                <p>This deletes their game, their stickers and everything they told Beep. It can&rsquo;t be undone.</p>
                <RemoveForGood who={{ kidId: kid.id }} label={`Remove ${kid.nickname}`} />
              </div>
            </details>
          </section>
        )}

        {!kid.isDemo && !kid.isClass && (
          <details className="mt-6">
            <summary className="min-h-11 cursor-pointer py-2 font-semibold">Has {kid.parentName} forgotten their password?</summary>
            <div className="panel mt-2 p-5"><PasswordLinkForm kidId={kid.id} /></div>
          </details>
        )}
      </main>
    </div>
  );
}
