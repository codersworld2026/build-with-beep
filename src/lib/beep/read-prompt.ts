/**
 * How Beep reads a typed prompt.
 *
 * This is a practice helper, not a live AI model: it looks for words it knows
 * and works out what they describe. It never sends what a child types to
 * another company, it costs nothing to run, and it can only ever answer with
 * things from lib/game/options.ts.
 */
import type {
  Amount, Baddie, Colour, Hero, HitRule, Item, Party, Place, Power, Size, Speed, Time,
} from '../game/options.ts';
import { cleanTitle } from '../game/options.ts';

/** "Bigger" and "more" go one step from how the game is now. */
export type SizeAsked = Size | 'bigger' | 'smaller';
export type AmountAsked = Amount | 'more' | 'fewer';

export type Reading = {
  hero?: Hero;
  colour?: Colour;
  size?: SizeAsked;
  cape?: Colour | 'none';
  /** They asked for a cape but did not say what colour. */
  wantsCape?: boolean;
  power?: Power;
  item?: Item;
  amount?: AmountAsked;
  itemSize?: SizeAsked;
  place?: Place;
  time?: Time;
  baddie?: Baddie | 'none';
  baddieAmount?: AmountAsked;
  hitRule?: HitRule;
  speed?: Speed;
  speedChange?: 'slower' | 'much slower' | 'faster';
  upsideDown?: boolean;
  lives?: number;
  /** They asked for more lives but did not say how many. */
  moreLives?: boolean;
  points?: number;
  /** 0 means they asked for no levels. */
  levelEvery?: number;
  /** They asked for levels but did not say how often. */
  wantsLevels?: boolean;
  title?: string;
  party?: Party;
  /** A colour Beep has no paint for, such as black. */
  missingPaint?: string;
  /** A power Beep can't build, such as flying. */
  missingPower?: string;
  /** They asked for two of these at once, such as ghosts and slimes. Beep keeps the first. */
  twoOf?: ('hero' | 'item' | 'baddie')[];
};

type Thing = 'hero' | 'cape' | 'item' | 'baddie';
export type Focus = Thing | null;

type Meaning =
  | { is: 'hero'; value: Hero }
  | { is: 'cape' }
  | { is: 'item'; value: Item }
  | { is: 'baddie'; value: Baddie }
  | { is: 'anyBaddie' }
  | { is: 'colour'; value: Colour }
  | { is: 'noPaint'; value: string }
  | { is: 'size'; value: SizeAsked }
  | { is: 'amount'; value: AmountAsked }
  | { is: 'place'; value: Place }
  | { is: 'time'; value: Time }
  | { is: 'party'; value: Party };

const WORDS = new Map<string, Meaning>();
const teach = (meaning: Meaning, words: string) => words.split(' ').forEach((word) => WORDS.set(word, meaning));

teach({ is: 'hero', value: 'cat' }, 'cat kitty kitten kitties');
teach({ is: 'hero', value: 'dragon' }, 'dragon');
teach({ is: 'hero', value: 'robot' }, 'robot android bot');
teach({ is: 'hero', value: 'unicorn' }, 'unicorn pony horse');
teach({ is: 'hero', value: 'dino' }, 'dino dinosaur trex raptor velociraptor triceratops stegosaurus tyrannosaurus diplodocus brontosaurus');
teach({ is: 'hero', value: 'alien' }, 'alien martian');
teach({ is: 'hero', value: 'bunny' }, 'bunny bunnies rabbit');
teach({ is: 'hero', value: 'frog' }, 'frog toad');

teach({ is: 'cape' }, 'cape cloak');

teach({ is: 'item', value: 'star' }, 'star');
teach({ is: 'item', value: 'gem' }, 'gem diamond jewel crystal ruby rubies emerald sapphire');
teach({ is: 'item', value: 'cookie' }, 'cookie biscuit');
teach({ is: 'item', value: 'pizza' }, 'pizza');
teach({ is: 'item', value: 'strawberry' }, 'strawberry strawberries');
teach({ is: 'item', value: 'cupcake' }, 'cupcake cake muffin');
teach({ is: 'item', value: 'football' }, 'football ball soccer');
teach({ is: 'item', value: 'banana' }, 'banana');
teach({ is: 'item', value: 'heart' }, 'heart');

teach({ is: 'baddie', value: 'ghost' }, 'ghost spook phantom ghoul');
teach({ is: 'baddie', value: 'slime' }, 'slime blob goo');
teach({ is: 'baddie', value: 'spike' }, 'spike spiky spikey thorn urchin');
teach({ is: 'baddie', value: 'cloud' }, 'cloud storm lightning thunder');
teach({ is: 'baddie', value: 'meteor' }, 'meteor asteroid comet rock boulder fireball');
teach({ is: 'baddie', value: 'sock' }, 'sock');
teach({ is: 'anyBaddie' }, 'baddie baddies enemy enemies villain monster');

