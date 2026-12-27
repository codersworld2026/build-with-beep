/**
 * Every drawing in the game, as SVG text.
 *
 * The same drawings are used for the tiles kids tap, the stickers they earn and
 * the game they play, so a purple dragon looks the same everywhere.
 */
import type { Baddie, Colour, Game, Hero, Item, Place, Time } from './options.ts';

export const INK = '#22114A';

type Paint = { base: string; light: string; dark: string };

export const PAINT: Record<Colour, Paint> = {
  red: { base: '#FF5A52', light: '#FFB0A8', dark: '#CF2F3A' },
  orange: { base: '#FF9330', light: '#FFD0A0', dark: '#D66A0E' },
  yellow: { base: '#FFCB2E', light: '#FFEDB0', dark: '#D99B00' },
  green: { base: '#35CE82', light: '#B4F2D0', dark: '#12915A' },
  blue: { base: '#3BB2FF', light: '#BDE5FF', dark: '#127FD0' },
  purple: { base: '#A06BFF', light: '#DCC8FF', dark: '#6C34D6' },
  pink: { base: '#FF85C8', light: '#FFD3EB', dark: '#D94C99' },
  rainbow: { base: '#FF85C8', light: '#FFF3CF', dark: '#6C34D6' },
};

const RAINBOW = `<defs><linearGradient id="rainbow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF5A52"/><stop offset=".2" stop-color="#FF9330"/><stop offset=".4" stop-color="#FFCB2E"/><stop offset=".6" stop-color="#35CE82"/><stop offset=".8" stop-color="#3BB2FF"/><stop offset="1" stop-color="#A06BFF"/></linearGradient></defs>`;

const wrap = (w: number, h: number, scale: number, inner: string, x = 0, y = 0) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w * scale}" height="${h * scale}">${inner}</svg>`;

const inked = (inner: string) =>
  `<g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${inner}</g>`;

/* ── Shared parts ─────────────────────────────────────────────────────────── */

const eye = (x: number, y: number, r = 8) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke-width="3"/><circle cx="${x}" cy="${y + 0.6}" r="${r * 0.55}" fill="${INK}" stroke="none"/><circle cx="${x + r * 0.22}" cy="${y - r * 0.22}" r="${r * 0.2}" fill="#fff" stroke="none"/>`;

const angryEyes = (lx: number, rx: number, y: number, r = 7) =>
  `${eye(lx, y, r)}${eye(rx, y, r)}<path d="M${lx - r - 1} ${y - r - 3}L${lx + r} ${y - r + 3}M${rx + r + 1} ${y - r - 3}L${rx - r} ${y - r + 3}" fill="none" stroke-width="4.5"/>`;

const cheeks = (y: number, gap = 24) =>
  `<ellipse cx="${50 - gap}" cy="${y}" rx="5" ry="3.4" fill="#FF6FA8" opacity=".55" stroke="none"/><ellipse cx="${50 + gap}" cy="${y}" rx="5" ry="3.4" fill="#FF6FA8" opacity=".55" stroke="none"/>`;

const smile = (y: number, w = 9, x = 50) =>
  `<path d="M${x - w} ${y}Q${x} ${y + w} ${x + w} ${y}" fill="none" stroke-width="3.5"/>`;

const limb = (d: string, fill: string, width = 8) =>
  `<path d="${d}" fill="none" stroke-width="${width + 7.5}"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${width}"/>`;

const BODY = 'M50 18C73 18 83 37 83 59C83 82 73 93 50 93C27 93 17 82 17 59C17 37 27 18 50 18Z';
const body = (fill: string) => `<path d="${BODY}" fill="${fill}"/>`;
const belly = (fill: string) => `<ellipse cx="50" cy="77" rx="19" ry="12.5" fill="${fill}" stroke="none"/>`;
const feet = (fill: string) =>
  `<ellipse cx="35" cy="92" rx="11" ry="5.5" fill="${fill}"/><ellipse cx="65" cy="92" rx="11" ry="5.5" fill="${fill}"/>`;
/** Arms in the air, ready to catch. */
const arms = (fill: string) => limb('M21 66Q9 60 9 43', fill) + limb('M79 66Q91 60 91 43', fill);

/* ── Heroes ───────────────────────────────────────────────────────────────── */

