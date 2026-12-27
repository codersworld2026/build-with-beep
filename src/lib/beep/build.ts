/**
 * How Beep turns what a child asked for into their game.
 *
 * Anything they leave out, Beep guesses, and says so. That is the main thing
 * the older missions teach: an AI fills the gaps in your prompt by guessing.
 */
import type { Amount, Game, HitRule, Size, Speed } from '../game/options.ts';
import {
  AMOUNT_WORDS, AMOUNTS, BADDIE_NAME, BADDIES, COLOURS, HERO_NAME, HEROES, HIT_RULES, HIT_RULE_WORDS, ITEM_NAME, ITEMS, PARTIES,
  PLACE_NAME, PLACES, POWER_NAME, POWERS, SIZES, TIMES, cleanTitle,
} from '../game/options.ts';
import type { BlankKey } from '../lessons.ts';
import type { AmountAsked, Focus, Reading, SizeAsked } from './read-prompt.ts';
import { nameAlone, readPrompt } from './read-prompt.ts';

export type Told = { label: string; value: string };

/** What is still wrong with the game Beep broke in mission 5. */
export type Broken = { speed: boolean; wayUp: boolean };
export const ALL_BROKEN: Broken = { speed: true, wayUp: true };
export const NOT_BROKEN: Broken = { speed: false, wayUp: false };

export type BuildState = {
  game: Game;
  /** Parts the child has described during this mission. */
  told: (keyof Game)[];
  /** Parts Beep had to make up, because the child has not mentioned them yet. */
  madeUp: (keyof Game)[];
  broken: Broken;
};

export const newBuild = (game: Game, broken: Broken = NOT_BROKEN): BuildState => ({ game, told: [], madeUp: [], broken });

export type BuildResult = BuildState & {
  /** False when Beep could not find anything to work with. */
  understood: boolean;
  got: Told[];
  guessed: Told[];
  notes: string[];
};

const FOCUS: Record<number, Focus> = { 1: 'hero', 2: 'item', 3: null, 4: 'baddie', 5: null, 6: null };

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const list = (words: string[]) => `${words.slice(0, -1).join(', ')} or ${words[words.length - 1]}`;
export const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en-GB')} ${n === 1 ? one : many}`;

const SHOW: { [K in keyof Game]: { label: string; words: (value: Game[K], game: Game) => string } } = {
  hero: { label: 'Hero', words: (v) => HERO_NAME[v] },
  colour: { label: 'Colour', words: (v) => v },
  size: { label: 'Size', words: (v) => v },
  cape: { label: 'Cape', words: (v) => (v === 'none' ? 'no cape' : v) },
  power: { label: 'Power', words: (v) => (v === 'none' ? 'none' : POWER_NAME[v]) },
  item: { label: 'Falling things', words: (v) => ITEM_NAME[v][1] },
  amount: { label: 'How many', words: (v) => (v === 'lots' ? 'lots' : AMOUNT_WORDS[v]) },
  itemSize: { label: 'Their size', words: (v) => v },
  place: { label: 'Place', words: (v) => PLACE_NAME[v] },
  time: { label: 'Time', words: (v) => (v === 'day' ? 'daytime' : 'night') },
  baddie: { label: 'Baddies', words: (v) => (v === 'none' ? 'none' : BADDIE_NAME[v][1]) },
  baddieAmount: { label: 'How many baddies', words: (v) => (v === 'lots' ? 'lots' : AMOUNT_WORDS[v]) },
  hitRule: { label: 'If one hits you', words: (v) => HIT_RULE_WORDS[v] },
  speed: { label: 'Speed', words: (v) => v },
  upsideDown: { label: 'Your hero', words: (v) => (v ? 'upside down' : 'the right way up') },
  lives: { label: 'Lives', words: (v) => (v === 0 ? 'no limit' : String(v)) },
  points: { label: 'Points', words: (v, g) => `${v} for each ${ITEM_NAME[g.item][0]}` },
  levelEvery: { label: 'Levels', words: (v) => (v === 0 ? 'none' : `level up every ${v} catches`) },
  title: { label: 'Name', words: (v) => v },
  party: { label: 'When you win', words: (v) => v },
};

