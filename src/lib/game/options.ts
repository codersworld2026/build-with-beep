/**
 * Everything Beep knows how to build.
 *
 * The lists here are the whole vocabulary of the game. Tiles, the prompt
 * reader, the drawings and the saved data all use them, so adding a new hero
 * means adding it here, drawing it in art.ts and teaching Beep the word in
 * lib/beep/read-prompt.ts.
 */
import { cleanName, cleanText } from '../words.ts';

export const AGE_GROUPS = ['7-10', '11-15'] as const;
export const HEROES = ['cat', 'dragon', 'robot', 'unicorn', 'dino', 'alien', 'bunny', 'frog'] as const;
export const COLOURS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'rainbow'] as const;
export const SIZES = ['tiny', 'normal', 'giant'] as const;
export const POWERS = ['speed', 'magnet', 'shield'] as const;
export const ITEMS = ['star', 'gem', 'cookie', 'pizza', 'strawberry', 'cupcake', 'football', 'banana', 'heart'] as const;
export const AMOUNTS = ['few', 'some', 'lots'] as const;
export const PLACES = ['space', 'jungle', 'ocean', 'candy', 'city', 'snow'] as const;
export const TIMES = ['day', 'night'] as const;
export const BADDIES = ['ghost', 'slime', 'spike', 'cloud', 'meteor', 'sock'] as const;
export const HIT_RULES = ['points', 'dizzy', 'shrink', 'life'] as const;
export const SPEEDS = ['slow', 'medium', 'fast'] as const;
export const PARTIES = ['confetti', 'fireworks', 'balloons'] as const;

export type AgeGroup = (typeof AGE_GROUPS)[number];
export type Hero = (typeof HEROES)[number];
export type Colour = (typeof COLOURS)[number];
export type Size = (typeof SIZES)[number];
export type Power = (typeof POWERS)[number];
export type Item = (typeof ITEMS)[number];
export type Amount = (typeof AMOUNTS)[number];
export type Place = (typeof PLACES)[number];
export type Time = (typeof TIMES)[number];
export type Baddie = (typeof BADDIES)[number];
export type HitRule = (typeof HIT_RULES)[number];
export type Speed = (typeof SPEEDS)[number];
export type Party = (typeof PARTIES)[number];

export type Game = {
  hero: Hero;
  colour: Colour;
  size: Size;
  cape: Colour | 'none';
  power: Power | 'none';
  item: Item;
  amount: Amount;
  itemSize: Size;
  /** 'blank' is the graph paper a new game starts on. */
  place: Place | 'blank';
  time: Time;
  baddie: Baddie | 'none';
  baddieAmount: Amount;
  hitRule: HitRule;
  speed: Speed;
  upsideDown: boolean;
  /** 0 means the game has no lives, so nobody can lose. */
  lives: number;
  points: number;
  /** 0 means the game has no levels. */
  levelEvery: number;
  title: string;
  party: Party;
};

export const START_GAME: Game = {
  hero: 'robot',
  colour: 'blue',
  size: 'normal',
  cape: 'none',
  power: 'none',
  item: 'star',
  amount: 'some',
  itemSize: 'normal',
  place: 'blank',
  time: 'day',
  baddie: 'none',
  baddieAmount: 'few',
  hitRule: 'points',
  speed: 'slow',
  upsideDown: false,
  lives: 0,
  points: 1,
  levelEvery: 0,
  title: '',
  party: 'confetti',
};

export const MAX_TITLE = 24;

const tidyEnds = (text: string) => text.replace(/^[' -]+|[' -]+$/g, '');

/** Keeps a typed game name to plain letters, numbers and simple punctuation. */
export function cleanTitle(value: unknown): string {
  const plain = tidyEnds(cleanName(value, '!?&'));
  if (plain.length <= MAX_TITLE) return plain;
  const cut = cleanText(plain, MAX_TITLE);
  const lastSpace = cut.lastIndexOf(' ');
  /* "The Good the Bad and" would look unfinished. */
  return tidyEnds(lastSpace > 8 ? cut.slice(0, lastSpace).replace(/(?: (?:and|the|of|an?|with|in|on|to|for|or|&))+$/i, '') : cut);
}

function oneOf<T extends string>(list: readonly T[], value: unknown, fallback: T): T {
  return typeof value === 'string' && (list as readonly string[]).includes(value) ? (value as T) : fallback;
}

function whole(value: unknown, min: number, max: number, fallback: number): number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max ? value : fallback;
}

/**
 * Turns anything into a valid game. Data from the browser and the database goes
 * through here, so only values from the lists above are ever saved or drawn.
 */