const HERO_PARTS: Record<Hero, (fill: string, p: Paint) => string> = {
  cat: (f, p) =>
    limb('M78 86Q97 88 95 70', p.base) +
    `<path d="M21 44L18 8L47 22Z" fill="${f}"/><path d="M79 44L82 8L53 22Z" fill="${f}"/>` +
    arms(p.base) + feet(p.dark) + body(f) +
    `<path d="M25 29L24.500 17L35 23Z" fill="#FF9CCB" stroke="none"/><path d="M75 29L75.500 17L65 23Z" fill="#FF9CCB" stroke="none"/>` +
    belly(p.light) + eye(37, 45) + eye(63, 45) + cheeks(58) +
    `<path d="M46 54H54L50 58.500Z" fill="#FF6FA8" stroke-width="2.500"/><path d="M50 59Q46 66 41 62M50 59Q54 66 59 62" fill="none" stroke-width="3"/>`,

  dragon: (f, p) =>
    `<path d="M28 46C20 30 8 20 -4 20C1 30 1 38 -3 48C5 46 9 51 9 60C15 56 21 60 25 70Z" fill="${p.light}"/><path d="M72 46C80 30 92 20 104 20C99 30 99 38 103 48C95 46 91 51 91 60C85 56 79 60 75 70Z" fill="${p.light}"/>` +
    limb('M74 88Q94 95 96 82', p.base) + `<path d="M89 84L97 69L104 85Z" fill="${p.dark}"/>` +
    `<path d="M29 32L20 0L46 21Z" fill="#FFE07F"/><path d="M71 32L80 0L54 21Z" fill="#FFE07F"/><path d="M41 22L50 5L59 22Z" fill="${p.dark}"/>` +
    feet(p.dark) + body(f) + belly(p.light) +
    `<path d="M36 73H64M34 79H66M38 85H62" stroke="${p.dark}" stroke-width="2"/>` +
    eye(37, 43) + eye(63, 43) + cheeks(56) +
    `<circle cx="46" cy="54" r="1.800" fill="${INK}" stroke="none"/><circle cx="54" cy="54" r="1.800" fill="${INK}" stroke="none"/><path d="M41 62L44 68L47.500 64.500M59 62L56 68L52.500 64.500" fill="#fff" stroke-width="2.200"/>` +
    smile(60, 12),

  robot: (f, p) =>
    `<path d="M50 24V11"/><circle cx="50" cy="8.500" r="6" fill="#FF5A52"/>` +
    limb('M18 66Q7 60 8 44', '#CFC9E6') + limb('M82 66Q93 60 92 44', '#CFC9E6') +
    `<rect x="29" y="80" width="14" height="14" rx="4" fill="#CFC9E6"/><rect x="57" y="80" width="14" height="14" rx="4" fill="#CFC9E6"/>` +
    `<rect x="17" y="22" width="66" height="63" rx="17" fill="${f}"/><rect x="25" y="31" width="50" height="26" rx="12" fill="#fff"/>` +
    `<circle cx="39" cy="44" r="5.500" fill="${INK}" stroke="none"/><circle cx="61" cy="44" r="5.500" fill="${INK}" stroke="none"/><circle cx="41" cy="42" r="1.700" fill="#fff" stroke="none"/><circle cx="63" cy="42" r="1.700" fill="#fff" stroke="none"/>` +
    `<path d="M46 50Q50 53.500 54 50" fill="none" stroke-width="2.800"/>` +
    `<rect x="35" y="65" width="30" height="12" rx="6" fill="${p.light}" stroke-width="3"/><circle cx="43" cy="71" r="2.400" fill="#FF5A52" stroke="none"/><circle cx="50" cy="71" r="2.400" fill="#FFB800" stroke="none"/><circle cx="57" cy="71" r="2.400" fill="#12915A" stroke="none"/>`,

  unicorn: (f, p) =>
    limb('M78 84Q95 88 95 72', '#FF85C8', 7) + limb('M76 88Q88 95 96 86', '#3BB2FF', 5) +
    `<path d="M25 34L19 6L41 23Z" fill="${f}"/><path d="M75 34L81 6L61 23Z" fill="${f}"/><path d="M40 24L51 -10L62 24Z" fill="#FFCB2E"/><path d="M48 -1L54.500 1.500M45.500 7L57 10.500" stroke-width="2.800"/>` +
    arms(p.base) + feet(p.dark) + body(f) +
    `<circle cx="31" cy="26" r="8" fill="#FF85C8"/><circle cx="22" cy="36" r="8" fill="#FFCB2E"/><circle cx="18" cy="48" r="7.500" fill="#3BB2FF"/>` +
    `<ellipse cx="50" cy="69" rx="20" ry="13" fill="${p.light}" stroke-width="3"/><circle cx="44" cy="65" r="1.900" fill="${INK}" stroke="none"/><circle cx="56" cy="65" r="1.900" fill="${INK}" stroke="none"/>` +
    smile(71, 7) + eye(39, 46, 7.5) + eye(63, 46, 7.5) + cheeks(58, 25),

  dino: (f, p) =>
    `<path d="M66 90Q98 97 98 66Q90 80 74 72Z" fill="${f}"/>` +
    `<path d="M22 34L13 12L33 20L36 0L50 14L64 0L67 20L87 12L78 34Z" fill="${p.dark}"/>` + limb('M22 70Q11 68 9 57', p.base, 7) + limb('M78 70Q89 68 91 57', p.base, 7) +
    feet(p.dark) + body(f) + belly(p.light) +
        eye(37, 41) + eye(63, 41) + cheeks(53, 27) +
    `<path d="M31 55Q50 60 69 55Q66 72 50 72Q34 72 31 55Z" fill="#8B1742" stroke-width="3.500"/><path d="M36 57L39.500 62.500L43 58M57 58L60.500 62.500L64 57" fill="#fff" stroke-width="2.200"/><path d="M42 69Q50 63 58 69Q54 72 50 72Q46 72 42 69Z" fill="#FF7E9E" stroke="none"/>`,

  alien: (f, p) =>
    `<path d="M37 24Q32 12 24 10M63 24Q68 12 76 10" fill="none"/><circle cx="21" cy="9.500" r="6" fill="#FFCB2E"/><circle cx="79" cy="9.500" r="6" fill="#FFCB2E"/>` +
    arms(p.base) + `<ellipse cx="30" cy="92" rx="8.500" ry="5.500" fill="${p.dark}"/><ellipse cx="70" cy="92" rx="8.500" ry="5.500" fill="${p.dark}"/><ellipse cx="50" cy="94" rx="8.500" ry="4.500" fill="${p.dark}"/>` +
    body(f) +
    `<circle cx="29" cy="64" r="4.500" fill="${p.light}" stroke="none"/><circle cx="72" cy="62" r="5" fill="${p.light}" stroke="none"/><circle cx="67" cy="77" r="3.500" fill="${p.light}" stroke="none"/><circle cx="36" cy="80" r="3" fill="${p.light}" stroke="none"/>` +
    eye(50, 43, 16) + smile(68, 11),

  bunny: (f, p) =>
    `<circle cx="84" cy="80" r="9" fill="#fff"/>` +
    `<path d="M43 28C22 26 14 -10 28 -11C41 -12 47 12 46 28Z" fill="${f}"/><path d="M57 28C78 26 86 -10 72 -11C59 -12 53 12 54 28Z" fill="${f}"/><path d="M38 20C28 16 24 -3 29 -4C35 -4 40 10 40 20Z" fill="#FF9CCB" stroke="none"/><path d="M62 20C72 16 76 -3 71 -4C65 -4 60 10 60 20Z" fill="#FF9CCB" stroke="none"/>` +
    arms(p.base) + feet(p.dark) + body(f) + belly(p.light) + eye(37, 45) + eye(63, 45) + cheeks(58) +
    `<path d="M45 61H55V68.500Q50 71 45 68.500Z" fill="#fff" stroke-width="2.500"/><path d="M50 61V69" stroke-width="2"/><path d="M46 53H54L50 57.500Z" fill="#FF6FA8" stroke-width="2.500"/><path d="M50 58Q45 64 40 60M50 58Q55 64 60 60" fill="none" stroke-width="3"/>`,

  frog: (f, p) =>
    arms(p.base) + `<ellipse cx="31" cy="92" rx="15" ry="5.500" fill="${p.dark}"/><ellipse cx="69" cy="92" rx="15" ry="5.500" fill="${p.dark}"/>` +
    `<circle cx="31" cy="24" r="16" fill="${f}"/><circle cx="69" cy="24" r="16" fill="${f}"/>` +
    `<path d="M50 28C74 28 84 42 84 61C84 83 73 93 50 93C27 93 16 83 16 61C16 42 26 28 50 28Z" fill="${f}"/>` +
    `<path d="M20 29Q31 41 43 30M80 29Q69 41 57 30" fill="none" stroke="${f}" stroke-width="7"/>` +
    belly(p.light) + eye(31, 23, 10) + eye(69, 23, 10) + cheeks(51, 27) +
    `<path d="M29 53Q50 73 71 53" fill="none" stroke-width="4"/><circle cx="46" cy="46" r="1.800" fill="${INK}" stroke="none"/><circle cx="54" cy="46" r="1.800" fill="${INK}" stroke="none"/>`,
};

