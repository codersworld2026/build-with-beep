/** What parents and the teacher see. */
import { STUCK_MINUTES } from '../lessons.ts';
import { addDays, dayIn, HOME_ZONE } from './days.ts';
import { query, queryOne } from './db.ts';
import type { Ask, Kid, LessonProgress } from './progress.ts';
import { getKid, kidsInFamily, nextLesson } from './progress.ts';

export type LessonDay = { lesson: number; seconds: number; finished: boolean; asks: string[] };
export type DayReport = { day: string; seconds: number; lessons: LessonDay[]; playSeconds: number };
export type KidReport = { kid: Kid; days: DayReport[] };

type TimeRow = { kidId: string; day: string; lesson: number; seconds: number };
type EventRow = { kidId: string; day: string; lesson: number; kind: 'start' | 'ask' | 'finish'; detail: Partial<Ask>; at: Date };

/** A list of children, in the form the database can look up quickly. */
const THESE = "kid_id = any(string_to_array($1, ',')::uuid[])";

const timeSince = (ids: string[], since: string) =>
  query<TimeRow>(
    `select kid_id::text as "kidId", day::text as day, lesson, seconds from daily_activity where ${THESE} and day >= $2::text::date`,
    [ids.join(','), since],
  );

type TotalRow = { kidId: string; seconds: number; playSeconds: number };

/** All the time ever spent, and how much of it was playing their own game. */
const totalTime = (ids: string[]) =>
  query<TotalRow>(
    `select kid_id::text as "kidId", sum(seconds)::int as seconds, coalesce(sum(seconds) filter (where lesson = 0), 0)::int as "playSeconds"
     from daily_activity where ${THESE} group by kid_id`,
    [ids.join(',')],
  );

const EVENT = 'kid_id::text as "kidId", day::text as day, lesson, kind, detail, created_at as at';

const eventsSince = (ids: string[], since: string) =>
  query<EventRow>(`select ${EVENT} from events where ${THESE} and day >= $2::text::date order by created_at, id`, [ids.join(','), since]);

type StickerRow = { kidId: string; day: string; stickers: number };

const stickersSince = (ids: string[], since: string) =>
  query<StickerRow>(
    `select kid_id::text as "kidId", day::text as day, count(*)::int as stickers from events
     where ${THESE} and day >= $2::text::date and kind = 'finish' group by kid_id, day`,
    [ids.join(','), since],
  );

/** Puts a child's time and events together, newest day first. */
export function buildDays(time: TimeRow[], events: EventRow[]): DayReport[] {
  const days = [...new Set([...time, ...events].map((row) => row.day))].sort().reverse();
  return days.map((day) => {
    const dayTime = time.filter((row) => row.day === day);
    const dayEvents = events.filter((row) => row.day === day && row.lesson > 0);
    const numbers = [...new Set([...dayTime.filter((row) => row.lesson > 0), ...dayEvents].map((row) => row.lesson))].sort((a, b) => a - b);
    return {
      day,
      seconds: dayTime.reduce((sum, row) => sum + row.seconds, 0),
      playSeconds: dayTime.find((row) => row.lesson === 0)?.seconds ?? 0,
      lessons: numbers.map((lesson) => ({
        lesson,
        seconds: dayTime.find((row) => row.lesson === lesson)?.seconds ?? 0,
        finished: dayEvents.some((row) => row.lesson === lesson && row.kind === 'finish'),
        asks: dayEvents.filter((row) => row.lesson === lesson && row.kind === 'ask' && row.detail.said).map((row) => row.detail.said as string),
      })),
    };
  });
}

export async function familyReport(familyId: string, since: string): Promise<KidReport[]> {
  const kids = await kidsInFamily(familyId);
  if (kids.length === 0) return [];
  const ids = kids.map((kid) => kid.id);
  const [time, events] = await Promise.all([timeSince(ids, since), eventsSince(ids, since)]);
  return kids.map((kid) => ({
    kid,
    days: buildDays(time.filter((row) => row.kidId === kid.id), events.filter((row) => row.kidId === kid.id)),
  }));
}

/* ── The teacher's view ───────────────────────────────────────────────────── */

/** The class page asks for these again and again, so they leave out the child's game and stickers. */
type Basics = Pick<Kid, 'id' | 'nickname' | 'ageGroup' | 'buddy' | 'buddyColour' | 'timeZone' | 'lastSeenAt'> & { /** Or the name of the class, for a child the teacher added. */ parentName: string; isDemo: boolean; isClass: boolean };
type Missions = { lessons: Pick<LessonProgress, 'lesson' | 'seconds' | 'tries' | 'completedAt'>[] };

