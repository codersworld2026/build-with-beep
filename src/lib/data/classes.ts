/** Classes the teacher adds. Every child in one gets their own code, which takes them straight to their workshop. */
import { randomInt } from 'node:crypto';
import type { AgeGroup, Colour, Hero } from '../game/options.ts';
import { AGE_GROUPS, COLOURS, HEROES } from '../game/options.ts';
import { cleanName } from '../words.ts';
import { query, queryOne } from './db.ts';
import type { Buddy } from './families.ts';
import { tidyNickname } from './families.ts';
import { newFamilyCode, newKidCode } from './secrets.ts';

export const MAX_IN_CLASS = 40;
const MAX_CLASSES = 50;

/** Children added before codes existed have none until the teacher makes one. */
export type Pupil = Buddy & { code: string | null };
export type Class = { id: string; name: string; kids: number };

const CLASS = 'select f.id, f.parent_name as name, (select count(*)::int from kids k where k.family_id = f.id) as kids from families f where f.is_class';

export const listClasses = () => query<Class>(`${CLASS} order by f.created_at`);
export const getClass = (id: string) => queryOne<Class>(`${CLASS} and f.id::text = $1`, [id]);

export const tidyClassName = (value: unknown): string => cleanName(value, '.&').slice(0, 40).trim();

/** Reads a list with one nickname on each line. Gives back what is wrong with it, in words, if anything is. */
export function readNicknames(value: unknown, taken: string[] = []): string[] | string {
  const lines = (typeof value === 'string' ? value.slice(0, 5000) : '').split(/[\n,;]+/).map((line) => line.trim()).filter(Boolean);
  if (lines.length === 0) return 'Please type at least one nickname.';
  if (lines.length + taken.length > MAX_IN_CLASS) return `A class can have up to ${MAX_IN_CLASS} children. Please make another class for the rest.`;
  const used = new Set(taken.map((name) => name.toLowerCase()));
  const names: string[] = [];
  for (const line of lines) {
    const name = tidyNickname(line);
    if (!name) return `“${line.slice(0, 30)}” won't work. A nickname has up to 20 letters or numbers.`;
    /* Children pick their own name from a list, so no two can look the same. */
    if (used.has(name.toLowerCase())) return `There are two called ${name}. Please add a letter, such as ${name.slice(0, 18)} B.`;
    used.add(name.toLowerCase());
    names.push(name);
  }
  return names;
}

export const readAgeGroup = (value: unknown): AgeGroup | null => ((AGE_GROUPS as readonly unknown[]).includes(value) ? (value as AgeGroup) : null);

const pickBuddy = (nth: number): { buddy: Hero; buddyColour: Colour } => ({
  buddy: HEROES[nth % HEROES.length],
  buddyColour: COLOURS[(nth + Math.floor(nth / HEROES.length)) % COLOURS.length],
});

/** Returns the new class's id, or null when there are too many. */
export async function createClass(name: string): Promise<string | null> {
  for (let tries = 0; tries < 5; tries++) {
    const made = await queryOne<{ id: string }>(
      `insert into families (parent_name, family_code, consent_at, is_class)
       select $1::text, $2::text, now(), true where (select count(*) from families where is_class) < ${MAX_CLASSES}
       on conflict do nothing returning id`,
      [name, newFamilyCode()],
    );
    if (made) return made.id;
    if ((await listClasses()).length >= MAX_CLASSES) return null;
  }
  throw new Error('Could not find an unused class code.');
}

const PUPIL = 'k.id, k.nickname, k.buddy, k.buddy_colour as "buddyColour", k.code from kids k join families f on f.id = k.family_id where f.is_class';

export const listPupils = (classId: string) => query<Pupil>(`select ${PUPIL} and f.id::text = $1 order by lower(k.nickname)`, [classId]);
export const getPupil = (kidId: string) => queryOne<Pupil>(`select ${PUPIL} and k.id::text = $1`, [kidId]);
export const findPupilByCode = (code: string) => queryOne<Pupil>(`select ${PUPIL} and k.code = $1`, [code]);

/** Two children can never share a code, so a code that is already taken is worth another try. */
async function withNewCodes<T>(save: () => Promise<T>): Promise<T> {
  for (let tries = 1; ; tries++) {
    try {
      return await save();
    } catch (error) {
      if ((error as { code?: string }).code !== '23505' || tries === 5) throw error;
    }
  }
}

/** Adds everyone or nobody, each with their own code. Says whether there was room. */
export async function addPupils(classId: string, nicknames: string[], ageGroup: AgeGroup): Promise<boolean> {
  const first = randomInt(HEROES.length * COLOURS.length);
  const saved = await withNewCodes(() => query(
    `insert into kids (family_id, nickname, age_group, buddy, buddy_colour, code, permission_at)
     select f.id, r.nickname, $3::text, r.buddy, r."buddyColour", r.code, now()
     from families f, jsonb_to_recordset($2::text::jsonb) as r(nickname text, buddy text, "buddyColour" text, code text)
     where f.id::text = $1 and f.is_class and (select count(*) from kids where family_id = f.id) + $4::int <= ${MAX_IN_CLASS}
     returning id`,
    [classId, JSON.stringify(nicknames.map((nickname, i) => ({ nickname, ...pickBuddy(first + i), code: newKidCode() }))), ageGroup, nicknames.length],
  ));
  return saved.length > 0;
}

/** The old code stops working. Only for children the teacher added. */
export async function changeCode(kidId: string): Promise<boolean> {
  return (await withNewCodes(() => query(
    'update kids set code = $2, secret_hash = null where id::text = $1 and family_id in (select id from families where is_class) returning id', [kidId, newKidCode()],
  ))).length === 1;
}

/** Only for children the teacher added. Families look after their own. */
export async function removePupil(kidId: string): Promise<boolean> {
  return (await query('delete from kids where id::text = $1 and family_id in (select id from families where is_class) returning id', [kidId])).length === 1;
}

/** Deletes a class, its children and everything recorded about them. */
export async function removeClass(classId: string): Promise<boolean> {
  return (await query('delete from families where id::text = $1 and is_class returning id', [classId])).length === 1;
}