const paintOf = (colour: Colour) => (colour === 'rainbow' ? 'url(#rainbow)' : PAINT[colour].base);

/** Spread out behind the hero, as if there is always a breeze. */
const cape = (colour: Colour) =>
  `<path d="M27 31C9 42 -2 66 -4 92Q5 98 14 92Q24 99 33 93H67Q76 99 86 92Q95 98 104 92C102 66 91 42 73 31Z" fill="${paintOf(colour)}"/>` +
  `<path d="M9 62Q4 76 4 88M91 62Q96 76 96 88" fill="none" stroke="${PAINT[colour].dark}" stroke-width="3"/>`;

const BOLT = `<path d="M6 -11L-4 3H3L-1 15L12 -1H5L10 -11Z" fill="#FFCB2E" stroke-width="3"/>`;
const MAGNET = `<path d="M-4 -4a8 8 0 0 1 16 0V9H7V-4a3 3 0 0 0-6 0V9H-4Z" fill="#FF5A52" stroke-width="3" transform="rotate(-28 4 0)"/>`;
const mirrored = (part: string) => `${part}<g transform="matrix(-1 0 0 1 100 0)">${part}</g>`;

/** Comic-book marks that show a hero's power in a still picture. */
const POWER_MARKS: Record<Game['power'], string> = {
  none: '',
  speed: mirrored(BOLT),
  magnet: mirrored(MAGNET),
  shield: `<circle cx="50" cy="43" r="54" fill="#8FE3FF" fill-opacity=".16" stroke="#2FA3E8" stroke-width="5.500"/><circle cx="50" cy="43" r="53.500" fill="none" stroke="#fff" stroke-width="2.500"/><path d="M12 26Q20 8 37 0" fill="none" stroke="#fff" stroke-width="5"/>`,
};

