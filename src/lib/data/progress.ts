/** What a child has built, and how long they spent on it. */
import type { Told } from '../beep/build.ts';
import type { AgeGroup, Colour, Game, Hero } from '../game/options.ts';
import { cleanGame } from '../game/options.ts';
import { LESSON_COUNT } from '../lessons.ts';
import type { Row } from './db.ts';
import { query } from './db.ts';

export type LessonProgress = {
  lesson: number;
  step: string;
  seconds: number;
  tries: number;
  /** The game as it was when the sticker was earned. */
  sticker: Game | null;
  startedAt: Date;
  completedAt: Date | null;
};

export type Kid = {
  id: string;
  familyId: string;
  nickname: string;
  ageGroup: AgeGroup;
  buddy: Hero;
  buddyColour: Colour;
  game: Game;
  /** Null until they first open a mission. */
  timeZone: string | null;
  lastSeenAt: Date | null;
  lessons: LessonProgress[];
};

const KID = `id, family_id as "familyId", nickname, age_group as "ageGroup", buddy, buddy_colour as "buddyColour", game, time_zone as "timeZone", last_seen_at as "lastSeenAt"`;
const LESSON = `kid_id as "kidId", lesson, step, seconds, tries, sticker, started_at as "startedAt", completed_at as "completedAt"`;

/** Loads children with their missions. `where` is always one of the fixed filters below. */
async function loadKids(where: string, params: string[]): Promise<Kid[]> {
  const kids = await query<Omit<Kid, 'lessons'>>(`select ${KID} from kids where ${where} order by created_at`, params);
  if (kids.length === 0) return [];
  const lessons = Map.groupBy(
    await query<LessonProgress & { kidId: string } & Row>(
      `select ${LESSON} from lesson_progress where kid_id in (select id from kids where ${where}) order by lesson`,
      params,
    ),
    (row) => row.kidId,
  );
  return kids.map((kid) => ({
    ...kid,
    game: cleanGame(kid.game),
    lessons: (lessons.get(kid.id) ?? []).map((row) => ({ ...row, sticker: row.sticker ? cleanGame(row.sticker) : null })),
  }));
}

/** Addresses can be typed by hand, and the database refuses an id that isn't one. */
const isId = (value: string) => /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);

export const getKid = async (kidId: string): Promise<Kid | undefined> => (isId(kidId) ? (await loadKids('id = $1::uuid', [kidId]))[0] : undefined);
export const kidsInFamily = (familyId: string) => loadKids('family_id = $1::uuid', [familyId]);

type HasLessons = { lessons: Pick<LessonProgress, 'lesson' | 'completedAt'>[] };

export const isFinished = (kid: HasLessons, lesson: number) => kid.lessons.some((row) => row.lesson === lesson && row.completedAt !== null);

/** A mission opens once the one before it is finished. */
export const canOpen = (kid: HasLessons, lesson: number) =>
  Number.isInteger(lesson) && lesson >= 1 && lesson <= LESSON_COUNT && (lesson === 1 || isFinished(kid, lesson - 1));

/** The next mission to do, or null when all six are finished. */
export function nextLesson(kid: HasLessons): number | null {
  for (let lesson = 1; lesson <= LESSON_COUNT; lesson++) if (!isFinished(kid, lesson)) return lesson;
  return null;
}

/** Remembers where a child's device is, so their day starts and ends on their own clock. */
export async function setZone(kidId: string, timeZone: string): Promise<void> {
  await query('update kids set time_zone = $2 where id = $1', [kidId, timeZone]);
}

const seen = (kidId: string) => query('update kids set last_seen_at = now() where id = $1', [kidId]);

export async function startLesson(kidId: string, lesson: number, day: string): Promise<void> {
  const rows = await query<{ fresh: boolean }>(
    `insert into lesson_progress (kid_id, lesson, step, last_beat_at) values ($1, $2, 'talk', now())
     on conflict (kid_id, lesson) do update set last_beat_at = now(), step = 'talk'
     returning (started_at = now()) as fresh`,
    [kidId, lesson],
  );
  await seen(kidId);
  if (rows[0]?.fresh) await query("insert into events (kid_id, lesson, day, kind) values ($1, $2, $3::text::date, 'start')", [kidId, lesson, day]);
}

/**
 * Adds the seconds since the last time we heard from the child. The database
 * checks them against the clock, so the total can never run ahead of real time,
 * even with the same mission open twice.
 */
export async function addTime(kidId: string, lesson: number, step: string, seconds: number, day: string): Promise<void> {
  /* Mission 0 is playing their own game. It has no row of its own, so it goes by when they were last here. */
  const clock = lesson === 0
    ? 'select last_seen_at as since from kids where id = $1::uuid for update'
    : 'select coalesce(last_beat_at, started_at) as since from lesson_progress where kid_id = $1::uuid and lesson = $2::int for update';
  await query(
    `with clock as (${clock}),
     spent as (select greatest(0, least($3::int, 60, ceil(extract(epoch from now() - since))::int)) as earned from clock),
     kept as (
       update lesson_progress set seconds = seconds + earned, step = $4::text, last_beat_at = now()
       from spent where kid_id = $1::uuid and lesson = $2::int
     ),
     seen as (update kids set last_seen_at = now() where id = $1::uuid)
     insert into daily_activity (kid_id, day, lesson, seconds)
     select $1::uuid, $5::text::date, $2::int, earned from spent where earned > 0
     on conflict (kid_id, day, lesson) do update set seconds = daily_activity.seconds + excluded.seconds`,
    [kidId, lesson, seconds, step, day],
  );
}

export type Ask = { said: string; understood: boolean; got: Told[]; guessed: Told[] };

/** Far more than anyone types in a day. Without a limit, one account could fill up the database. */
export const MOST_ASKS_A_DAY = 400;

export async function recordAsk(kidId: string, lesson: number, ask: Ask, day: string): Promise<void> {
  await query(
    `with tried as (update lesson_progress set tries = tries + 1 where kid_id = $1::uuid and lesson = $2::int)
     insert into events (kid_id, lesson, day, kind, detail)
     select $1::uuid, $2::int, $3::text::date, 'ask', $4::text::jsonb
     where (select count(*) from events where kid_id = $1::uuid and kind = 'ask' and created_at > now() - interval '1 day') < ${MOST_ASKS_A_DAY}`,
    [kidId, lesson, day, JSON.stringify(ask)],
  );
}

/**
 * Finishes a mission. The sticker is a snapshot, so it stays as it was earned.
 * It all happens in one step, so a bad moment can't save half of it.
 */
export async function finishLesson(kidId: string, lesson: number, game: Game, day: string): Promise<{ firstTime: boolean }> {
  const earned = await query(
    `with earned as (
       update lesson_progress set completed_at = now(), sticker = $3::text::jsonb, step = 'done'
       where kid_id = $1::uuid and lesson = $2::int and completed_at is null returning kid_id, lesson
     ),
     saved as (update kids set game = $3::text::jsonb where id = $1::uuid)
     insert into events (kid_id, lesson, day, kind) select kid_id, lesson, $4::text::date, 'finish' from earned returning lesson`,
    [kidId, lesson, JSON.stringify(game), day],
  );
  return { firstTime: earned.length === 1 };
}
