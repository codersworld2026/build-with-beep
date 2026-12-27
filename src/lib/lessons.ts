/**
 * The six missions, in both age versions.
 *
 * To change what Beep says, change the words here. Every mission has the same
 * shape, so kids only learn how it works once: Beep talks, they tell Beep what
 * they want, Beep builds it, they play it, they get a sticker.
 */
import type { AgeGroup, Game } from './game/options.ts';
import {
  AMOUNT_WORDS, AMOUNTS, BADDIE_NAME, BADDIES, cleanGame, COLOURS, HERO_NAME, HEROES, ITEM_NAME, ITEMS, PARTIES, PLACE_NAME, PLACES, SIZES, withArticle,
} from './game/options.ts';

export const LESSON_COUNT = 6;

/** `says` is how the choice reads inside the sentence, when that differs from the words on its tile. */
export type Choice = { value: string; label: string; says?: string };

/** One gap in the sentence a younger child builds by tapping pictures. */
export type Blank = {
  key: BlankKey;
  /** What Beep asks while this gap is open. */
  ask: string;
  choices: Choice[];
};

export type BlankKey =
  | 'hero' | 'colour' | 'size' | 'cape' | 'power' | 'item' | 'amount' | 'place' | 'time' | 'baddie' | 'baddieAmount' | 'hitRule'
  | 'speed' | 'wayUp' | 'titleStart' | 'titleEnd' | 'party';

/** Words, or the name of a gap in curly brackets. */
export type Sentence = (string | { gap: BlankKey } | { heroName: true })[];

export type Lesson = {
  number: number;
  title: string;
  /** Background colour of the mission. */
  board: string;
  sticker: string;
  /** The parts of the game this mission is about. Finishing it changes these and nothing else. */
  changes: (keyof Game)[];
  /** The one idea about AI to take away. */
  learned: string;
  /** A question for a parent to ask afterwards. */
  askAtHome: string;
  younger: { talk: string[]; sentence: Sentence; blanks: Blank[]; goal: number };
  older: { talk: string[]; brief: string; starter: string; wordBank: { label: string; words: string }[]; goal: number };
};

const plain = (values: readonly string[]): Choice[] => values.map((value) => ({ value, label: value }));

const heroWords = HEROES.map((h) => HERO_NAME[h]).join(', ');
const itemWords = ITEMS.map((i) => ITEM_NAME[i][1]).join(', ');
const baddieWords = BADDIES.map((b) => BADDIE_NAME[b][1]).join(', ');