export function heroSvg(hero: Hero, colour: Colour, wears: Game['cape'] = 'none', power: Game['power'] = 'none'): string {
  const rainbow = colour === 'rainbow' || wears === 'rainbow' ? RAINBOW : '';
  const parts = (wears === 'none' ? '' : cape(wears)) + HERO_PARTS[hero](paintOf(colour), PAINT[colour]) + POWER_MARKS[power];
  /* The extra space around the 100 x 100 body is for horns, ears, tails and capes. */
  return wrap(114, 114, 4, rainbow + inked(parts), -7, -14);
}

/** A cape on its own, for choosing one. */
export function capeSvg(colour: Colour): string {
  return wrap(
    100, 100, 3,
    (colour === 'rainbow' ? RAINBOW : '') +
      inked(
        `<path d="M33 16C30 44 18 66 8 82Q18 92 28 84Q39 95 50 85Q61 95 72 84Q82 92 92 82C82 66 70 44 67 16Z" fill="${paintOf(colour)}" stroke-width="5"/>` +
          `<path d="M38 36Q36 58 29 72M62 36Q64 58 71 72M50 40V72" fill="none" stroke="${PAINT[colour].dark}" stroke-width="4"/>` +
          `<path d="M28 14Q50 26 72 14" fill="none" stroke-width="12"/><path d="M28 14Q50 26 72 14" fill="none" stroke="#FFCB2E" stroke-width="5"/>`,
      ),
  );
}

/* ── Things to catch ──────────────────────────────────────────────────────── */

