'use client';

import { useState } from 'react';
import { shortTime } from '@/lib/data/days';

/** The top of the chart: a round number of minutes that is also round when halved. */
const nice = (minutes: number) => [4, 10, 20, 30, 40, 60, 90, 120, 180, 240].find((step) => step >= minutes) ?? Math.ceil(minutes / 60) * 60;

/**
 * Minutes for each day, as columns. The same numbers are listed day by day
 * underneath, so nothing depends on being able to see or hover the chart.
 */
export function DayColumns({ days, name }: { days: { day: string; short: string; long: string; seconds: number }[]; name: string }) {
  const [shown, setShown] = useState<string | null>(null);
  const top = nice(Math.max(1, ...days.map((d) => d.seconds / 60)));
  const best = days.reduce((a, b) => (b.seconds > a.seconds ? b : a), days[0]);

  return (
    <figure>
      <figcaption className="font-semibold">Minutes built each day</figcaption>
      <div className="mt-3 flex">
        <div className="relative w-9 shrink-0 text-xs tabular-nums text-ink-soft" aria-hidden="true">
          <span className="absolute right-2 top-0 -translate-y-1/2">{top}</span>
          <span className="absolute right-2 top-16 -translate-y-1/2">{top / 2}</span>
          <span className="absolute right-2 top-32 -translate-y-1/2">0</span>
        </div>
        <div className="relative min-w-0 flex-1">
          <div className="absolute inset-x-0 top-0 h-px bg-line" />
          <div className="absolute inset-x-0 top-16 h-px bg-line" />
          <ul className="relative flex" aria-label={`Minutes ${name} built on each of the last 7 days`}>
            {days.map((d) => (
              <li key={d.day} className="relative flex-1">
                <button
                  type="button"
                  aria-label={`${d.long}: ${shortTime(d.seconds)}`}
                  className="group flex h-32 w-full items-end justify-center rounded-md border-b-2 border-ink-soft/40 focus-visible:outline-offset-0"
                  onPointerEnter={() => setShown(d.day)}
                  onPointerLeave={() => setShown(null)}
                  onFocus={() => setShown(d.day)}
                  onBlur={() => setShown(null)}
                  onClick={() => setShown(d.day)}
                >
                  <span className="relative w-full max-w-6 rounded-t bg-bar transition-[filter] group-hover:brightness-125" style={{ height: `${(d.seconds / 60 / top) * 100}%`, minHeight: d.seconds > 0 ? 3 : 0 }}>
                    {d === best && d.seconds > 0 && shown === null && (
                      <span className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-semibold">{d.seconds < 30 ? '<1' : Math.round(d.seconds / 60)}</span>
                    )}
                  </span>
                </button>
                <span className="mt-1 block text-center text-xs text-ink-soft" aria-hidden="true">{d.short}</span>
                {shown === d.day && (
                  <span className="pointer-events-none absolute bottom-[calc(100%-0.5rem)] left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink px-3 py-1.5 text-center text-sm text-white" role="tooltip">
                    <strong className="block">{shortTime(d.seconds)}</strong>
                    {d.long}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </figure>
  );
}

/** Time on each mission, as rows, with the value at the end of every bar. Row 0 is time spent playing their own game. */
export function MissionRows({ rows }: { rows: { lesson: number; title: string; /** Null when they haven't started it. */ seconds: number | null; tries: number; state: string }[] }) {
  const [shown, setShown] = useState<number | null>(null);
  /* Never less than five minutes across, so a few seconds don't look like a long time. */
  const top = Math.max(300, ...rows.map((row) => row.seconds ?? 0));
  return (
    <figure>
      <figcaption className="heading text-2xl">Time on each mission</figcaption>
      <ul className="mt-4 grid gap-1">
        {rows.map((row) => (
          <li
            key={row.lesson}
            tabIndex={0}
            className="relative grid grid-cols-[minmax(0,8.5rem)_minmax(7rem,1fr)] items-center gap-3 rounded-lg px-1 py-1.5 hover:bg-mist sm:grid-cols-[minmax(0,12rem)_minmax(7rem,1fr)]"
            onPointerEnter={() => setShown(row.lesson)}
            onPointerLeave={() => setShown(null)}
            onFocus={() => setShown(row.lesson)}
            onBlur={() => setShown(null)}
          >
            <span className="text-sm leading-tight sm:text-base">{row.lesson > 0 && `${row.lesson}. `}{row.title}</span>
            <span className="flex min-w-0 items-center gap-2">
              <span className="flex min-w-0 flex-1 items-center gap-2 border-l-2 border-ink-soft/40">
                <span className="h-5 rounded-r bg-bar" style={{ width: `calc((100% - 5rem) * ${(row.seconds ?? 0) / top})`, minWidth: row.seconds ? 4 : 0 }} />
                <span className="whitespace-nowrap text-sm font-semibold">{row.seconds === null ? <span className="font-normal text-ink-soft">not started</span> : shortTime(row.seconds)}</span>
              </span>
            </span>
            {shown === row.lesson && row.seconds !== null && (
              <span className="pointer-events-none absolute -top-9 right-2 z-10 whitespace-nowrap rounded-lg bg-ink px-3 py-1.5 text-sm text-white" role="tooltip">
                <strong>{shortTime(row.seconds)}</strong>{row.lesson > 0 && `, ${row.tries} ${row.tries === 1 ? 'try' : 'tries'}, ${row.state}`}
              </span>
            )}
          </li>
        ))}
      </ul>
    </figure>
  );
}