function show<K extends keyof Game>(key: K, game: Game): Told {
  return { label: SHOW[key].label, value: SHOW[key].words(game[key], game) };
}

function changeSpeed(from: Speed, change: NonNullable<Reading['speedChange']>): Speed {
  if (change === 'much slower') return 'slow';
  if (change === 'slower') return from === 'fast' ? 'medium' : 'slow';
  return from === 'slow' ? 'medium' : 'fast';
}

/** One step along a list such as tiny, normal, giant. */
function step<T>(options: readonly T[], from: T, by: 1 | -1): T {
  return options[options.indexOf(from) + by] ?? from;
}
const sizeFrom = (now: Size, asked?: SizeAsked) => (asked === 'bigger' ? step(SIZES, now, 1) : asked === 'smaller' ? step(SIZES, now, -1) : asked);
const amountFrom = (now: Amount, asked?: AmountAsked) => (asked === 'more' ? step(AMOUNTS, now, 1) : asked === 'fewer' ? step(AMOUNTS, now, -1) : asked);

const NO_FURTHER: Record<string, string> = {
  'bigger giant': "That's as big as I can go!",
  'smaller tiny': "That's as small as I can go!",
  'more lots': "That's the most I can do!",
  'fewer few': "That's the fewest I can do!",
};

const NOT_FOUND: Record<number, string> = {
  1: `I couldn't find a hero in that. I can draw a ${list(HEROES.map((h) => HERO_NAME[h]))}.`,
  2: `I couldn't work out what should fall. I can drop ${list(ITEMS.map((i) => ITEM_NAME[i][1]))}.`,
  3: `I couldn't work out the place. I can build ${list(PLACES.map((p) => PLACE_NAME[p]))}.`,
  4: `I couldn't find a baddie in that. I can make ${list(BADDIES.map((b) => BADDIE_NAME[b][1]))}.`,
  5: "I couldn't work out what to fix. Tell me what looks wrong and what you want instead.",
  6: 'I couldn\'t find a name in that. Try starting with "Call it", then the name you want.',
};

const IDEAS = 'Try something like: make it night, add lots of ghosts, or make my hero giant.';

/** For the second try and after, when Beep already has something to change. */
const NOTHING_TO_CHANGE: Record<number, string> = {
  1: "I'm not sure what to change. I can change the hero, the colour, the size, the cape or the power.",
  2: "I'm not sure what to change. I can change what falls, how many there are or how big they are.",
  3: "I'm not sure what to change. I can change the place, or make it day or night.",
  4: "I'm not sure what to change. I can change the baddies, how many there are or what happens when one hits you.",
  5: NOT_FOUND[5],
  6: `I'm not sure what to change. ${IDEAS}`,
};

