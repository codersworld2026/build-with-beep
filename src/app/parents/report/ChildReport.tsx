import { GamePicture } from '@/components/game/GamePicture';
import { DayColumns } from '@/components/grownups/Bars';
import { Sticker } from '@/components/Sticker';
import { Art } from '@/components/ui/Art';
import { CheckIcon } from '@/components/ui/icons';
import { addDays, dayName, spokenTime } from '@/lib/data/days';
import { isFinished } from '@/lib/data/progress';
import type { DayReport, KidReport, LessonDay } from '@/lib/data/reports';
import { heroUrl } from '@/lib/game/art';
import { getLesson, LESSON_COUNT, LESSONS } from '@/lib/lessons';
import { ChildSettings } from './Settings';

const list = (words: string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`);
const shortDay = (day: string) => new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: 'UTC' }).format(new Date(`${day}T12:00:00Z`));

/** "Ruby built for 14 minutes today and won 2 stickers." */
function headline(name: string, day: DayReport | undefined): string {
  if (!day) return `${name} hasn't built anything today`;
  const won = day.lessons.filter((lesson) => lesson.finished).length;
  const stickers = won === 1 ? 'a sticker' : `${won} stickers`;
  if (day.seconds === 0) return won ? `${name} won ${stickers} today` : `${name} has just started building today`;
  return `${name} built for ${spokenTime(day.seconds)} today${won ? ` and won ${stickers}` : ''}`;
}

const MOST_PROMPTS = 4;

function Mission({ row }: { row: LessonDay }) {
  const lesson = getLesson(row.lesson);
  if (!lesson) return null;
  const more = row.asks.length - MOST_PROMPTS;
  return (
    <li className="grid gap-2 border-t-2 border-line py-4 first:border-0 first:pt-0">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h3 className="heading text-xl">{lesson.title}</h3>
        <span className={`inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-2.5 text-sm font-semibold ${row.finished ? 'bg-leaf' : 'bg-white'}`}>
          {row.finished ? <><CheckIcon /> Finished</> : 'Worked on it'}
        </span>
        {row.seconds > 0 && <span className="text-ink-soft">{spokenTime(row.seconds)}</span>}
      </div>
      {row.asks.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-ink-soft">What they told Beep</p>
          <ul className="mt-1 grid gap-1">
            {row.asks.slice(0, MOST_PROMPTS).map((said, i) => <li key={i} className="[overflow-wrap:anywhere]">“{said}”</li>)}
            {more > 0 && <li className="text-ink-soft">and {more} more</li>}
          </ul>
        </div>
      )}
      {row.finished && (
        <div>
          <p className="text-sm font-semibold text-ink-soft">What they learned</p>
          <p className="mt-1">{lesson.learned}</p>
        </div>
      )}
    </li>
  );
}

function DayDetail({ day, name }: { day: DayReport; name: string }) {
  return (
    <>
      <ul>{day.lessons.map((row) => <Mission key={row.lesson} row={row} />)}</ul>
      {day.playSeconds > 0 && <p className="mt-1">{name} also played their own game for {spokenTime(day.playSeconds)}.</p>}
    </>
  );
}

/** Everything a parent wants to know about one child, today first. */
export function ChildReport({ report, today }: { report: KidReport; /** The date where the child is. */ today: string }) {
  const { kid, days } = report;
  const name = kid.nickname;
  const now = days.find((day) => day.day === today && day.seconds + day.lessons.length > 0);
  const last = now ? undefined : days.find((day) => day.day < today);
  const shown = now ?? last;
  const latest = shown?.lessons.at(-1);
  const question = latest && getLesson(latest.lesson)?.askAtHome;
  const stickers = LESSONS.filter((lesson) => isFinished(kid, lesson.number)).length;
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6)).map((day) => ({
    day, short: shortDay(day), long: dayName(day, today), seconds: days.find((d) => d.day === day)?.seconds ?? 0,
  }));
  const earlier = days.filter((day) => day !== shown && day.day < today && day.seconds > 0);

  return (
    <article className="panel overflow-hidden" id={kid.id}>
      <header className="flex flex-wrap items-center gap-4 border-b-2 border-ink bg-sun px-5 py-4 sm:px-7">
        <Art src={heroUrl(kid.buddy, kid.buddyColour)} className="w-16 shrink-0" />
        <h2 className="heading min-w-0 grow basis-[min(100%,10rem)] text-2xl [overflow-wrap:anywhere] sm:text-3xl">{headline(name, now)}</h2>
      </header>

      <div className="grid grid-cols-1 gap-8 p-5 sm:p-7 md:grid-cols-[minmax(0,1fr)_14rem]">
        <div className="grid grid-cols-1 content-start gap-7">
          {shown ? (
            <section>
              {last && <h3 className="mb-3 font-semibold text-ink-soft">Last time: {dayName(last.day, today)}, {spokenTime(last.seconds)}</h3>}
              <DayDetail day={shown} name={name} />
            </section>
          ) : (
            <p className="text-lg">Nothing here yet. The report fills in as soon as {name} starts mission 1.</p>
          )}
          {question && (
            <section className="rounded-2xl border-2 border-ink bg-leaf/25 px-5 py-4">
              <h3 className="font-semibold">Ask {name}</h3>
              <p className="mt-0.5 text-xl font-semibold text-pretty">“{question}”</p>
            </section>
          )}
          {days.length > 0 && <DayColumns days={week} name={name} />}
        </div>

        <aside className="grid grid-cols-1 content-start gap-5">
          <div>
            <h3 className="font-semibold">{kid.game.title || `${name}'s game so far`}</h3>
            <div className="card mt-2 max-w-52 overflow-hidden md:max-w-none"><GamePicture game={kid.game} /></div>
          </div>
          <div>
            <h3 className="font-semibold">{stickers} of {LESSON_COUNT} stickers</h3>
            <ul className="mt-2 grid max-w-52 grid-cols-3 gap-2 md:max-w-none">
              {LESSONS.map((lesson) => {
                const row = kid.lessons.find((l) => l.lesson === lesson.number);
                return (
                  <li key={lesson.number}>
                    {row?.completedAt ? <Sticker lesson={lesson.number} game={row.sticker ?? kid.game} /> : (
                      <span className="flex aspect-square items-center justify-center rounded-full border-2 border-dashed border-ink-soft/50 font-display text-lg text-ink-soft" role="img" aria-label={`${lesson.title}: no sticker yet`}>{lesson.number}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>
      </div>

      <div className="px-5 pb-4 sm:px-7">
        {earlier.length > 0 && (
          <details className="border-t-2 border-line pt-4">
            <summary className="min-h-11 cursor-pointer py-2 font-semibold">Earlier days</summary>
            <ul className="grid gap-3 pb-3 pt-2">
              {earlier.map((day) => (
                <li key={day.day}>
                  <strong>{dayName(day.day, today)}</strong>, {spokenTime(day.seconds)}
                  <span className="block text-ink-soft">
                    {list(day.lessons.map((row) => `${getLesson(row.lesson)?.title}${row.finished ? ' (finished)' : ''}`)) || 'Played their own game'}
                  </span>
                </li>
              ))}
            </ul>
          </details>
        )}
        <ChildSettings kidId={kid.id} name={name} />
      </div>
    </article>
  );
}
