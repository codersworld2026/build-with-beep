/** Classes the teacher adds. Each has one code for everyone, and every child gets their own secret pictures on a card. */
import { randomInt } from 'node:crypto';
import type { AgeGroup, Colour, Hero, Item } from '../game/options.ts';
import { AGE_GROUPS, COLOURS, HEROES, ITEMS } from '../game/options.ts';
import { cleanName } from '../words.ts';
import { query, queryOne } from './db.ts';
import type { Buddy } from './families.ts';
import { PICTURES_IN_CODE, tidyNickname } from './families.ts';
import { hashSecret, newFamilyCode } from './secrets.ts';

export const MAX_IN_CLASS = 40;
const MAX_CLASSES = 50;

export type Card = Buddy & { pictures: Item[] };
export type Class = { id: string; name: string; code: string; kids: number };

const CLASS = 'select f.id, f.parent_name as name, f.family_code as code, (select count(*)::int from kids k where k.family_id = f.id) as kids from families f where f.is_class';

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

/** Three different pictures, in an order nobody can guess. */
function pickPictures(): Item[] {
  const left: Item[] = [...ITEMS];
  return Array.from({ length: PICTURES_IN_CODE }, () => left.splice(randomInt(left.length), 1)[0]);
}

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

/** Adds everyone or nobody. The pictures are only known now: they are saved scrambled. */
export async function addPupils(classId: string, nicknames: string[], ageGroup: AgeGroup): Promise<Card[] | null> {
  const first = randomInt(HEROES.length * COLOURS.length);
  const cards = await Promise.all(nicknames.map(async (nickname, i) => {
    const pictures = pickPictures();
    return { nickname, ...pickBuddy(first + i), pictures, secret: await hashSecret(pictures.join(',')) };
  }));
  const saved = await query<{ id: string; nickname: string }>(
    `insert into kids (family_id, nickname, age_group, buddy, buddy_colour, secret_hash, permission_at)
     select f.id, r.nickname, $3::text, r.buddy, r."buddyColour", r.secret, now()
     from families f, jsonb_to_recordset($2::text::jsonb) as r(nickname text, buddy text, "buddyColour" text, secret text)
     where f.id::text = $1 and f.is_class and (select count(*) from kids where family_id = f.id) + $4::int <= ${MAX_IN_CLASS}
     returning id, nickname`,
    [classId, JSON.stringify(cards), ageGroup, cards.length],
  );
  if (saved.length === 0) return null;
  const ids = new Map(saved.map((row) => [row.nickname, row.id]));
  return cards.map(({ nickname, buddy, buddyColour, pictures }) => ({ id: ids.get(nickname)!, nickname, buddy, buddyColour, pictures }));
}

/** New pictures for one child, or for everyone in a class. The old ones stop working. */
export async function newCards(who: { classId: string } | { kidId: string }): Promise<Card[]> {
  const [where, value] = 'classId' in who ? ['f.id::text = $1', who.classId] : ['k.id::text = $1', who.kidId];
  const kids = await query<Buddy>(
    `select k.id, k.nickname, k.buddy, k.buddy_colour as "buddyColour" from kids k join families f on f.id = k.family_id
     where f.is_class and ${where} order by lower(k.nickname)`, [value],
  );
  return Promise.all(kids.map(async (kid) => {
    const pictures = pickPictures();
    await query('update kids set secret_hash = $2 where id = $1', [kid.id, await hashSecret(pictures.join(','))]);
    return { ...kid, pictures };
  }));
}

/** Only for children the teacher added. Families look after their own. */
export async function removePupil(kidId: string): Promise<boolean> {
  return (await query('delete from kids where id::text = $1 and family_id in (select id from families where is_class) returning id', [kidId])).length === 1;
}

/** Deletes a class, its children and everything recorded about them. */
export async function removeClass(classId: string): Promise<boolean> {
  return (await query('delete from families where id::text = $1 and is_class returning id', [classId])).length === 1;
}