teach({ is: 'colour', value: 'red' }, 'red scarlet crimson maroon');
teach({ is: 'colour', value: 'orange' }, 'orange');
teach({ is: 'colour', value: 'yellow' }, 'yellow gold golden');
teach({ is: 'colour', value: 'green' }, 'green lime');
teach({ is: 'colour', value: 'blue' }, 'blue turquoise navy cyan aqua teal');
teach({ is: 'colour', value: 'purple' }, 'purple violet lilac indigo lavender');
teach({ is: 'colour', value: 'pink' }, 'pink magenta');
teach({ is: 'colour', value: 'rainbow' }, 'rainbow colourful colorful multicoloured multicolored');
for (const paint of ['black', 'white', 'brown', 'grey', 'gray', 'silver']) teach({ is: 'noPaint', value: paint }, paint);

teach({ is: 'size', value: 'tiny' }, 'tiny small smallest tiniest little mini titchy teeny weeny');
teach({ is: 'size', value: 'smaller' }, 'smaller');
teach({ is: 'size', value: 'normal' }, 'normal medium regular');
teach({ is: 'size', value: 'bigger' }, 'bigger larger');
teach({ is: 'size', value: 'giant' }, 'giant big biggest huge massive enormous gigantic large largest humongous ginormous');

teach({ is: 'amount', value: 'few' }, 'few couple handful');
teach({ is: 'amount', value: 'fewer' }, 'fewer less');
teach({ is: 'amount', value: 'some' }, 'some');
teach({ is: 'amount', value: 'more' }, 'more');
teach({ is: 'amount', value: 'lots' }, 'lots loads many tons hundreds thousands millions billions zillions plenty heaps infinite endless unlimited');

teach({ is: 'place', value: 'space' }, 'space galaxy');
teach({ is: 'place', value: 'jungle' }, 'jungle forest rainforest woods');
teach({ is: 'place', value: 'ocean' }, 'ocean sea underwater seaside beach');
teach({ is: 'place', value: 'candy' }, 'candy candyland sweets sweetie chocolate');
teach({ is: 'place', value: 'city' }, 'city town street skyscraper');
teach({ is: 'place', value: 'snow' }, 'snow snowy ice icy mountain winter arctic');

teach({ is: 'time', value: 'night' }, 'night nite nighttime midnight dark evening bedtime sunset moonlight dusk');
teach({ is: 'time', value: 'day' }, 'day daytime daylight sun sunny sunshine sunrise morning afternoon midday');

teach({ is: 'party', value: 'confetti' }, 'confetti');
teach({ is: 'party', value: 'fireworks' }, 'firework fireworks explosion explosions');
teach({ is: 'party', value: 'balloons' }, 'balloon balloons');

/** Ways of saying "the hero". */
const HERO_WORDS = new Set(['hero', 'superhero', 'character', 'player', 'guy', 'he', 'she', 'him', 'her']);

/** Things a hero has. "Green eyes" says nothing about the hero's own colour, but "green fur" does. */
const HERO_HAS = new Set(
  `eye eyes ear ears nose tooth teeth horn horns tail tails wing wings claw claws foot feet hand hands hair hat hats helmet mask crown
   boots shoes gloves belt glasses sword swords hammer gun wand stick`.split(/\s+/),
);
const HERO_IS_MADE_OF = new Set(['fur', 'skin', 'scales', 'body', 'feathers']);

/** These often describe another baddie, as in "spiky slimes". */
const DESCRIBES_BADDIES = new Set(['spiky', 'spikey', 'spooky', 'storm', 'lightning', 'thunder']);

/** Everyday words that are one letter away from a word Beep knows. */
const EVERYDAY = new Set(
  `able about above after again almost also always another around away back bake been before being below best better bite
   bold boss both bring cage call came cane caps care cars case catch caught cave cold come comes cool cope could cute dare does done door down each
   eats eight else enter even ever every face fake fall falls family fast fell fight find fire five flat floor flying
   four friend from funny game gave gets give glue goes going good great grow hair hand handy hard hats have hear heat
   hello help here hero high hold home hope hose host house into just keep kind know lake land last late leave left
   less lets life light like line link live lives load long look lose lost loud love made make mane mark maybe mean
   meet merry might mine more most move much must name near need never next nice nine only open other over pack park
   people pick place play please point points power pretty push rain ready real really right road room round same
   sandy save scary score seen seven shine show side sing sink size slow sold song soon sound speed spin start stay
   steal still stop store story such super sure take talk tall tape tell than that them then there they thing things think
   this three time title told took town touch touches turn under until upon very wake walk wall want warm water ways
   well went were what when where which while will wing winner with word words work world worse would yeah year your`
    .split(/\s+/),
);

const NUMBER_WORDS: Record<string, string> = {
  two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10',
  twelve: '12', fifteen: '15', twenty: '20', fifty: '50', hundred: '100', thousand: '1000', million: '1000000', billion: '1000000000',
};