/** Builds from a typed prompt. Used in the missions for ages 11 to 15. */
export function buildFromPrompt(lesson: number, state: BuildState, text: string, random: () => number = Math.random): BuildResult {
  /* Their second try or later, so Beep already has something to change. */
  const again = state.told.length + state.madeUp.length > 0;
  const name = lesson === 6 && !again ? nameAlone(text) : '';
  const reading: Reading = name ? { title: name } : readPrompt(text, { focus: FOCUS[lesson], title: lesson === 6, place: lesson === 3 });
  const game: Game = { ...state.game };
  const told = new Set(state.told);
  const madeUp = new Set(state.madeUp);
  const broken: Broken = { ...state.broken };
  const got: (keyof Game)[] = [];
  const guessed: (keyof Game)[] = [];
  const notes: string[] = [];

  const pick = <T>(options: readonly T[]): T => options[Math.floor(random() * options.length)];

  const askedOrGuess = <K extends keyof Game>(key: K, asked: Game[K] | undefined, guess: () => Game[K]) => {
    if (asked !== undefined) {
      game[key] = asked;
      told.add(key);
      madeUp.delete(key);
      got.push(key);
    } else if (!told.has(key)) {
      /* The first guess sticks, so "make it blue" changes the colour and nothing else. */
      if (!madeUp.has(key)) game[key] = guess();
      madeUp.add(key);
      guessed.push(key);
    }
  };

  /** Things they asked for that their game already has. */
  const already: (keyof Game)[] = [];
  const change = <K extends keyof Game>(key: K, asked: Game[K] | undefined) => {
    if (asked === undefined) return;
    (asked === game[key] ? already : got).push(key);
    game[key] = asked;
  };

  const size = sizeFrom(game.size, reading.size);
  const itemSize = sizeFrom(game.itemSize, reading.itemSize);
  const amount = amountFrom(game.amount, reading.amount);
  const baddieAmount = amountFrom(game.baddieAmount, reading.baddieAmount);
  const lives = reading.lives ?? (reading.moreLives ? Math.min(9, (game.lives || 3) + 2) : undefined);
  const speed = reading.speed ?? (reading.speedChange ? changeSpeed(state.broken.speed ? 'fast' : game.speed, reading.speedChange) : undefined);

  switch (lesson) {
    case 1:
      askedOrGuess('hero', reading.hero, () => pick(HEROES));
      askedOrGuess('colour', reading.colour, () => pick(COLOURS));
      askedOrGuess('size', size, () => pick(SIZES));
      askedOrGuess('cape', reading.cape, () => pick(COLOURS));
      askedOrGuess('power', reading.power, () => pick(POWERS));
      break;
    case 2:
      askedOrGuess('item', reading.item, () => pick(ITEMS));
      askedOrGuess('amount', amount, () => pick(AMOUNTS));
      askedOrGuess('itemSize', itemSize, () => pick(SIZES));
      break;
    case 3:
      askedOrGuess('place', reading.place, () => pick(PLACES));
      askedOrGuess('time', reading.time, () => pick(TIMES));
      break;
    case 4: {
      const baddie = reading.baddie === 'none' ? undefined : reading.baddie;
      askedOrGuess('baddie', baddie, () => pick(BADDIES));
      askedOrGuess('baddieAmount', baddieAmount, () => pick(AMOUNTS));
      askedOrGuess('hitRule', reading.hitRule, () => pick<HitRule>(HIT_RULES));
      if (game.hitRule === 'life' && game.lives === 0) game.lives = 3;
      break;
    }
    case 5:
      if (speed) {
        game.speed = speed;
        broken.speed = false;
        got.push('speed');
      }
      if (reading.upsideDown !== undefined) {
        game.upsideDown = reading.upsideDown;
        broken.wayUp = false;
        got.push('upsideDown');
      }
      askedOrGuess('lives', lives, () => pick([2, 3, 5]));
      askedOrGuess('points', reading.points, () => pick([1, 5, 10, 100]));
      askedOrGuess('levelEvery', reading.levelEvery, () => pick([5, 8, 10]));
      break;
    default: {
      askedOrGuess('title', reading.title, () => cleanTitle(`${pick(['Super', 'Mega', 'Turbo'])} ${capital(HERO_NAME[game.hero])} ${pick(['Dash', 'Quest', 'Rush'])}`));
      askedOrGuess('party', reading.party, () => pick(PARTIES));
      change('hero', reading.hero);
      change('colour', reading.colour);
      change('size', size);
      change('cape', reading.cape ?? (reading.wantsCape && game.cape === 'none' ? pick(COLOURS) : undefined));
      change('power', reading.power);
      change('item', reading.item);
      change('amount', amount);
      change('itemSize', itemSize);
      change('place', reading.place);
      change('time', reading.time);
      change('baddie', reading.baddie);
      change('baddieAmount', baddieAmount);
      change('hitRule', reading.hitRule);
      change('speed', speed);
      change('upsideDown', reading.upsideDown);
      change('lives', lives);
      change('points', reading.points);
      change('levelEvery', reading.levelEvery ?? (reading.wantsLevels && game.levelEvery === 0 ? 10 : undefined));
      if (game.hitRule === 'life' && game.lives === 0) game.lives = 3;
    }
  }

  /* Beep keeps the first of two things, and owns up to it. */
  const both = (thing: 'hero' | 'item' | 'baddie', missions: number[]) => missions.includes(lesson) && reading.twoOf?.includes(thing);
  if (both('hero', [1, 6])) notes.push(`I can only make one hero, so I picked the ${HERO_NAME[game.hero]}.`);
  if (both('item', [2, 6])) notes.push(`I can only drop one kind of thing, so I picked ${ITEM_NAME[game.item][1]}.`);
  if (both('baddie', [4, 6]) && game.baddie !== 'none') notes.push(`I can only make one kind of baddie, so I picked ${BADDIE_NAME[game.baddie][1]}.`);

  const steps = [
    got.includes('size') && [reading.size, state.game.size], got.includes('itemSize') && [reading.itemSize, state.game.itemSize],
    got.includes('amount') && [reading.amount, state.game.amount], got.includes('baddieAmount') && [reading.baddieAmount, state.game.baddieAmount],
  ];
  const stuck = steps.map((pair) => pair && NO_FURTHER[pair.join(' ')]).find(Boolean);
  if (stuck) notes.push(stuck);

  if (reading.missingPower) notes.push(`I can't do ${reading.missingPower} yet. I can do ${list(POWERS.map((p) => POWER_NAME[p]))}.`);
  if (reading.missingPaint) notes.push(`I've run out of ${reading.missingPaint} paint. I have ${list([...COLOURS])}.`);
  if (lesson < 6) {
    const later = [
      lesson < 2 && reading.item ? ITEM_NAME[reading.item][1] : '',
      lesson < 3 && reading.place ? PLACE_NAME[reading.place] : '',
      lesson < 4 && reading.baddie && reading.baddie !== 'none' ? BADDIE_NAME[reading.baddie][1] : '',
    ].filter(Boolean);
    if (later.length > 0) notes.push(`Ooh, ${later.join(' and ')}! Hold that thought, we'll get to it in a later mission.`);
  }

  if (got.length === 0 && !reading.wantsCape) {
    const why = again && already.length > 0 ? `Your game already has that! ${IDEAS}` : (again ? NOTHING_TO_CHANGE : NOT_FOUND)[lesson];
    return { ...state, understood: false, got: [], guessed: [], notes: [why, ...notes] };
  }
  return {
    game,
    told: [...told],
    madeUp: [...madeUp],
    broken,
    understood: true,
    /* "Give him a cape" is something they told Beep, even with no colour. */
    got: got.length > 0 ? [...got, ...already].map((key) => show(key, game)) : [{ label: SHOW.cape.label, value: 'any colour' }],
    guessed: guessed.map((key) => show(key, game)),
    notes,
  };
}

export type Picks = Partial<Record<BlankKey, string>>;

/** Builds from tapped pictures. Used in the missions for ages 7 to 10. */
export function buildFromPicks(game: Game, picks: Picks): Game {
  const next: Record<string, unknown> = { ...game };
  for (const key of ['hero', 'colour', 'size', 'cape', 'power', 'item', 'amount', 'place', 'time', 'baddie', 'baddieAmount', 'hitRule', 'speed', 'party'] as const) {
    if (picks[key]) next[key] = picks[key];
  }
  if (picks.wayUp) next.upsideDown = picks.wayUp === 'down';
  if (picks.titleStart && picks.titleEnd) {
    next.title = cleanTitle(`${picks.titleStart} ${titleHero(game)} ${picks.titleEnd}`);
  }
  return next as Game;
}

/** The hero's name as it appears in a game title: "Dino" fits better than "Dinosaur". */
export const titleHero = (game: Pick<Game, 'hero'>) => capital(game.hero);
