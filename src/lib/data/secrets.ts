/** Passwords, picture codes, family codes and sign-in cookies. */
import { createHash, createHmac, randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto';

function derive(secret: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(secret, salt, 32, { N: 16384, r: 8, p: 1 }, (error, key) => (error ? reject(error) : resolve(key)));
  });
}

export async function hashSecret(secret: string): Promise<string> {
  const salt = randomBytes(16);
  return `scrypt$${salt.toString('base64')}$${(await derive(secret, salt)).toString('base64')}`;
}

export async function checkSecret(secret: string, stored: string): Promise<boolean> {
  const [kind, salt, key] = stored.split('$');
  if (kind !== 'scrypt' || !salt || !key) return false;
  const expected = Buffer.from(key, 'base64');
  const actual = await derive(secret, Buffer.from(salt, 'base64'));
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

/** Compares two short texts without giving away how much of them matched. */
export function sameText(a: string, b: string): boolean {
  const digest = (text: string) => createHash('sha256').update(text).digest();
  return timingSafeEqual(digest(a), digest(b));
}

const CODE_WORDS =
  `APPLE BEAR BEE BELL BIRD BOAT BOOK CAKE CAT CLOUD COMET CORN CRAB DEER DISCO DRUM DUCK EAGLE FERN FISH FLUTE FOX FROG GOAT GRAPE HAT
   HIPPO JAM JELLY KITE KOALA LEMON LION LLAMA MANGO MAPLE MOON MOUSE NOODLE OTTER OWL PANDA PEACH PEAR PLUM PONY PUPPY RAIN RIVER
   ROBIN ROCKET SEAL SHELL SNAIL SPOON STAR SUN SWAN TIGER TOAST TRAIN TULIP WHALE ZEBRA`.split(/\s+/);

const twoWords = () => `${CODE_WORDS[randomInt(CODE_WORDS.length)]}-${CODE_WORDS[randomInt(CODE_WORDS.length)]}`;

/** A family code a seven-year-old can type, such as FROG-MOON-42. */
export const newFamilyCode = () => `${twoWords()}-${randomInt(10, 100)}`;

/** One child's own code, such as FROG-MOON-4829. It opens their workshop by itself, so it is much harder to guess. */
export const newKidCode = () => `${twoWords()}-${randomInt(1000, 10_000)}`;

/** Accepts "frog moon 42", "Frog-Moon-42" and "frogmoon42" as the same code. */
export const tidyFamilyCode = (typed: string) => tidyCode(typed, /^([A-Z]+)(\d{2})$/);
export const tidyKidCode = (typed: string) => tidyCode(typed, /^([A-Z]+)(\d{4})$/);

function tidyCode(typed: string, shape: RegExp): string {
  const letters = typed.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const match = shape.exec(letters);
  if (!match) return '';
  const word = CODE_WORDS.find((first) => match[1].startsWith(first) && CODE_WORDS.includes(match[1].slice(first.length)));
  return word ? `${word}-${match[1].slice(word.length)}-${match[2]}` : '';
}

/* ── Sign-in cookies ──────────────────────────────────────────────────────── */

export type Role = 'kid' | 'parent' | 'teacher' | 'family';
/** A new-password link is signed in the same way, but can never be used as a sign-in. */
type Purpose = Role | 'new-password' | 'new-passcode';

function sessionSecret(): string {
  const secret = process.env.SESSION_SECRET ?? '';
  if (secret.length < 32) {
    throw new Error('SESSION_SECRET is missing or too short. Run `npm run dev` once to create it, or copy .env.example.');
  }
  return secret;
}

const sign = (body: string) => createHmac('sha256', sessionSecret()).update(body).digest('base64url');

/** Shows whether a secret is still the same one, without giving it away. */
export const fingerprint = (secret: string) => sign(`fingerprint:${secret}`);

export function makeToken(role: Purpose, id: string, seconds: number, now = Date.now()): string {
  const body = Buffer.from(JSON.stringify({ role, id, until: now + seconds * 1000 })).toString('base64url');
  return `${body}.${sign(body)}`;
}

/** Returns the id inside a cookie, or null if it is forged, expired or for someone else. */
export function readToken(role: Purpose, token: string | undefined, now = Date.now()): string | null {
  if (!token) return null;
  const [body, signature] = token.split('.');
  if (!body || !signature || !sameText(signature, sign(body))) return null;
  try {
    const data = JSON.parse(Buffer.from(body, 'base64url').toString()) as { role: Purpose; id: string; until: number };
    return data.role === role && data.until > now ? data.id : null;
  } catch {
    return null;
  }
}