/** How many typing slips apart two words are, stopping once it is past `limit`. */
function slips(a: string, b: string, limit: number): number {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  const rows = [Array.from({ length: b.length + 1 }, (_, i) => i)];
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(rows[i - 1][j] + 1, row[j - 1] + 1, rows[i - 1][j - 1] + same);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) best = Math.min(best, rows[i - 2][j - 2] + 1);
      row.push(best);
    }
    rows.push(row);
  }
  return rows[a.length][b.length];
}

/** Finds a word's meaning: exactly, then without its plural, then allowing for a typing slip. */
function meaningOf(word: string): Meaning | undefined {
  const exact = WORDS.get(word) ?? WORDS.get(word.replace(/s$/, '')) ?? WORDS.get(word.replace(/es$/, ''));
  if (exact) return exact;
  const single = word.replace(/s$/, '');
  if (word.length < 4 || EVERYDAY.has(word) || EVERYDAY.has(single)) return undefined;
  let best: { meaning: Meaning; distance: number } | undefined;
  for (const [known, meaning] of WORDS) {
    if (known.length < 4) continue;
    const limit = known.length >= 7 ? 2 : 1;
    const distance = Math.min(slips(word, known, limit), slips(single, known, limit));
    if (distance <= limit && (!best || distance < best.distance)) best = { meaning, distance };
  }
  return best?.meaning;
}

/** "Biiiig" means big, and "greeeen" means green. */
function meaningOfToken(word: string): Meaning | undefined {
  const plain = meaningOf(word);
  if (plain || !/([a-z])\1\1/.test(word)) return plain;
  return meaningOf(word.replace(/([a-z])\1{2,}/g, '$1')) ?? meaningOf(word.replace(/([a-z])\1{2,}/g, '$1$1'));
}

/* ── The parts that are phrases rather than single words ──────────────────── */

const TITLE_PATTERNS = [
  /\b(?:call|name|title)\s+(?:it|this|(?:my|the|our)\s+(?:new\s+)?game)\s*[:,-]?\s*["“'‘]?([^"”.!?\n;,]+)/i,
  /\b(?:name|title)(?:\s+(?:is|should be|will be|to)\s+|\s*[=:]\s*)["“'‘]?([^"”.!?\n;,]+)/i,
  /\b(?:called|named|titled)\s+["“'‘]?([^"”.!?\n;,]+)/i,
  /["“]([^"”\n]{2,40})["”]/,
];
/** Where the name stops and the next wish starts: "Fire and Ice and make it night". */
const AFTER_TITLE = new RegExp(
  '\\s+(?:' +
    '(?:and|then|but|so|also)\\s+(?:then\\s+|also\\s+|please\\s+)?(?:i|it|make|makes|have|has|show|shows|add|change|do|does|use|set|put|give|turn|let|when|if|get|drop|want|' +
      'fireworks?|confetti|balloons?|explosions?|lots|loads|more|less|no|with|can|could|you|there|at the end|(?:my|the) (?:hero|game|baddies|speed|world|cape))\\b' +
    '|with (?:an? |some |lots of |loads of |big |huge )*(?:fireworks?|confetti|balloons?|explosions?|ghosts?|lives)\\b' +
    '|when (?:i|you|we|the|they|it)\\b' +
    '|(?:please|pls|plz)\\b' +
  ').*$',
  'i',
);

