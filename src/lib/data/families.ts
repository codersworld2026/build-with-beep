/** Families: a parent's account and the children in it. */
import type { AgeGroup, Colour, Hero, Item } from '../game/options.ts';
import { AGE_GROUPS, COLOURS, HEROES, ITEMS } from '../game/options.ts';
import { cleanName, cleanText } from '../words.ts';
import { query, queryOne } from './db.ts';
import { checkSecret, fingerprint, hashSecret, makeToken, newFamilyCode, readToken, sameText } from './secrets.ts';

export const MAX_KIDS = 6;
export const PICTURES_IN_CODE = 3;

/** A class that the teacher added is kept as a family too, but has no email: see classes.ts. */
export type Family = { id: string; parentName: string; email: string | null; familyCode: string; isClass: boolean };
export type Buddy = { id: string; nickname: string; buddy: Hero; buddyColour: Colour };

export type NewKid = { nickname: string; ageGroup: AgeGroup; buddy: Hero; buddyColour: Colour; pictures: Item[] };

const FAMILY = 'id, parent_name as "parentName", email, family_code as "familyCode", is_class as "isClass"';

export function tidyEmail(value: unknown): string {
  const email = cleanText(value, 300).trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? email : '';
}

/** Returns the new family's id, or null when the email already has an account. */
export async function createFamily(parent: { parentName: string; email: string; password: string }): Promise<string | null> {
  const passwordHash = await hashSecret(parent.password);
  for (let tries = 0; tries < 5; tries++) {
    const made = await queryOne<{ id: string }>(
      `insert into families (parent_name, email, password_hash, family_code, consent_at)
       values ($1, $2, $3, $4, now()) on conflict do nothing returning id`,
      [parent.parentName, parent.email, passwordHash, newFamilyCode()],
    );
    if (made) return made.id;
    /* Either the email or the family code was taken. Only a taken code is worth another try. */
    if (await queryOne('select 1 as found from families where lower(email) = $1', [parent.email])) return null;
  }
  throw new Error('Could not find an unused family code.');
}

export async function checkParent(email: string, password: string): Promise<string | null> {
  const family = await queryOne<{ id: string; hash: string }>(
    'select id, password_hash as hash from families where lower(email) = $1 and not is_demo',
    [email],
  );
  /* An unknown email takes as long to refuse as a wrong password. */
  const ok = await checkSecret(password, family?.hash ?? (await hashSecret('nobody')));
  return family && ok ? family.id : null;
}

export async function checkParentPassword(familyId: string, password: string): Promise<boolean> {
  const row = await queryOne<{ hash: string }>('select password_hash as hash from families where id = $1', [familyId]);
  return row ? checkSecret(password, row.hash) : false;
}

const LINK_HOURS = 24;

/** The secret part of a link that lets a parent choose a new password, for the parent of a child or with this email. */
export async function newPasswordLink(who: { kidId: string } | { email: string }): Promise<{ parentName: string; email: string; token: string } | null> {
  const [where, value] = 'kidId' in who ? ['id = (select family_id from kids where id::text = $1)', who.kidId] : ['lower(email) = $1', who.email];
  const family = await queryOne<{ id: string; parentName: string; email: string; hash: string }>(
    `select id, parent_name as "parentName", email, password_hash as hash from families where ${where} and not is_demo and not is_class`, [value],
  );
  /* It is tied to the old password, so the link stops working as soon as it has been used. */
  return family ? { parentName: family.parentName, email: family.email, token: makeToken('new-password', `${family.id} ${fingerprint(family.hash)}`, LINK_HOURS * 3600) } : null;
}

async function openLink(token: string): Promise<{ id: string; parentName: string; email: string; hash: string } | null> {
  const [id, mark] = (readToken('new-password', token) ?? '').split(' ');
  if (!id || !mark) return null;
  const family = await queryOne<{ id: string; parentName: string; email: string; hash: string }>(
    'select id, parent_name as "parentName", email, password_hash as hash from families where id::text = $1', [id],
  );
  return family && sameText(mark, fingerprint(family.hash)) ? family : null;
}

export async function whoseLink(token: string): Promise<{ parentName: string; email: string } | null> {
  const family = await openLink(token);
  return family && { parentName: family.parentName, email: family.email };
}