type Seen = {
  /** Heard from in the last 45 seconds. */
  here: boolean;
  /** The mission they are on, or null when all six are finished. */
  current: number | null;
  /** Missions and playing their own game, together. Today's time counts the same way. */
  totalSeconds: number;
  playSeconds: number;
  todaySeconds: number;
  finishedToday: number;
  /** Why they might need a hand, if they do. */
  stuck: string | null;
};

export type ClassKid = Basics & Missions & Seen;

const STUCK_TRIES = 5;

export function whyStuck(kid: Pick<Kid, 'ageGroup'>, row: Pick<LessonProgress, 'seconds' | 'tries' | 'completedAt'> | undefined): string | null {
  if (!row || row.completedAt) return null;
  if (row.seconds >= STUCK_MINUTES[kid.ageGroup] * 60) return `${Math.round(row.seconds / 60)} minutes on this mission`;
  if (row.tries >= STUCK_TRIES) return `${row.tries} tries on this mission`;
  return null;
}

const isHere = (kid: Pick<Kid, 'lastSeenAt'>, now: Date) => kid.lastSeenAt !== null && now.getTime() - kid.lastSeenAt.getTime() < 45_000;

type Today = Map<string, { day: string; seconds: number; stickers: number }>;

/** What each child has done today. "Today" is their own, so a class can be spread around the world. */
async function doneToday(kids: Pick<Kid, 'id' | 'timeZone' | 'lastSeenAt'>[], now: Date): Promise<Today> {
  /* Anyone last seen three days ago has done nothing today, wherever they are. */
  const recent = kids.filter((kid) => kid.lastSeenAt && now.getTime() - kid.lastSeenAt.getTime() < 3 * 86_400_000);
  const ids = recent.map((kid) => kid.id);
  /* The furthest behind a time zone can be is one day. */
  const since = addDays(dayIn('UTC', now), -1);
  const [time, stickers] = await Promise.all([timeSince(ids, since), stickersSince(ids, since)]);

  const days = new Map<string, string>();
  const dayFor = (zone: string) => days.get(zone) ?? days.set(zone, dayIn(zone, now)).get(zone)!;
  const done: Today = new Map(recent.map((kid) => [kid.id, { day: dayFor(kid.timeZone ?? HOME_ZONE), seconds: 0, stickers: 0 }]));
  for (const row of time) {
    const mine = done.get(row.kidId);
    if (mine?.day === row.day) mine.seconds += row.seconds;
  }
  for (const row of stickers) {
    const mine = done.get(row.kidId);
    if (mine?.day === row.day) mine.stickers += row.stickers;
  }
  return done;
}

function lookAt<K extends Pick<Kid, 'id' | 'ageGroup' | 'lastSeenAt'> & Missions>(kid: K, today: Today, total: TotalRow | undefined, now: Date): K & Seen {
  const current = nextLesson(kid);
  return {
    ...kid,
    here: isHere(kid, now),
    current,
    totalSeconds: total?.seconds ?? 0,
    playSeconds: total?.playSeconds ?? 0,
    todaySeconds: today.get(kid.id)?.seconds ?? 0,
    finishedToday: today.get(kid.id)?.stickers ?? 0,
    stuck: whyStuck(kid, kid.lessons.find((row) => row.lesson === current)),
  };
}

/** The class page shows this many children at once, so it stays quick however big the class gets. */
export const CLASS_PAGE = 50;

export type ClassReport = {
  /** These count everyone, even while the teacher is looking for one child. */
  total: number;
  here: number;
  builtToday: number;
  stickersToday: number;
  secondsToday: number;
  hasDemo: boolean;
  stuck: { id: string; nickname: string; lesson: number; why: string }[];
  /** How many children there are to look through, and the ones on this page. */
  found: number;
  page: number;
  pages: number;
  kids: ClassKid[];
};

/** Makes "zoe" find Zoë. */
const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