function takeTitle(text: string): { title?: string; rest: string } {
  for (const pattern of TITLE_PATTERNS) {
    const match = pattern.exec(text);
    if (!match) continue;
    const quoted = /["“]/.test(match[0]);
    const name = quoted ? match[1] : match[1].replace(AFTER_TITLE, '');
    const title = cleanTitle(name);
    if (!title) continue;
    const from = match.index + match[0].indexOf(match[1]);
    return { title, rest: `${text.slice(0, match.index)} ${text.slice(from + name.length)}` };
  }
  return { rest: text };
}

const LITTLE_WORDS = /^(?:a|an|and|the|of|in|on|to|for|vs|v|n|&)$/;

/** "Gem Heist" with nothing else is a name too, when it is written like one. */
export function nameAlone(text: string): string {
  const words = text.trim().split(/\s+/);
  const looksLikeOne = words.length > 1 && words.length < 6 && words.every((word) => /^[\p{Lu}\p{N}]/u.test(word) || LITTLE_WORDS.test(word.toLowerCase()));
  return looksLikeOne && !WISH.test(text.toLowerCase()) && !/\b(?:add|give|put|use|show|more|less|no|lots|lives|points|levels?|win)\b/i.test(text) ? cleanTitle(text) : '';
}

const between = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Many children write "loose" when they mean "lose". */
const LOSE = "(?:lose|loses|losing|loose|looses|loosing|lost|take|takes|taking|steal|steals|minus)";
const LOSING = new RegExp(`\\b(?:${LOSE}|away)\\s$`);

function readNumbers(text: string, focus: Focus, reading: Reading): string {
  /* "Dizzy for 3 seconds" is not three of anything. */
  let rest = text.replace(/\b\d+\s*(?:seconds?|secs?|minutes?|mins?|hours?|times|years?|yrs?|percent)\b/g, ' ');
  /** Finds the first number that fits, unless the words just before it are `notAfter`. */
  const take = (pattern: RegExp, keep: (n: number) => void, notAfter?: RegExp) => {
    for (const match of rest.matchAll(new RegExp(pattern, 'g'))) {
      if (notAfter?.test(rest.slice(0, match.index))) continue;
      keep(Number(match.slice(1).find((group) => group !== undefined)));
      rest = `${rest.slice(0, match.index)} ${rest.slice(match.index + match[0].length)}`;
      return;
    }
  };
  take(/\blevels?\b[^.!?]*?\b(?:every|after|each|per)\s+(\d+)(?:\s+\w+)?|\b(?:every|after|each|per)\s+(\d+)\b[^.!?]*?\blevels?\b(?:\s+up)?/, (n) => {
    reading.levelEvery = between(n, 2, 50);
  });
  if (focus !== 'item') {
    take(/\b(\d+)\s+(?:extra |more )?(?:lives|life|lifes|hearts?|chances|tries)\b|\b(?:lives|lifes|hearts)\s*(?:is|are|to|=|:)?\s*(\d+)\b/, (n) => {
      reading.lives = between(n, 1, 9);
    }, LOSING);
    if (reading.lives === undefined && focus === null) {
      if (/\b(?:infinite|infinity|unlimited|endless|maximum|max|lots|loads of|tons of|many)\s+(?:lives|lifes|life|hearts)\b/.test(rest)) reading.lives = 9;
      else if (/\b(?:more|extra)\s+(?:lives|lifes|life|hearts)\b/.test(rest)) reading.moreLives = true;
      if (reading.lives || reading.moreLives) rest = rest.replace(/\b\w+\s+(?:of\s+)?(?:lives|lifes|life|hearts)\b/, ' ');
    }
  }
  /* "Lose 5 points" is a rule for being hit, not what a catch is worth. */
  take(/\b(\d+)\s*(?:points?|pts)\b|\bworth\s+(\d+)\b|\bpoints?\s*(?:is|to|=|:)\s*(\d+)\b/, (n) => {
    reading.points = between(n, 1, 1000);
  }, LOSING);
  /* "10 each" */
  if (focus === null && reading.points === undefined) {
    take(/\b(\d+)\s+(?:for\s+)?(?:each|every|per)\b/, (n) => {
      reading.points = between(n, 1, 1000);
    });
  }
  if (reading.levelEvery === undefined && /\b(?:no|without|don'?t want)\s+(?:any\s+)?levels?\b/.test(rest)) reading.levelEvery = 0;
  if (reading.levelEvery === undefined && /\blevels?\b/.test(rest)) reading.wantsLevels = true;
  return rest.replace(/\b(?:for|per)\s+(?:each|every)\s+\w+/g, ' ');
}

const HIT_RULES: [HitRule, RegExp][] = [
  ['life', new RegExp(`\\b${LOSE}\\s+(?:away\\s+)?(?:an?|\\d+|my|your)?\\s*(?:of (?:my|your)\\s+)?(?:life|lifes|lives|heart|hearts)\\b|\\b(?:die|dies|dead|killed|kills? (?:me|you|u|him|her)|game over)\\b|\\b(?:i|you|u|he|she) (?:lose|loose|loses|looses)(?= the game|\\s*(?:[.!?;,]|$))`)],
  ['dizzy', /\b(?:\w+\s+)?(?:dizzy|dizy|dizzyness|dazed|stunned|confused)\b|\b(?:makes?|get|gets)\s+(?:(?:me|you|him|her|my hero)\s+)?spin(?:ning)?\b(?:\s+(?:around|round))?/],
  ['shrink', /\b(?:shrinks?|shrunk|(?:get|gets|turn|turns|become|becomes|go|goes)\s+(?:really |very |super )?(?:small|smaller|tiny|little))\b/],
  ['points', new RegExp(`\\b${LOSE}\\s+(?:away\\s+)?(?:an?|some|all|my|your|\\d+)?\\s*(?:of (?:my|your)\\s+|my\\s+|your\\s+)?(?:points?|score|stars?)\\b`)],
];

function readHitRule(text: string, reading: Reading): string {
  for (const [rule, pattern] of HIT_RULES) {
    const match = pattern.exec(text);
    if (!match) continue;
    reading.hitRule = rule;
    return `${text.slice(0, match.index)} ${text.slice(match.index + match[0].length)}`;
  }
  return text;
}

/** What a hero can do. The plain word "fast" is only a power while they are describing the hero. */
function readPower(text: string, focus: Focus, anything: boolean, reading: Reading): string {
  const powers: [Power, RegExp][] = [
    ['shield', /\b(?:an? )?(?:force[\s-]?f(?:ie|ei|ee|i)lds?|sh(?:ie|ei|i)lds?|bubble(?: sh(?:ie|ei|i)ld)?|armou?r|invincible|protected)\b/],
    ['magnet', /\b(?:magn[aei]t(?:s|ic|ism)?(?: (?:powers?|hands?))?|attracts?|pulls? (?:things|stuff|everything|them|items|\w+s))\b/],
    ['speed', /\b(?:super|supa|mega|turbo|lightning|hyper)[\s-]?spee?d\b|\bspeed (?:powers?|boost)\b|\bpower of speed\b/],
  ];
  /* In the last mission, "make my hero fast" is about the hero and "make it fast" is about the game. The words in between are kept. */
  if (anything) powers.push(['speed', /(\b(?:hero|guy|character|him|her)\b(?:(?!\b(?:it|game|everything|too|not|less)\b)[^.!?;,]){0,30}?)\b(?:(?:super|really|very|so) )?(?:fast|faster|quick|quicker|speedy)\b/]);
  if (focus === 'hero') powers.push(['speed', /\b(?:(?:super|really|very|so) )?(?:fast|quick|speedy|speed)\b/]);
  for (const [power, pattern] of powers) {
    const match = pattern.exec(text);
    if (!match) continue;
    reading.power = power;
    return `${text.slice(0, match.index)} ${match[1] ?? ''} ${text.slice(match.index + match[0].length)}`;
  }
  if (focus === 'hero') {
    const [name] = CANT_DO.find(([, pattern]) => pattern.test(text)) ?? [];
    if (name) reading.missingPower = name;
  }
  return text;
}

const CANT_DO: [string, RegExp][] = [
  ['flying', /\b(?:fly|flies|flying|flight)\b/],
  ['laser eyes', /\blasers?\b/],
  ['fire breath', /\b(?:fire|flames?)\b/],
  ['ice powers', /\bfreez\w*\b|\b(?:ice|frost) (?:powers?|breath|beam)\b/],
  ['super strength', /\b(?:strong|strongest|strength|muscles?)\b/],
  ['being invisible', /\binvisib\w+\b/],
  ['teleporting', /\btele\w+\b/],
  ['X-ray vision', /\bx[\s-]?ray\b/],
];

const WISH = /\b(?:make|want|should|set|change|turn|need|go|have|let|please)\b/;

const MEDIUM = /\b(?:normal|medium|regular|ok|okay|good|right)\s+speed\b|\bspeed\s+(?:to |is |be )?(?:back to )?(?:normal|medium|regular)\b/;

function readSpeed(text: string, reading: Reading): string {
  if (/\b(?:much|way|lots|lot|far|loads|super|really)\s+slower\b/.test(text)) reading.speedChange = 'much slower';
  else if (MEDIUM.test(text)) reading.speed = 'medium';
  else if (/\b(?:not|isn'?t)\s+(?:fast|quick)\s+enough\b/.test(text)) reading.speedChange = 'faster';
  else if (/\bslower\b|\bless (?:fast|speed)\b|\bslow\s+(?:\w+\s+){0,2}down\b|\b(?:not|don'?t|stop|isn'?t)\b[^.!?;,]{0,24}\b(?:fast|faster|quick|quicker|speedy)\b/.test(text)) reading.speedChange = 'slower';
  else if (/\bfaster\b|\bquicker\b|\bspeed\s+(?:(?:it|this|that|the|my|whole|game|everything|things|them|him|her|a|bit)\s+){0,3}up\b|\btoo slow\b/.test(text)) reading.speedChange = 'faster';
  else if (/\btoo\s+(?:fast|quick|speedy)\b/.test(text)) reading.speedChange = 'slower';
  else if (/\bslow(?:ly)?\b/.test(text)) reading.speed = 'slow';
  else {
    const sentence = text.split(/[.!?]/).find((part) => /\b(?:fast|quick|quickly|speedy)\b/.test(part));
    /* "It's really fast" is a complaint. "Make it really fast" is a request. */
    if (sentence) {
      if (WISH.test(sentence)) reading.speed = 'fast';
      else reading.speedChange = 'slower';
    }
  }
  /* So that the "medium" in "medium speed" is not read as a size. */
  return text.replace(/\b(?:normal|medium|regular)\s+speed\b|\bspeed\s+(?:\w+\s+){0,3}(?:normal|medium|regular)\b/g, ' ');
}

function readWayUp(text: string, reading: Reading) {
  const flipped = 'up[\\s-]?side[\\s-]?down';
  if (/\b(?:right|correct)\s+(?:way|side)(?:\s+(?:up|round|around))?\b|\bupright\b|\bon\s+(?:its|his|her|their|my)\s+feet\b|\bstand(?:s|ing)?\s+(?:\w+\s+)?up\b/.test(text)) {
    reading.upsideDown = false;
  } else if (new RegExp(`\\b(?:keep|leave|make|want|put)\\b[^.!?]{0,24}\\b${flipped}\\b`).test(text) && !new RegExp(`\\b(?:not|don'?t|stop)\\b[^.!?]{0,24}\\b${flipped}\\b`).test(text)) {
    reading.upsideDown = true;
  } else if (new RegExp(`\\b${flipped}\\b`).test(text) || /\bon\s+(?:its|his|her|their)\s+head\b|\bflip(?:ped)?\b|\brotate\b|\bwrong way\b|\bother way (?:up|round)\b|\bturn\s+(?:\w+\s+){1,2}(?:over|around|round)\b/.test(text)) {
    /* Pointing out that the hero is upside down means "please fix it". */
    reading.upsideDown = false;
  }
}

/* ── Reading a whole prompt ───────────────────────────────────────────────── */

const ITEM_WORDS = '(?:cookie|biscuit|cake|cupcake|muffin|ball|football|star|heart|pizza)s?';

const PHRASES: [RegExp, string][] = [
  /* "No, I want a red one": the "no" is not about the red. */
  [/\bno,? (?=(?:i|i'm|it|its|it's|make|change|that|thats|wait|you|please|he|she|we)\b)/g, ' '],
  [/\bswap\b([^.!?;,]{1,30}?)\b(?:for|with)\b/g, ' no $1 '],
  /* Pointing out what is wrong means "please change it". */
  [/\btoo many\b|\bnot (?:so|too|as) many\b/g, ' fewer '],
  [/\bnot enough\b|\btoo few\b/g, ' more '],
  [/\btoo (?:big|large|huge|giant|massive|enormous)\b/g, ' smaller '],
  [/\btoo (?:small|tiny|little|mini)\b/g, ' bigger '],
  /* "A little bit faster" is not about anything little. */
  [/\b(?:a )?(?:little|tiny|small|teeny) bit\b|\ba (?:little|bit) (?=(?:more|less|slower|faster|quicker|bigger|smaller|larger)\b)/g, ' '],
  [/\b(?:all (?:the )?|every |lots of |loads of |many |different )colou?rs?\b|\bmulti[\s-]?colou?r(?:ed)?\b/g, ' rainbow '],
  [/\b(?:dark|light|bright|pale|neon|hot|baby|sky|royal) (?=(?:red|orange|yellow|green|blue|purple|pink)\b)/g, ' '],
  [/\bruby[\s-]red\b/g, ' red '],
  [/\bemerald[\s-]green\b/g, ' green '],
  [new RegExp(`\\bchocolate (?=(?:chip )?${ITEM_WORDS}\\b)`, 'g'), ' '],
  [/\bfire balls?\b/g, ' fireball '],
  [/\bfire works?\b/g, ' fireworks '],
  [/\b(?:a|just|only) (?:load|bunch|ton|heap|pile) of\b/g, ' lots '],
  [/\b(?:medium|normal|average) (?:amount|number) of\b/g, ' some '],
  [/\b(?:just|only) one\b|\ba single\b/g, ' few '],
  [/\bt[\s-]?rex\b/g, ' trex '],
  [/\bspik(?:e?y|ed) balls?\b/g, ' spike '],
  [/\b(?:storm|thunder) clouds?\b/g, ' cloud '],
  [/\b(?:stinky|smelly|dirty) socks?\b/g, ' sock '],
  [/\bpizza slices?\b|\bslices? of pizza\b/g, ' pizza '],
  [/\bcandy land\b|\bland of (?:candy|sweets)\b/g, ' candyland '],
  [/\bunder the (?:sea|water|ocean)\b/g, ' underwater '],
  [/\bon the moon\b|\bouter space\b/g, ' space '],
  [/\bstars and planets\b/g, ' space '],
  [/\b(?:a )?lots? of\b/g, ' lots '],
  [/\bnight time\b/g, ' night '],
  [/\bday time\b/g, ' day '],
  [/\bice[\s-]?cream\b/g, ' '],
  [/\b(?:get rid of|delete|remove|take out)\b/g, ' no '],
  /* "One life" is a number, but "if one hits me" is not. */
  [/\bone(?= (?:more |extra )?(?:life|heart|point|of)\b)/g, '1'],
];

/** Places that are close enough to one Beep can build. Only used when they are saying where the game is. */
const NEARLY: [Place, string][] = [
  ['space', 'moon|mars|jupiter|saturn|planets?|rocket|spaceship|solar system|milky way|universe'],
  ['city', 'london|paris|new york|tokyo|dubai|rome|cairo|khartoum|manchester|birmingham|liverpool|leeds|glasgow|edinburgh|cardiff|belfast|lagos|delhi|mumbai|buildings|towers?'],
  ['snow', 'north pole|south pole|antarctica?|snowing|snowman|snowmen|icebergs?|christmas|cold|freezing'],
  ['jungle', 'trees?|treehouse|woodland|amazon|rain forest'],
  ['ocean', 'under water|coral|reef|island|submarine|pirate ship'],
  ['candy', 'sweet shop|lollipops?|gingerbread'],
];

function readNearlyPlace(text: string, onlyAfterIn: boolean): Place | undefined {
  const before = onlyAfterIn ? '\\b(?:in|on|at|to|into|inside|under)\\s+(?:the |an? )?' : '\\b';
  return NEARLY.find(([, words]) => new RegExp(`${before}(?:${words})\\b`).test(text))?.[0];
}

/** After one of these, the describing words belong to the next thing: "a hero with pink cape". */
const ARTICLES = new Set(['a', 'an', 'the', 'my', 'with', 'has', 'have', 'having', 'wearing', 'wears', 'got']);
const LINKING = new Set(['is', 'are', 'be', 'looks', 'look', 'coloured', 'colored', 'its', "it's", 'thats', "that's", 'whos', "who's", 'was']);

/** `title` is for the last mission, where a child can name the game and change anything. `place` is for the mission about where it happens. */
export function readPrompt(input: string, options: { focus?: Focus; title?: boolean; place?: boolean } = {}): Reading {
  const focus = options.focus ?? null;
  const reading: Reading = {};
  let text = input.slice(0, 300).replace(/[‘’]/g, "'");

  if (options.title) {
    const found = takeTitle(text);
    if (found.title) reading.title = found.title;
    text = found.rest;
  } else {
    text = text.replace(/\b(?:called|named)\s+\S+/gi, ' ');
  }

  text = text.toLowerCase().replace(/\b[a-z]+\b/g, (word) => NUMBER_WORDS[word] ?? word).replace(/\ba (10{2,9})\b/g, '$1');
  for (const [pattern, word] of PHRASES) text = text.replace(pattern, word);

  text = readNumbers(text, focus, reading);
  text = readHitRule(text, reading);
  text = readPower(text, focus, options.title === true, reading);
  text = readSpeed(text, reading);
  readWayUp(text, reading);

  type Described = { colour?: Colour; size?: SizeAsked; amount?: AmountAsked };
  let waiting: Described = {};
  let last: Thing | null = null;
  /** True after "is": the next describing words belong to the last thing named. */
  let describing = false;
  /** True after "not": the next word Beep knows is one they do not want. */
  let unwanted = false;
  /** True after "into": the next hero, item or baddie replaces the one before. */
  let replacing = false;
  let undo: (() => void)[] = [];
  /** True after a colour Beep has no paint for, until it is clear what should have been that colour. */
  let unpainted = false;
  let paintFor: Thing | null = null;

  const describe = (thing: Thing, words: Described) => {
    const before = { ...reading };
    if (thing === 'hero') {
      if (words.colour) reading.colour ??= words.colour;
      if (words.size) reading.size ??= words.size;
    } else if (thing === 'cape') {
      if (words.colour) reading.cape ??= words.colour;
    } else if (thing === 'item') {
      if (words.size) reading.itemSize ??= words.size;
      if (words.amount) reading.amount ??= words.amount;
    } else if (words.amount) {
      reading.baddieAmount ??= words.amount;
    }
    return () => {
      for (const key of ['colour', 'size', 'cape', 'itemSize', 'amount', 'baddieAmount'] as const) {
        if (before[key] === undefined) delete reading[key];
      }
    };
  };

  /** "A dragon that is blue and giant stars": giant turns out to describe the stars. */
  const meetThing = (thing: Thing, tentative: Described) => {
    undo.forEach((back) => back());
    describe(thing, { ...tentative, ...waiting });
    if (unpainted) paintFor = thing;
    unpainted = false;
    waiting = {};
    last = thing;
    describing = false;
  };

  let tentative: Described = {};
  const settle = () => {
    undo = [];
    tentative = {};
  };
  /** Words with nothing after them belong to the last thing named. A cape has no size, so that is the hero's. */
  const flush = () => {
    const thing = last === 'cape' && !waiting.colour ? 'hero' : (last ?? focus);
    if (thing && Object.keys(waiting).length > 0) describe(thing, waiting);
    waiting = {};
  };
  /** True while the baddie came from a word such as "spiky", which may only be describing the next one. */
  let baddieIsLoose = false;

  const tokens: string[] = text.match(/[a-z']+|\d+|[.!?;,]/g) ?? [];
  for (const [i, token] of tokens.entries()) {
    if (token === ',') {
      unwanted = false;
      continue;
    }
    if (/[.!?;]/.test(token)) {
      flush();
      describing = unwanted = replacing = false;
      settle();
      continue;
    }
    if (/^\d+$/.test(token)) {
      const n = Number(token);
      waiting.amount = n <= 3 ? 'few' : n < 10 ? 'some' : 'lots';
      continue;
    }
    if (token === 'not' || token === 'no' || token === 'without' || token === 'instead' || token === "don't" || token === 'dont') {
      unwanted = true;
      continue;
    }
    if (token === 'but' || token === 'and') {
      unwanted = false;
      settle();
      continue;
    }
    if (token === 'into' || token === 'to') {
      replacing = true;
      unwanted = false;
      continue;
    }
    if (ARTICLES.has(token)) {
      describing = false;
      settle();
      continue;
    }
    if (HERO_WORDS.has(token)) {
      meetThing('hero', tentative);
      settle();
      describing = true;
      unwanted = false;
      continue;
    }
    if (LINKING.has(token) || token === 'it' || token === 'them' || token === 'they') {
      describing = true;
      /* "Has a red cape and is really big" has gone back to talking about the hero. */
      if (last === 'cape' && tokens[i - 1] === 'and') last = 'hero';
      if (!last) last = token === 'them' || token === 'they' ? 'item' : (focus ?? 'hero');
      settle();
      continue;
    }

    if (HERO_HAS.has(token)) {
      waiting = {};
      continue;
    }
    if (HERO_IS_MADE_OF.has(token)) {
      if (waiting.colour) describe('hero', waiting);
      waiting = {};
      continue;
    }
    /* "One ghost" and "one big ghost", but not "if one hits me". */
    if (token === 'one') {
      const next = tokens.slice(i + 1, i + 4).map(meaningOfToken).find((meaning) => meaning?.is !== 'size' && meaning?.is !== 'colour');
      if (next?.is === 'item' || next?.is === 'baddie') waiting.amount = 'few';
      continue;
    }

    const meaning = meaningOfToken(token);
    if (!meaning) {
      /* "Touch" or "watch out for" after "don't" is a warning, not a "no". */
      if (/^(?:touch|let|hit|get|catch|bump)/.test(token)) unwanted = false;
      continue;
    }
    if (unwanted) {
      if (meaning.is === 'baddie' || meaning.is === 'anyBaddie') reading.baddie ??= 'none';
      if (meaning.is === 'cape') reading.cape ??= 'none';
      if (meaning.is !== 'colour' && meaning.is !== 'size') unwanted = false;
      continue;
    }

    switch (meaning.is) {
      case 'hero':
      case 'item':
      case 'baddie': {
        /* In "lots of hearts" the heart is an item; items never have a colour. */
        const before = reading[meaning.is];
        const loose = meaning.is === 'baddie' && DESCRIBES_BADDIES.has(token);
        if (replacing || before === undefined || before === 'none' || (meaning.is === 'baddie' && baddieIsLoose && !loose)) {
          Object.assign(reading, { [meaning.is]: meaning.value });
          if (meaning.is === 'baddie') baddieIsLoose = loose;
        } else if (before !== meaning.value && !loose && !reading.twoOf?.includes(meaning.is)) {
          reading.twoOf = [...(reading.twoOf ?? []), meaning.is];
        }
        replacing = false;
        meetThing(meaning.is, tentative);
        settle();
        break;
      }
      case 'cape':
        reading.wantsCape = true;
        settle();
        meetThing('cape', {});
        settle();
        break;
      case 'anyBaddie':
        meetThing('baddie', tentative);
        settle();
        break;
      case 'colour':
      case 'size':
      case 'amount': {
        const word = { [meaning.is]: meaning.value } as Described;
        /* "Dragon green big red cape": the green is the dragon's, and the red is for whatever comes next. */
        if (meaning.is === 'colour' && last === 'hero' && tokens[i - 1] !== 'and') {
          if (waiting.colour) flush();
          if (tentative.colour) {
            settle();
            describing = false;
          }
        }
        if (describing && last) {
          undo.push(describe(last, word));
          tentative = { ...tentative, ...word };
        } else {
          waiting = { ...waiting, ...word };
        }
        break;
      }
      case 'noPaint':
        reading.missingPaint ??= meaning.value;
        if (describing && last) paintFor = last;
        else unpainted = true;
        break;
      case 'place':
        if (replacing || !reading.place) reading.place = meaning.value;
        replacing = false;
        break;
      case 'time':
        if (replacing || !reading.time) reading.time = meaning.value;
        replacing = false;
        break;
      case 'party':
        /* "A big explosion" and "lots of balloons" are about the party. */
        waiting = {};
        reading.party ??= meaning.value;
        break;
    }
  }

  flush();
  if (options.place || options.title) {
    const nearly = reading.place ? undefined : readNearlyPlace(text, !options.place);
    if (nearly) reading.place = nearly;
    if (reading.place !== 'space' && /\bmoon\b/.test(text)) reading.time ??= 'night';
  }
  if (paintFor === 'cape' ? reading.cape : reading.colour) delete reading.missingPaint;
  if (reading.cape) delete reading.wantsCape;
  return reading;
}