function starPath(cx: number, cy: number, outer: number, inner: number, tips: number): string {
  let d = '';
  for (let i = 0; i < tips * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI * i) / tips - Math.PI / 2;
    d += `${i === 0 ? 'M' : 'L'}${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  }
  return `${d}Z`;
}

const shine = (d: string) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="5" opacity=".75"/>`;

const ITEM_PARTS: Record<Item, string> = {
  star: `<path d="${starPath(50, 54, 44, 21, 5)}" fill="#FFCB2E" stroke-width="5"/>${shine('M36 45L46 42')}`,
  gem: `<path d="M20 38L34 16H66L80 38L50 88Z" fill="#4FD8E8" stroke-width="5"/><path d="M34 16L38 38L50 88L62 38L66 16Z" fill="#A6F0F7" stroke="none"/><path d="M20 38H80M34 16L38 38L50 88L62 38L66 16M38 38L50 16L62 38" fill="none" stroke-width="3"/><path d="M20 38L34 16H66L80 38L50 88Z" fill="none" stroke-width="5"/>`,
  cookie: `<circle cx="50" cy="51" r="38" fill="#E2A35C" stroke-width="5"/><circle cx="50" cy="51" r="30" fill="#EDB877" stroke="none"/><circle cx="37" cy="38" r="6.500" fill="#6B3A22" stroke="none"/><circle cx="61" cy="34" r="5" fill="#6B3A22" stroke="none"/><circle cx="68" cy="55" r="6.500" fill="#6B3A22" stroke="none"/><circle cx="48" cy="58" r="5.500" fill="#6B3A22" stroke="none"/><circle cx="31" cy="62" r="5" fill="#6B3A22" stroke="none"/><circle cx="56" cy="76" r="5" fill="#6B3A22" stroke="none"/>`,
  pizza: `<path d="M17 30L50 92L83 30Z" fill="#FFD65C" stroke-width="5"/><path d="M12 28Q50 2 88 28Q90 38 80 37Q50 17 20 37Q10 38 12 28Z" fill="#E09A4A" stroke-width="5"/><circle cx="41" cy="42" r="7.500" fill="#F0483E" stroke-width="3"/><circle cx="60" cy="47" r="7" fill="#F0483E" stroke-width="3"/><circle cx="49" cy="65" r="6" fill="#F0483E" stroke-width="3"/>`,
  strawberry: `<path d="M50 92C30 84 14 60 18 42C21 28 38 26 50 33C62 26 79 28 82 42C86 60 70 84 50 92Z" fill="#FF4F5E" stroke-width="5"/><path d="M50 35L31 40L35 28L22 21L38 19L50 6L62 19L78 21L65 28L69 40Z" fill="#35CE82" stroke-width="4"/><path d="M34 52V56M50 50V54M66 52V56M42 65V69M58 65V69M50 78V82" stroke="#FFE9A8" stroke-width="4"/>`,
  cupcake: `<path d="M24 56H76L68 92H32Z" fill="#3BB2FF" stroke-width="5"/><path d="M38 58L41 90M50 58V90M62 58L59 90" stroke="#BDE5FF" stroke-width="4"/><path d="M50 16C64 16 68 26 66 32C78 32 84 42 80 50C77 58 68 58 50 58C32 58 23 58 20 50C16 42 22 32 34 32C32 26 36 16 50 16Z" fill="#FF9FD2" stroke-width="5"/><circle cx="50" cy="14" r="8" fill="#FF4F5E" stroke-width="4"/><path d="M36 42L41 45M55 38L60 36M62 49L67 47M47 50L50 47" stroke="#fff" stroke-width="4"/>`,
  football: `<circle cx="50" cy="50" r="39" fill="#fff" stroke-width="5"/><path d="M50 33L66 45L60 63H40L34 45Z" fill="${INK}" stroke-width="3"/><path d="M50 33V13M66 45L86 38M60 63L72 80M40 63L28 80M34 45L14 38" fill="none" stroke-width="4"/>`,
  banana: `<path d="M24 14L36 10C40 40 58 60 88 64C94 66 92 76 86 80C50 94 14 66 24 14Z" fill="#FFD93B" stroke-width="5"/><path d="M36 26C42 52 60 68 84 71" fill="none" stroke="#D99B00" stroke-width="3.500"/><path d="M24 14L36 10L36.500 18L23.500 21Z" fill="#8A5A2B" stroke-width="4"/>`,
  heart: `<path d="M50 88C20 66 10 50 12 34C14 18 36 10 50 30C64 10 86 18 88 34C90 50 80 66 50 88Z" fill="#FF5C8A" stroke-width="5"/>${shine('M25 37Q26 28 34 26')}`,
};

export function itemSvg(item: Item): string {
  return wrap(100, 100, 3, inked(ITEM_PARTS[item]));
}

/* ── Baddies ──────────────────────────────────────────────────────────────── */

const frown = (y: number, w = 8) => `<path d="M${50 - w} ${y + 4}Q50 ${y - w * 0.7} ${50 + w} ${y + 4}" fill="none" stroke-width="4"/>`;

const BADDIE_PARTS: Record<Baddie, string> = {
  ghost: `<path d="M18 90V48C18 24 32 10 50 10C68 10 82 24 82 48V90L71.500 79L61 90L50 79L39 90L28.500 79Z" fill="#EFE9FF" stroke-width="5"/>${angryEyes(38, 62, 44)}<path d="M42 64Q50 56 58 64Q50 74 42 64Z" fill="${INK}" stroke="none"/>`,
  slime: `<path d="M8 80C10 52 28 28 50 28C72 28 90 52 92 80C93 92 80 92 74 86C68 94 58 94 50 87C42 94 32 94 26 86C20 92 7 92 8 80Z" fill="#8ADB3C" stroke-width="5"/><circle cx="27" cy="66" r="5" fill="#C6F28C" stroke="none"/><circle cx="76" cy="60" r="4" fill="#C6F28C" stroke="none"/>${angryEyes(39, 61, 53)}${frown(71)}`,
  spike: `<path d="${starPath(50, 50, 46, 31, 11)}" fill="#6C4BD8" stroke-width="5"/><circle cx="50" cy="50" r="26" fill="#8E70F0" stroke="none"/>${angryEyes(40, 60, 47)}${frown(63, 7)}`,
  cloud: `<path d="M56 62L38 82H49L42 98L66 74H54L62 62Z" fill="#FFCB2E" stroke-width="4"/><path d="M26 70C10 70 4 58 9 47C12 40 18 38 23 38C24 22 38 12 52 15C62 17 68 23 70 31C84 29 95 39 93 52C92 63 84 70 72 70Z" fill="#9A97B8" stroke-width="5"/>${angryEyes(40, 62, 44)}${frown(57, 7)}`,
  meteor: `<path d="M24 58C14 40 24 30 22 6C34 14 36 22 40 26C44 16 50 10 60 2C60 14 62 20 66 24C72 18 76 16 82 12C78 30 88 44 78 58Z" fill="#FF9330" stroke-width="5"/><path d="M36 48C32 38 38 34 38 26C46 32 46 38 50 38C52 32 56 28 60 24C60 34 68 40 64 50Z" fill="#FFE07F" stroke="none"/><circle cx="50" cy="66" r="28" fill="#9C6A55" stroke-width="5"/><circle cx="68" cy="78" r="4" fill="#7A4D3C" stroke="none"/><circle cx="33" cy="79" r="3.500" fill="#7A4D3C" stroke="none"/>${angryEyes(40, 60, 62, 6.5)}${frown(77, 6)}`,
  sock: `<path d="M14 18Q8 12 14 6M88 44Q94 38 88 32M94 58Q100 52 94 46" fill="none" stroke="#7DBB3A" stroke-width="4"/><path d="M22 10H66V48C66 55 70 57 77 61C93 70 89 92 72 92H46C30 92 22 83 22 69Z" fill="#F4F0FF" stroke-width="5"/><path d="M22 21H66M22 33H66" stroke="#FF5A52" stroke-width="7" stroke-linecap="butt"/><path d="M22 10H66V48C66 55 70 57 77 61C93 70 89 92 72 92H46C30 92 22 83 22 69Z" fill="none" stroke-width="5"/>${angryEyes(36, 54, 57, 6.5)}<path d="M37 77Q45 70 53 77" fill="none" stroke-width="4"/>`,
};

export function baddieSvg(baddie: Baddie): string {
  return wrap(100, 100, 3, inked(BADDIE_PARTS[baddie]));
}

/* ── Worlds ───────────────────────────────────────────────────────────────── */

const W = 360;
const H = 480;

const dots = (list: [number, number, number][], fill: string, opacity = 1) =>
  list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${opacity}"/>`).join('');

const NIGHT_STARS: [number, number, number][] = [
  [30, 40, 2.4], [74, 92, 1.8], [118, 34, 2], [160, 78, 2.6], [206, 28, 1.8], [238, 104, 2.2], [330, 134, 2.4],
  [22, 150, 2], [98, 160, 2.2], [186, 150, 1.8], [270, 178, 2], [340, 40, 1.8], [54, 214, 1.8], [150, 220, 2],
];

const sun = `<circle cx="296" cy="74" r="50" fill="#FFF1B8" opacity=".6"/><circle cx="296" cy="74" r="34" fill="#FFD84D"/>`;
const moon = `<path d="M306 38A38 38 0 1 0 330 98A32 32 0 0 1 306 38Z" fill="#FFF3C4"/>`;

const tree = (x: number, y: number, s: number, leaf: string, trunk: string) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 0L-6 -70H6L9 0Z" fill="${trunk}"/><circle cx="-26" cy="-78" r="26" fill="${leaf}"/><circle cx="26" cy="-78" r="26" fill="${leaf}"/><circle cx="0" cy="-102" r="32" fill="${leaf}"/></g>`;

const pine = (x: number, y: number, s: number) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-6" y="-14" width="12" height="16" fill="#8A5A44"/><path d="M0 -104L30 -58H-30Z" fill="#3FA98A"/><path d="M0 -76L38 -12H-38Z" fill="#2F9377"/><path d="M0 -104L13 -84Q0 -78 -13 -84Z" fill="#fff"/></g>`;

const lolly = (x: number, y: number, r: number, a: string, b: string) =>
  `<rect x="${x - 4}" y="${y}" width="8" height="${r * 3}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${r}" fill="${a}"/><path d="M${x} ${y}m0 ${-r * 0.72}a${r * 0.72} ${r * 0.72} 0 1 1 ${-r * 0.72} ${r * 0.72}a${r * 0.46} ${r * 0.46} 0 1 1 ${r * 0.62} ${r * 0.4}" fill="none" stroke="${b}" stroke-width="${r * 0.22}" stroke-linecap="round"/>`;

const building = (x: number, w: number, h: number, fill: string, lit: boolean) => {
  let windows = '';
  for (let wy = 0; wy < Math.floor((h - 30) / 30); wy++) {
    for (let wx = 0; wx < Math.floor((w - 12) / 22); wx++) {
      const on = lit && (wx * 3 + wy * 5 + x) % 4 !== 0;
      windows += `<rect x="${x + 10 + wx * 22}" y="${H - 70 - h + 16 + wy * 30}" width="12" height="16" rx="2" fill="${on ? '#FFE07F' : '#fff'}" opacity="${on ? 1 : 0.45}"/>`;
    }
  }
  return `<rect x="${x}" y="${H - 70 - h}" width="${w}" height="${h + 4}" fill="${fill}"/>${windows}`;
};

type Scene = { sky: [day: string, night: string]; back: (night: boolean) => string; front: (night: boolean) => string; hasSky: boolean };

const SCENES: Record<Place, Scene> = {
  space: {
    sky: ['#5B45C2', '#1F1452'],
    hasSky: false,
    back: (night) =>
      dots(NIGHT_STARS, '#fff') + dots([[46, 280, 2], [310, 260, 2.4], [120, 300, 1.8], [250, 320, 2]], '#fff', 0.8) +
      `<g><circle cx="282" cy="92" r="38" fill="#FF9A5C"/><path d="M250 78Q282 92 318 78" fill="none" stroke="#FFC79B" stroke-width="8"/><ellipse cx="282" cy="96" rx="62" ry="13" fill="none" stroke="#FFE07F" stroke-width="7"/><path d="M246 84A38 38 0 0 1 318 84L316 92H248Z" fill="#FF9A5C"/></g>` +
      `<circle cx="66" cy="190" r="24" fill="#FF85C8"/><circle cx="58" cy="184" r="6" fill="#D94C99" opacity=".6"/><circle cx="74" cy="198" r="4" fill="#D94C99" opacity=".6"/>` +
      (night ? '' : `<path d="M128 132L204 86L138 146Z" fill="#FFF1B8" opacity=".55"/><path d="${starPath(130, 142, 15, 7, 5)}" fill="#FFE07F"/>`),
    front: () =>
      `<path d="M0 416Q90 384 180 398T360 404V480H0Z" fill="#BDB2EA"/><path d="M0 440Q120 418 220 432T360 434V480H0Z" fill="#A396DC"/><ellipse cx="70" cy="428" rx="26" ry="7" fill="#8A7CC8"/><ellipse cx="270" cy="424" rx="34" ry="8" fill="#8A7CC8"/><ellipse cx="190" cy="456" rx="22" ry="6" fill="#8A7CC8"/>`,
  },
  jungle: {
    sky: ['#A5EBCB', '#123F4C'],
    hasSky: true,
    back: () =>
      `<path d="M0 260Q40 210 90 236T180 226T270 232T360 214V480H0Z" fill="#5CC98A"/>` +
      tree(44, 408, 1.25, '#2FA866', '#7A5138') + tree(322, 412, 1.4, '#27985A', '#7A5138') + tree(196, 396, 0.85, '#46BC78', '#8A5F43'),
    front: () =>
      `<path d="M0 408Q90 390 180 404T360 400V480H0Z" fill="#33994F"/><path d="M0 436Q100 420 200 434T360 430V480H0Z" fill="#267F40"/>` +
      `<path d="M0 480C6 430 -2 410 34 392C34 426 34 452 22 480ZM18 480C30 446 44 432 74 430C66 456 52 470 40 480ZM360 480C354 430 362 410 326 392C326 426 326 452 338 480ZM342 480C330 446 316 432 286 430C294 456 308 470 320 480Z" fill="#1C6B35"/>` +
      `<path d="M70 0Q60 60 78 112M150 0Q160 40 146 76M236 0Q226 50 240 96" fill="none" stroke="#1C6B35" stroke-width="6" stroke-linecap="round"/>` +
      dots([[70, 40, 8], [68, 78, 9], [78, 112, 10], [155, 32, 7], [146, 76, 9], [230, 48, 8], [240, 96, 10]], '#27985A') +
      dots([[104, 424, 5], [250, 420, 5], [174, 446, 5]], '#FF85C8') + dots([[104, 424, 2], [250, 420, 2], [174, 446, 2]], '#FFE07F'),
  },
  ocean: {
    sky: ['#4CC6F2', '#0F3A78'],
    hasSky: false,
    back: () =>
      `<path d="M0 0H360V480H0Z" fill="#1B86CB" opacity=".28"/><path d="M40 0L-20 480H60L100 0ZM170 0L150 480H250L230 0ZM300 0L330 480H400L350 0Z" fill="#fff" opacity=".13"/>` +
      dots([[50, 300, 7], [62, 262, 5], [54, 230, 9], [300, 330, 6], [312, 292, 9], [304, 250, 5], [180, 200, 6], [190, 168, 4]], '#fff', 0.45) +
      `<g fill="#FF9330"><path d="M232 150Q254 130 280 150Q254 170 232 150Z"/><path d="M276 150L294 138V162Z"/></g><circle cx="244" cy="147" r="3" fill="${INK}"/>` +
      `<g fill="#FFCB2E"><path d="M124 96Q106 82 84 96Q106 110 124 96Z"/><path d="M88 96L74 86V106Z"/></g><circle cx="114" cy="94" r="2.500" fill="${INK}"/>`,
    front: () =>
      `<path d="M36 430Q22 390 40 356T34 290M62 434Q54 404 68 376T62 330M322 432Q338 396 320 360T328 300" fill="none" stroke="#1F9E6E" stroke-width="12" stroke-linecap="round"/>` +
      `<path d="M286 436V388M286 412L264 392M286 404L308 380M286 388L276 370" fill="none" stroke="#FF6F91" stroke-width="13" stroke-linecap="round"/>` +
      `<path d="M0 418Q80 400 180 416T360 410V480H0Z" fill="#F9DC98"/><path d="M0 446Q120 430 220 442T360 440V480H0Z" fill="#EFC877"/>` +
      `<path d="${starPath(120, 440, 14, 6, 5)}" fill="#FF9330"/><path d="M212 446a14 14 0 0 1 28 0Z" fill="#FFB5DE"/><path d="M226 446V433M219 446L216 436M233 446L236 436" stroke="#D94C99" stroke-width="2"/>`,
  },
  candy: {
    sky: ['#FFD3EC', '#5A2C7E'],
    hasSky: true,
    back: () =>
      `<path d="M0 300Q60 236 130 286T260 268T360 290V480H0Z" fill="#FFA9D8"/><path d="M0 344Q90 292 190 334T360 322V480H0Z" fill="#FFE39A"/>` +
      lolly(58, 236, 34, '#FF5C8A', '#fff') + lolly(308, 262, 28, '#3BB2FF', '#fff') + lolly(196, 280, 22, '#35CE82', '#fff'),
    front: () =>
      `<path d="M112 410V352Q112 330 132 330T152 352" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round"/><path d="M112 410V352Q112 330 132 330T152 352" fill="none" stroke="#FF4F5E" stroke-width="13" stroke-dasharray="9 11"/>` +
      `<path d="M0 406H360V480H0Z" fill="#D7955A"/><path d="M0 396H360V416Q350 436 338 418Q326 444 310 420Q296 432 284 418Q268 448 250 420Q234 434 220 418Q204 442 186 420Q172 434 158 418Q142 446 124 420Q108 432 96 418Q80 442 62 420Q48 434 34 418Q18 440 0 418Z" fill="#fff"/>` +
      `<path d="M30 404L40 408M84 408L92 402M140 402L148 408M204 408L212 402M262 402L270 408M322 408L330 402" stroke-width="5" stroke-linecap="round" stroke="#FF85C8"/><path d="M58 406L66 404M172 404L180 408M236 408L244 406M296 404L304 406" stroke-width="5" stroke-linecap="round" stroke="#3BB2FF"/>`,
  },
  city: {
    sky: ['#AEE0FF', '#1C1E5C'],
    hasSky: true,
    back: (night) =>
      (night ? '' : `<g fill="#fff"><ellipse cx="80" cy="92" rx="36" ry="14"/><ellipse cx="100" cy="80" rx="24" ry="15"/><ellipse cx="200" cy="146" rx="30" ry="11"/><ellipse cx="184" cy="136" rx="18" ry="12"/></g>`) +
      building(-8, 76, 200, night ? '#4A3E92' : '#8FA8F0', night) + building(78, 62, 264, night ? '#5C3F93' : '#FF9E8A', night) +
      building(152, 74, 178, night ? '#3E4C9C' : '#7ED3C4', night) + building(236, 60, 288, night ? '#54479E' : '#FFC861', night) +
      building(304, 70, 218, night ? '#43408F' : '#B79BF5', night),
    front: () =>
      `<rect y="404" width="360" height="76" fill="#4C466E"/><rect y="400" width="360" height="12" fill="#CFC9E6"/><path d="M8 446H64M104 446H160M200 446H256M296 446H352" stroke="#FFE07F" stroke-width="7" stroke-linecap="round"/>`,
  },
  snow: {
    sky: ['#CDEBFF', '#1C2E6E'],
    hasSky: true,
    back: () =>
      `<path d="M-40 420L90 190L220 420Z" fill="#8DB4E8"/><path d="M90 190L130 262L108 252L92 274L74 250L50 262Z" fill="#fff"/><path d="M140 420L262 160L400 420Z" fill="#769FDB"/><path d="M262 160L306 244L282 236L264 262L244 236L222 246Z" fill="#fff"/>` +
      pine(38, 410, 1.05) + pine(330, 414, 1.25) + pine(290, 404, 0.8),
    front: () =>
      `<path d="M0 408Q90 386 180 402T360 398V480H0Z" fill="#F7FCFF"/><path d="M0 440Q110 422 210 436T360 432V480H0Z" fill="#DDEFFC"/>` +
      `<g><circle cx="112" cy="396" r="22" fill="#fff" stroke="#A9CBEA" stroke-width="3"/><circle cx="112" cy="364" r="15" fill="#fff" stroke="#A9CBEA" stroke-width="3"/><circle cx="107" cy="361" r="2" fill="${INK}"/><circle cx="117" cy="361" r="2" fill="${INK}"/><path d="M112 366L126 369L112 371Z" fill="#FF9330"/><path d="M99 374Q112 382 125 374" fill="none" stroke="#FF5A52" stroke-width="6" stroke-linecap="round"/></g>` +
      dots([[40, 60, 4], [90, 130, 5], [150, 50, 4], [196, 120, 5], [60, 200, 4], [240, 200, 4], [330, 180, 5], [160, 230, 4], [20, 270, 5], [300, 290, 4]], '#fff', 0.95),
  },
};

function blankPage(): string {
  let lines = '';
  for (let x = 0; x <= W; x += 24) lines += `M${x} 0V${H}`;
  for (let y = 0; y <= H; y += 24) lines += `M0 ${y}H${W}`;
  return (
    `<rect width="${W}" height="${H}" fill="#F1F7FF"/><path d="${lines}" stroke="#D3E4F8" stroke-width="1.500"/>` +
    `<path d="M0 412H360" stroke="#8FB4E0" stroke-width="4" stroke-dasharray="12 10"/>` +
    `<path d="M36 412V340H92V412M64 340L36 340L64 306L92 340ZM250 412Q262 356 300 356T348 412" fill="none" stroke="#A9C8EC" stroke-width="4" stroke-dasharray="10 9" stroke-linejoin="round"/>` +
    `<circle cx="290" cy="82" r="30" fill="none" stroke="#A9C8EC" stroke-width="4" stroke-dasharray="10 9"/>`
  );
}

export function placeSvg(place: Place | 'blank', time: Time): string {
  if (place === 'blank') return wrap(W, H, 2, blankPage());
  const scene = SCENES[place];
  const night = time === 'night';
  return wrap(
    W,
    H,
    2,
    `<rect width="${W}" height="${H}" fill="${scene.sky[night ? 1 : 0]}"/>` +
      (scene.hasSky ? (night ? dots(NIGHT_STARS, '#fff') + moon : sun) : '') +
      scene.back(night) +
      scene.front(night) +
      (night ? `<defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="#140A40" stop-opacity="0"/><stop offset="1" stop-color="#140A40" stop-opacity=".42"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#dusk)"/>` : ''),
  );
}

/* ── Using a drawing as an image ──────────────────────────────────────────── */

const urls = new Map<string, string>();

function asUrl(key: string, draw: () => string): string {
  let url = urls.get(key);
  if (!url) {
    url = `data:image/svg+xml,${encodeURIComponent(draw())}`;
    urls.set(key, url);
  }
  return url;
}

export const heroUrl = (hero: Hero, colour: Colour, wears: Game['cape'] = 'none', power: Game['power'] = 'none') =>
  asUrl(`hero/${hero}/${colour}/${wears}/${power}`, () => heroSvg(hero, colour, wears, power));
export const capeUrl = (colour: Colour) => asUrl(`cape/${colour}`, () => capeSvg(colour));
export const itemUrl = (item: Item) => asUrl(`item/${item}`, () => itemSvg(item));
export const baddieUrl = (baddie: Baddie) => asUrl(`baddie/${baddie}`, () => baddieSvg(baddie));
export const placeUrl = (place: Place | 'blank', time: Time) => asUrl(`place/${place}/${time}`, () => placeSvg(place, time));