export const LESSONS: Lesson[] = [
  {
    number: 1,
    title: 'Make your superhero',
    board: '#FF7A6B',
    sticker: 'Hero Maker',
    changes: ['hero', 'colour', 'size', 'cape', 'power'],
    learned: 'AI makes what you ask for, so you are the boss.',
    askAtHome: 'What did you ask Beep to make? Did it come out how you pictured it?',
    younger: {
      talk: [
        "Hi! I'm Beep. I'm a robot, and I build games.",
        "You tell me what you want, and I build it. You're the boss!",
        "Let's make a superhero for your game. One nobody has ever seen before!",
      ],
      sentence: ['Make a', { gap: 'size' }, { gap: 'colour' }, { gap: 'hero' }, 'with', { gap: 'cape' }, 'cape and', { gap: 'power' }],
      blanks: [
        { key: 'hero', ask: 'Who is your hero?', choices: HEROES.map((h) => ({ value: h, label: HERO_NAME[h] })) },
        { key: 'colour', ask: 'What colour?', choices: plain(COLOURS) },
        { key: 'size', ask: 'How big?', choices: plain(SIZES) },
        { key: 'cape', ask: 'Every superhero needs a cape! What colour?', choices: COLOURS.map((c) => ({ value: c, label: c, says: withArticle(c) })) },
        {
          key: 'power',
          ask: 'What is your superpower?',
          choices: [
            { value: 'speed', label: 'super speed' },
            { value: 'magnet', label: 'magnet power' },
            { value: 'shield', label: 'force field', says: 'a force field' },
          ],
        },
      ],
      goal: 5,
    },
    older: {
      talk: [
        "Hi, I'm Beep. You describe something and I build it. That's how making things with AI works.",
        'The words you give an AI are called a prompt. I only know what you tell me, so if you leave something out, I have to guess.',
        "Write me a prompt for your game's superhero.",
      ],
      brief: 'Describe your superhero: who it is, its colour, its size, its cape and its power.',
      starter: 'Make me a',
      wordBank: [
        { label: 'Heroes', words: heroWords },
        { label: 'Colours', words: COLOURS.join(', ') },
        { label: 'Sizes', words: 'tiny, normal, giant' },
        { label: 'Capes', words: 'a red cape, a gold cape, no cape' },
        { label: 'Powers', words: 'super speed, magnet power, a force field' },
      ],
      goal: 8,
    },
  },
  {
    number: 2,
    title: 'Make it rain',
    board: '#FFC533',
    sticker: 'Rain Maker',
    changes: ['item', 'amount', 'itemSize'],
    learned: 'The more details you give, the better AI gets it.',
    askAtHome: "What might Beep make if you only said 'make things fall'?",
    younger: {
      talk: ['Your hero needs something to catch.', 'What should fall from the sky?'],
      sentence: ['Drop', { gap: 'amount' }, { gap: 'item' }],
      blanks: [
        { key: 'item', ask: 'What should fall?', choices: ITEMS.map((i) => ({ value: i, label: ITEM_NAME[i][1] })) },
        { key: 'amount', ask: 'How many?', choices: AMOUNTS.map((a) => ({ value: a, label: AMOUNT_WORDS[a] })) },
      ],
      goal: 8,
    },
    older: {
      talk: [
        'Right now, plain old stars fall from the sky. You can do better than that.',
        "If you only say 'make things fall', I could drop anything. The more you tell me, the closer I get to what's in your head.",
      ],
      brief: 'Say what falls from the sky, how many there are and how big they are.',
      starter: 'Drop',
      wordBank: [
        { label: 'Things', words: itemWords },
        { label: 'How many', words: 'a few, some, lots of' },
        { label: 'Sizes', words: 'tiny, normal, giant' },
      ],
      goal: 10,
    },
  },
  {
    number: 3,
    title: 'Build the world',
    board: '#4FD694',
    sticker: 'World Builder',
    changes: ['place', 'time'],
    learned: 'Picture it in your head first, then describe what you see.',
    askAtHome: 'How would you describe our kitchen so that Beep could draw it?',
    younger: {
      talk: ['Your game looks a bit empty!', 'Close your eyes. Where does your game happen?'],
      sentence: ['Put my game in', { gap: 'place' }, { gap: 'time' }],
      blanks: [
        { key: 'place', ask: 'Where is it?', choices: PLACES.map((p) => ({ value: p, label: PLACE_NAME[p] })) },
        { key: 'time', ask: 'Day or night?', choices: [{ value: 'day', label: 'in the daytime' }, { value: 'night', label: 'at night' }] },
      ],
      goal: 8,
    },
    older: {
      talk: [
        "Your game is still on graph paper. Let's give it a world.",
        'Picture it in your head first. Then describe what you see, so I can see it too.',
      ],
      brief: 'Say where your game happens, and if it is day or night.',
      starter: 'My game is set in',
      wordBank: [
        { label: 'Places', words: 'space, jungle, ocean, candy land, city, snowy mountains' },
        { label: 'Times', words: 'day, night' },
      ],
      goal: 10,
    },
  },
  {
    number: 4,
    title: 'Add some trouble',
    board: '#B08BFF',
    sticker: 'Rule Maker',
    changes: ['baddie', 'baddieAmount', 'hitRule'],
    learned: 'You make up the rules, and AI follows them.',
    askAtHome: "What's the rule in your game? Can you say it with 'if' and 'then'?",
    younger: {
      talk: [
        'Hmm. Your game is a bit too easy!',
        "Let's add a baddie. And a rule: if it gets you, then something happens.",
      ],
      sentence: ['Add', { gap: 'baddieAmount' }, { gap: 'baddie' }, '. If one gets me, I', { gap: 'hitRule' }],
      blanks: [
        { key: 'baddie', ask: 'Who is the baddie?', choices: BADDIES.map((b) => ({ value: b, label: BADDIE_NAME[b][1] })) },
        { key: 'baddieAmount', ask: 'How many?', choices: AMOUNTS.map((a) => ({ value: a, label: AMOUNT_WORDS[a] })) },
        {
          key: 'hitRule',
          ask: 'What happens if one gets you?',
          choices: [{ value: 'points', label: 'lose a point' }, { value: 'dizzy', label: 'get dizzy' }, { value: 'shrink', label: 'shrink' }],
        },
      ],
      goal: 8,
    },
    older: {
      talk: [
        "It's too easy when there's nothing to dodge.",
        'Games run on rules like this one: IF a ghost touches you, THEN you lose a life. You invent the rule and I follow it.',
      ],
      brief: 'Say who the baddies are, how many there are and what happens when one hits you.',
      starter: 'Add',
      wordBank: [
        { label: 'Baddies', words: baddieWords },
        { label: 'How many', words: 'a few, some, lots of' },
        { label: 'If one hits you', words: 'lose a life, lose points, get dizzy, shrink' },
      ],
      goal: 10,
    },
  },
  {
    number: 5,
    title: "Beep's big mistake",
    board: '#FF9F4A',
    sticker: 'Bug Fixer',
    changes: ['speed', 'upsideDown', 'lives', 'points', 'levelEvery'],
    learned: 'AI makes mistakes. Check its work, then tell it what to fix.',
    askAtHome: 'What did Beep get wrong, and how did you fix it?',
    younger: {
      talk: ['I made your game even better, all by myself.', 'Try it out!'],
      sentence: ['Make the game', { gap: 'speed' }, 'and turn my hero', { gap: 'wayUp' }],
      blanks: [
        { key: 'speed', ask: 'How fast should it go?', choices: [{ value: 'slow', label: 'slow' }, { value: 'medium', label: 'just right' }, { value: 'fast', label: 'fast' }] },
        { key: 'wayUp', ask: 'And your hero?', choices: [{ value: 'up', label: 'the right way up' }, { value: 'down', label: 'upside down' }] },
      ],
      goal: 8,
    },
    older: {
      talk: ['I gave your game an upgrade while you were away.', 'Have a go and see what you think.'],
      brief: "Say what's wrong and what you want instead. Then set the lives, points and levels.",
      starter: '',
      wordBank: [
        { label: 'Fixing', words: 'slower, medium speed, faster, the right way up' },
        { label: 'Lives', words: '3 lives' },
        { label: 'Points', words: '10 points each' },
        { label: 'Levels', words: 'level up every 5 catches' },
      ],
      goal: 12,
    },
  },
  {
    number: 6,
    title: 'Name it and play it',
    board: '#FF93CC',
    sticker: 'Game Boss',
    changes: ['title', 'party'],
    learned: 'AI is your helper, but the ideas are yours.',
    askAtHome: 'Can I have a go at your game?',
    younger: {
      talk: ['Your game is nearly finished!', 'It needs a name, and something fun for when you win.'],
      sentence: ['Call it', { gap: 'titleStart' }, { heroName: true }, { gap: 'titleEnd' }, '. When I win, show', { gap: 'party' }],
      blanks: [
        { key: 'titleStart', ask: "What's the first word?", choices: plain(['Super', 'Mega', 'Magic', 'Turbo', 'Silly', 'Secret']) },
        { key: 'titleEnd', ask: "What's the last word?", choices: plain(['Dash', 'Rescue', 'Party', 'Quest', 'Catch', 'Rush']) },
        { key: 'party', ask: 'What happens when you win?', choices: plain(PARTIES) },
      ],
      goal: 10,
    },
    older: {
      talk: [
        'Last mission! Your game needs a name and a big finish.',
        'This prompt is wide open. As well as the name, you can change the hero, the world, the baddies, the speed, or anything else.',
      ],
      brief: 'Name your game, say what happens when you win, and change anything else you like.',
      starter: 'Call it',
      wordBank: [
        { label: 'When you win', words: 'confetti, fireworks, balloons' },
        { label: 'Anything else', words: 'make it night, add lots of ghosts, use gems, make my hero giant' },
      ],
      goal: 15,
    },
  },
];

export function getLesson(number: number): Lesson | undefined {
  return LESSONS.find((lesson) => lesson.number === number);
}

/**
 * The child's saved game with a finished mission added to it.
 *
 * A mission page can be old: opened in two tabs, or reached with the Back
 * button. So it only changes the parts it is about, and never undoes newer
 * work. In the last mission older children can change anything they like, and
 * `alsoChanged` lists what they did.
 */
export function addMission(saved: Game, made: Game, lesson: number, alsoChanged: unknown = []): Game {
  const parts = new Set<unknown>(getLesson(lesson)?.changes);
  if (lesson === LESSON_COUNT && Array.isArray(alsoChanged)) alsoChanged.forEach((part) => parts.add(part));
  const changes = Object.entries(made).filter(([part]) => parts.has(part));
  return cleanGame({ ...saved, ...Object.fromEntries(changes) });
}

export const isYounger = (ageGroup: AgeGroup) => ageGroup === '7-10';

/** About how long a mission should take, used to spot a child who may be stuck. */
export const STUCK_MINUTES: Record<AgeGroup, number> = { '7-10': 10, '11-15': 18 };