export async function classReport({ find = '', page = 1 }: { find?: string; page?: number } = {}, now = new Date()): Promise<ClassReport> {
  const joined = await query<Basics>(
    `select k.id, k.nickname, k.age_group as "ageGroup", k.buddy, k.buddy_colour as "buddyColour", k.time_zone as "timeZone", k.last_seen_at as "lastSeenAt",
       f.parent_name as "parentName", f.is_demo as "isDemo", f.is_class as "isClass"
     from kids k join families f on f.id = k.family_id order by k.created_at, k.id`,
  );
  /* Children who are here come first, in the order they joined so that nobody jumps about. Then whoever was here last. */
  const when = (kid: Basics) => (isHere(kid, now) ? now.getTime() : (kid.lastSeenAt?.getTime() ?? 0));
  const everyone = joined.toSorted((a, b) => when(b) - when(a));

  const wanted = plain(find);
  const matching = wanted ? everyone.filter((kid) => plain(kid.nickname).includes(wanted) || plain(kid.parentName).includes(wanted)) : everyone;
  const pages = Math.max(1, Math.ceil(matching.length / CLASS_PAGE));
  const current = Math.min(Math.max(1, Math.trunc(page) || 1), pages);
  const shown = matching.slice((current - 1) * CLASS_PAGE, current * CLASS_PAGE);
  const ids = shown.map((kid) => kid.id);

  const [today, totals, lessons, slow] = await Promise.all([
    doneToday(everyone, now),
    totalTime(ids),
    query<Missions['lessons'][number] & { kidId: string }>(
      `select kid_id::text as "kidId", lesson, seconds, tries, completed_at as "completedAt" from lesson_progress where ${THESE} order by lesson`,
      [ids.join(',')],
    ),
    query<{ kidId: string; lesson: number; seconds: number; tries: number; completedAt: null }>(
      `select kid_id::text as "kidId", lesson, seconds, tries, completed_at as "completedAt" from lesson_progress
       where completed_at is null and (seconds >= $1::int or tries >= ${STUCK_TRIES})`,
      [Math.min(...Object.values(STUCK_MINUTES)) * 60],
    ),
  ]);
  const total = new Map(totals.map((row) => [row.kidId, row]));
  const missions = Map.groupBy(lessons, (row) => row.kidId);
  const slowest = new Map(slow.map((row) => [row.kidId, row]));
  const done = [...today.values()];

  return {
    total: everyone.length,
    here: everyone.filter((kid) => isHere(kid, now)).length,
    builtToday: done.filter((mine) => mine.seconds > 0).length,
    stickersToday: done.reduce((sum, mine) => sum + mine.stickers, 0),
    secondsToday: done.reduce((sum, mine) => sum + mine.seconds, 0),
    hasDemo: everyone.some((kid) => kid.isDemo),
    stuck: everyone.flatMap((kid) => {
      const row = slowest.get(kid.id);
      const why = whyStuck(kid, row);
      return row && why ? [{ id: kid.id, nickname: kid.nickname, lesson: row.lesson, why }] : [];
    }),
    found: matching.length,
    page: current,
    pages,
    kids: shown.map((kid) => lookAt({ ...kid, lessons: missions.get(kid.id) ?? [] }, today, total.get(kid.id), now)),
  };
}

export type TimelineEntry = { day: string; lesson: number; kind: EventRow['kind']; at: Date; ask: Ask | null };

/** The page for one child shows this many things they did, newest last. */
export const TIMELINE_LENGTH = 300;

/** What one child has done, oldest first. `more` is true when there was too much to show. */
export async function kidTimeline(kidId: string, now = new Date()): Promise<{ kid: Kid & ClassKid; timeline: TimelineEntry[]; more: boolean } | null> {
  const found = await getKid(kidId);
  if (!found) return null;
  const [today, [total], family, latest] = await Promise.all([
    doneToday([found], now),
    totalTime([kidId]),
    queryOne<Pick<Basics, 'parentName' | 'isDemo' | 'isClass'>>('select parent_name as "parentName", is_demo as "isDemo", is_class as "isClass" from families where id = $1::uuid', [found.familyId]),
    query<EventRow>(`select ${EVENT} from events where kid_id = $1::uuid order by created_at desc, id desc limit ${TIMELINE_LENGTH + 1}`, [kidId]),
  ]);
  if (!family) return null;
  const events = latest.slice(0, TIMELINE_LENGTH).reverse();
  return {
    kid: lookAt({ ...found, ...family }, today, total, now),
    more: latest.length > TIMELINE_LENGTH,
    timeline: events.map((row) => ({
      day: row.day,
      lesson: row.lesson,
      kind: row.kind,
      at: row.at,
      ask: row.kind === 'ask'
        ? { said: row.detail.said ?? '', understood: row.detail.understood !== false, got: row.detail.got ?? [], guessed: row.detail.guessed ?? [] }
        : null,
    })),
  };
}
