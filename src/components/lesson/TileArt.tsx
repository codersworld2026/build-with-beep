import { Art } from '@/components/ui/Art';
import { baddieUrl, capeUrl, heroUrl, INK, itemUrl, PAINT, placeUrl } from '@/lib/game/art';
import type { Baddie, Colour, Game, Hero, Item, Place, Size, Time } from '@/lib/game/options';
import type { BlankKey } from '@/lib/lessons';
import type { Picks } from '@/lib/beep/build';

const SCALE: Record<Size, string> = { tiny: '38%', normal: '64%', giant: '100%' };
const COUNT: Record<string, number> = { few: 2, some: 4, lots: 9 };

function Many({ src, value }: { src: string; value: string }) {
  const n = COUNT[value] ?? 3;
  return (
    <span className="grid h-full w-full place-content-center gap-0.5" style={{ gridTemplateColumns: `repeat(${n > 4 ? 3 : 2}, minmax(0, 1.35rem))` }}>
      {Array.from({ length: n }, (_, i) => <Art key={i} src={src} />)}
    </span>
  );
}

function Drawing({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      <g fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">{children}</g>
    </svg>
  );
}

/** The picture on a tile, using the choices made so far. */
export function TileArt({ blank, value, game, picks }: { blank: BlankKey; value: string; game: Game; picks: Picks }) {
  const hero = (picks.hero ?? game.hero) as Hero;
  const colour = (picks.colour ?? game.colour) as Colour;
  const cape = (picks.cape ?? game.cape) as Game['cape'];
  switch (blank) {
    case 'hero':
      return <Art src={heroUrl(value as Hero, colour)} className="h-full" />;
    case 'colour':
      return (
        <span
          className="h-[78%] w-[78%] rounded-full border-[3.5px] border-ink"
          style={{
            background: value === 'rainbow'
              ? 'linear-gradient(#ff5a52 0 17%, #ff9330 17% 33%, #ffcb2e 33% 50%, #35ce82 50% 67%, #3bb2ff 67% 83%, #a06bff 83%)'
              : PAINT[value as Colour].base,
          }}
        />
      );
    case 'size':
      return <Art src={heroUrl(hero, colour, cape)} className="self-end" style={{ height: SCALE[value as Size] }} />;
    case 'cape':
      return <Art src={capeUrl(value as Colour)} className="h-full" />;
    case 'power':
      return <Drawing><Power value={value} /></Drawing>;
    case 'item':
      return <Art src={itemUrl(value as Item)} className="h-full" />;
    case 'amount':
      return <Many src={itemUrl((picks.item ?? game.item) as Item)} value={value} />;
    case 'place':
      return <Art src={placeUrl(value as Place, (picks.time ?? 'day') as Time)} className="h-full w-full rounded-lg object-cover object-bottom" />;
    case 'time':
      return <Art src={placeUrl((picks.place ?? 'city') as Place, value as Time)} className="h-full w-full rounded-lg object-cover" />;
    case 'baddie':
      return <Art src={baddieUrl(value as Baddie)} className="h-full" />;
    case 'baddieAmount':
      return <Many src={baddieUrl((picks.baddie ?? 'ghost') as Baddie)} value={value} />;
    case 'hitRule':
      if (value === 'points') return <Drawing><Star /><path d="M62 78h26" strokeWidth="10" /></Drawing>;
      if (value === 'dizzy') return <Drawing><path d="M50 50c0-8 12-8 12 2s-24 14-26-4 24-28 38-14 8 44-22 46S8 60 16 34" stroke="#6C34D6" strokeWidth="7" /></Drawing>;
      return (
        <span className="flex h-full w-full items-end justify-center gap-1">
          <Art src={heroUrl(hero, colour, cape)} className="h-[90%] min-w-0 object-contain object-bottom" />
          <Art src={heroUrl(hero, colour, cape)} className="h-[38%] min-w-0 object-contain object-bottom" />
        </span>
      );
    case 'speed':
      return <Drawing><Speed value={value} /></Drawing>;
    case 'wayUp':
      return <Art src={heroUrl(hero, colour, cape)} className="h-full" style={{ rotate: value === 'down' ? '180deg' : undefined }} />;
    case 'party':
      return <Drawing><PartyArt value={value} /></Drawing>;
    default:
      return null;
  }
}

const Star = () => <path d="m42 14 10 22 24 3-18 16 5 24-21-12-21 12 5-24L8 39l24-3z" fill="#FFCB2E" />;

function Power({ value }: { value: string }) {
  if (value === 'speed') return <path d="M58 6 20 56h24l-8 38 44-54H54z" fill="#FFCB2E" />;
  if (value === 'magnet') {
    return (
      <>
        <path d="M18 14v34a32 32 0 0 0 64 0V14H60v34a10 10 0 0 1-20 0V14z" fill="#FF5A52" />
        <path d="M18 14h22v14H18zM60 14h22v14H60z" fill="#fff" />
      </>
    );
  }
  return (
    <>
      <circle cx="50" cy="50" r="43" fill="#BFEFFF" />
      <path d="M50 22 74 31v18c0 16-10 25-24 31-14-6-24-15-24-31V31z" fill="#3BB2FF" />
      <path d="M50 36v29M37 49h26" stroke="#fff" strokeWidth="7" />
    </>
  );
}

function Speed({ value }: { value: string }) {
  const turn = { slow: -62, medium: 0, fast: 62 }[value] ?? 0;
  const paint = { slow: '#4FD694', medium: '#FFCB2E', fast: '#FF6F61' }[value];
  return (
    <>
      <path d="M12 70a38 38 0 0 1 76 0z" fill={paint} />
      <path d="M50 70V42" strokeWidth="7" transform={`rotate(${turn} 50 70)`} />
      <circle cx="50" cy="70" r="6" fill={INK} />
    </>
  );
}

function PartyArt({ value }: { value: string }) {
  if (value === 'balloons') {
    return (
      <>
        <path d="M34 56c4 14 8 22 16 36M66 48c-4 16-8 28-16 44" />
        <ellipse cx="33" cy="36" rx="19" ry="22" fill="#FF6F61" />
        <ellipse cx="67" cy="30" rx="19" ry="22" fill="#4CB9F5" />
      </>
    );
  }
  if (value === 'fireworks') {
    return (
      <>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((turn, i) => (
          <g key={turn} transform={`rotate(${turn} 50 50)`}>
            <path d="M50 34V20" stroke={i % 2 ? '#FF6F61' : '#D99B00'} strokeWidth="7" />
            <circle cx="50" cy="8" r="4" fill={i % 2 ? '#FFCB2E' : '#FF93CC'} strokeWidth="3" />
          </g>
        ))}
        <circle cx="50" cy="50" r="7" fill="#FFCB2E" />
      </>
    );
  }
  return (
    <>
      <path d="M16 90 38 42l24 24z" fill="#FFCB2E" />
      {[[52, 30, '#FF6F61'], [70, 18, '#4FD694'], [66, 44, '#4CB9F5'], [84, 36, '#FF93CC'], [40, 16, '#B08BFF'], [84, 62, '#FFCB2E']].map(([x, y, fill]) => (
        <rect key={`${x}`} x={x} y={y} width="11" height="11" rx="2" fill={fill as string} strokeWidth="3.500" transform={`rotate(${Number(x) * 3} ${x} ${y})`} />
      ))}
    </>
  );
}