/** Saves the new password and returns the family, or null if the link has been used or is too old. */
export async function saveNewPassword(token: string, password: string): Promise<{ id: string; email: string } | null> {
  const family = await openLink(token);
  if (!family) return null;
  /* If two people press the button together, only the first one counts. */
  const saved = await query('update families set password_hash = $2 where id = $1 and password_hash = $3 returning id', [family.id, await hashSecret(password), family.hash]);
  return saved.length === 1 ? { id: family.id, email: family.email } : null;
}

export const getFamily = (id: string) => queryOne<Family>(`select ${FAMILY} from families where id = $1`, [id]);

export const findFamilyByCode = (code: string) =>
  queryOne<Family>(`select ${FAMILY} from families where family_code = $1 and not is_demo and not is_class`, [code]);

export const listBuddies = (familyId: string) =>
  query<Buddy>('select id, nickname, buddy, buddy_colour as "buddyColour" from kids where family_id = $1 order by case when permission_at is null then created_at end, lower(nickname)', [familyId]);

/** A nickname only: short, and nothing that looks like contact details. */
export function tidyNickname(value: unknown): string {
  const name = cleanName(value);
  return name.length <= 20 && /[\p{L}\p{N}]/u.test(name) ? name : '';
}

export function tidyParentName(value: unknown): string {
  const name = cleanText(cleanName(value, '.'), 60).trim();
  return /\p{L}/u.test(name) ? name : '';
}

export function readPictures(value: unknown): Item[] | null {
  const list = typeof value === 'string' ? value.split(',') : [];
  return list.length === PICTURES_IN_CODE && list.every((p) => (ITEMS as readonly string[]).includes(p)) ? (list as Item[]) : null;
}

export function readKid(form: { nickname: unknown; ageGroup: unknown; buddy: unknown; buddyColour: unknown; pictures: unknown }): NewKid | string {
  const nickname = tidyNickname(form.nickname);
  if (!nickname) return 'Please add a nickname of up to 20 letters.';
  if (!(AGE_GROUPS as readonly unknown[]).includes(form.ageGroup)) return 'Please choose an age group.';
  if (!(HEROES as readonly unknown[]).includes(form.buddy) || !(COLOURS as readonly unknown[]).includes(form.buddyColour)) {
    return 'Please choose a buddy.';
  }
  const pictures = readPictures(form.pictures);
  if (!pictures) return 'Please choose three secret pictures.';
  return { nickname, ageGroup: form.ageGroup as AgeGroup, buddy: form.buddy as Hero, buddyColour: form.buddyColour as Colour, pictures };
}

/** Returns the new child's id, or null when the family is full. */
export async function addKid(familyId: string, kid: NewKid): Promise<string | null> {
  const made = await queryOne<{ id: string }>(
    `insert into kids (family_id, nickname, age_group, buddy, buddy_colour, secret_hash)
     select $1::uuid, $2::text, $3::text, $4::text, $5::text, $6::text
     where (select count(*) from kids where family_id = $1::uuid) < ${MAX_KIDS}
     returning id`,
    [familyId, kid.nickname, kid.ageGroup, kid.buddy, kid.buddyColour, await hashSecret(kid.pictures.join(','))],
  );
  return made?.id ?? null;
}

export async function checkPictures(familyId: string, kidId: string, pictures: Item[]): Promise<boolean> {
  const kid = await queryOne<{ hash: string | null }>('select secret_hash as hash from kids where id::text = $1 and family_id = $2', [kidId, familyId]);
  return kid?.hash ? checkSecret(pictures.join(','), kid.hash) : false;
}

export async function changePictures(familyId: string, kidId: string, pictures: Item[]): Promise<boolean> {
  const rows = await query('update kids set secret_hash = $3 where id::text = $1 and family_id = $2 returning id', [
    kidId, familyId, await hashSecret(pictures.join(',')),
  ]);
  return rows.length === 1;
}

/** Deletes a child and everything recorded about them. */
export async function removeKid(familyId: string, kidId: string): Promise<boolean> {
  return (await query('delete from kids where id::text = $1 and family_id = $2 returning id', [kidId, familyId])).length === 1;
}

/** Deletes the parent's account, their children and everything recorded about them. */
export async function removeFamily(familyId: string): Promise<void> {
  await query('delete from families where id = $1', [familyId]);
}
