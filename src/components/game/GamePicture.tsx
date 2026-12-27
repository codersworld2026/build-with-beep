import { Art } from '@/components/ui/Art';
import { baddieUrl, heroUrl, itemUrl, placeUrl } from '@/lib/game/art';
import type { Broken } from '@/lib/beep/build';
import type { Game } from '@/lib/game/options';
import { heroPhrase, placePhrase } from '@/lib/game/options';

const HERO_WIDTH = { tiny: 18.3, normal: 26.7, giant: 37.2 };
const ITEM_WIDTH = { tiny: 8.5, normal: 12.5, giant: 18 };
const HOW_MANY = { few: 2, some: 4, lots: 8 };
const BADDIES = { few: 1, some: 2, lots: 3 };

/* Hand-placed so that nothing overlaps the hero. [left %, top %, tilt] */
const ITEM_SPOTS = [[24, 22, -12], [66, 34, 10], [44, 9, 6], [82, 14, -8], [10, 44, 14], [54, 50, -10], [86, 56, 12], [30, 60, 8]];
const BADDIE_SPOTS = [[74, 66], [8, 24], [50, 26]];

/** A still picture of the child's game, drawn the same way the game draws it. */
export function GamePicture({ game, broken, className = '' }: { game: Game; broken?: Broken; className?: string }) {
  const heroWidth = HERO_WIDTH[game.size];
  const itemWidth = ITEM_WIDTH[game.itemSize];
  const upsideDown = broken?.wayUp || game.upsideDown;
  return (
    <div role="img" aria-label={`Your game: ${heroPhrase(game)} in ${placePhrase(game)}`} className={`relative aspect-[3/4] overflow-hidden ${className}`}>
      <Art src={placeUrl(game.place, game.time)} className="absolute inset-0 h-full w-full" />
      {ITEM_SPOTS.slice(0, HOW_MANY[game.amount]).map(([left, top, tilt]) => (
        <Art key={`${left}-${top}`} src={itemUrl(game.item)} className="absolute" style={{ left: `${left - itemWidth / 2}%`, top: `${top}%`, width: `${itemWidth}%`, rotate: `${tilt}deg` }} />
      ))}
      {game.baddie !== 'none' &&
        BADDIE_SPOTS.slice(0, BADDIES[game.baddieAmount]).map(([left, top]) => (
          <Art key={`${left}-${top}`} src={baddieUrl(game.baddie as Exclude<Game['baddie'], 'none'>)} className="absolute" style={{ left: `${left}%`, top: `${top}%`, width: '15%' }} />
        ))}
      <Art
        src={heroUrl(game.hero, game.colour, game.cape, game.power)}
        className="absolute left-1/2 -translate-x-1/2"
        style={{ width: `${heroWidth}%`, bottom: '5%', rotate: upsideDown ? '180deg' : undefined }}
      />
    </div>
  );
}