export function cleanGame(input: unknown): Game {
  const g = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const s = START_GAME;
  const hitRule = oneOf(HIT_RULES, g.hitRule, s.hitRule);
  const lives = whole(g.lives, 0, 9, s.lives);
  return {
    hero: oneOf(HEROES, g.hero, s.hero),
    colour: oneOf(COLOURS, g.colour, s.colour),
    size: oneOf(SIZES, g.size, s.size),
    cape: oneOf([...COLOURS, 'none'] as const, g.cape, s.cape),
    power: oneOf([...POWERS, 'none'] as const, g.power, s.power),
    item: oneOf(ITEMS, g.item, s.item),
    amount: oneOf(AMOUNTS, g.amount, s.amount),
    itemSize: oneOf(SIZES, g.itemSize, s.itemSize),
    place: oneOf([...PLACES, 'blank'] as const, g.place, s.place),
    time: oneOf(TIMES, g.time, s.time),
    baddie: oneOf([...BADDIES, 'none'] as const, g.baddie, s.baddie),
    baddieAmount: oneOf(AMOUNTS, g.baddieAmount, s.baddieAmount),
    hitRule,
    speed: oneOf(SPEEDS, g.speed, s.speed),
    upsideDown: g.upsideDown === true,
    /* A rule that takes lives away needs some lives to take. */
    lives: hitRule === 'life' && lives === 0 ? 3 : lives,
    points: whole(g.points, 1, 1000, s.points),
    levelEvery: whole(g.levelEvery, 0, 50, s.levelEvery),
    title: cleanTitle(g.title),
    party: oneOf(PARTIES, g.party, s.party),
  };
}

/* ── Words for things ─────────────────────────────────────────────────────── */

export const HERO_NAME: Record<Hero, string> = {
  cat: 'cat',
  dragon: 'dragon',
  robot: 'robot',
  unicorn: 'unicorn',
  dino: 'dinosaur',
  alien: 'alien',
  bunny: 'bunny',
  frog: 'frog',
};

export const POWER_NAME: Record<Power, string> = {
  speed: 'super speed',
  magnet: 'magnet power',
  shield: 'a force field',
};

/** What the power does, said just before they play. */
export const POWER_DOES: Record<Power, string> = {
  speed: 'Super speed: you zoom about!',
  magnet: 'Magnet power: things fly to you!',
  shield: 'Force field: baddies bounce off!',
};

export const ITEM_NAME: Record<Item, [one: string, many: string]> = {
  star: ['star', 'stars'],
  gem: ['gem', 'gems'],
  cookie: ['cookie', 'cookies'],
  pizza: ['pizza slice', 'pizza slices'],
  strawberry: ['strawberry', 'strawberries'],
  cupcake: ['cupcake', 'cupcakes'],
  football: ['football', 'footballs'],
  banana: ['banana', 'bananas'],
  heart: ['heart', 'hearts'],
};

export const PLACE_NAME: Record<Place | 'blank', string> = {
  space: 'space',
  jungle: 'the jungle',
  ocean: 'the ocean',
  candy: 'Candy Land',
  city: 'the city',
  snow: 'the snowy mountains',
  blank: 'a blank page',
};

export const BADDIE_NAME: Record<Baddie, [one: string, many: string]> = {
  ghost: ['ghost', 'ghosts'],
  slime: ['slime', 'slimes'],
  spike: ['spiky ball', 'spiky balls'],
  cloud: ['storm cloud', 'storm clouds'],
  meteor: ['meteor', 'meteors'],
  sock: ['stinky sock', 'stinky socks'],
};

export const AMOUNT_WORDS: Record<Amount, string> = { few: 'a few', some: 'some', lots: 'lots of' };

export const HIT_RULE_WORDS: Record<HitRule, string> = {
  points: 'lose a point',
  dizzy: 'get dizzy',
  shrink: 'shrink',
  life: 'lose a life',
};

const sizeWord = (size: Size) => (size === 'normal' ? '' : `${size} `);

export function withArticle(phrase: string): string {
  return `${/^[aeio]/i.test(phrase) ? 'an' : 'a'} ${phrase}`;
}

export function heroPhrase(g: Pick<Game, 'hero' | 'colour' | 'size' | 'cape'>): string {
  const cape = g.cape === 'none' ? '' : ` with ${withArticle(g.cape)} cape`;
  return `${withArticle(`${sizeWord(g.size)}${g.colour} ${HERO_NAME[g.hero]}`)}${cape}`;
}

export function itemPhrase(g: Pick<Game, 'item' | 'amount' | 'itemSize'>): string {
  return `${AMOUNT_WORDS[g.amount]} ${sizeWord(g.itemSize)}${ITEM_NAME[g.item][1]}`;
}

export function placePhrase(g: Pick<Game, 'place' | 'time'>): string {
  return `${PLACE_NAME[g.place]} ${g.time === 'night' ? 'at night' : 'in the daytime'}`;
}

export function baddiePhrase(g: Pick<Game, 'baddie' | 'baddieAmount'>): string {
  return g.baddie === 'none' ? 'no baddies' : `${AMOUNT_WORDS[g.baddieAmount]} ${BADDIE_NAME[g.baddie][1]}`;
}
