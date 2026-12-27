import { Beep } from '@/components/Beep';
import { Art } from '@/components/ui/Art';
import { baddieUrl, heroUrl, INK, itemUrl, placeUrl } from '@/lib/game/art';
import type { Game } from '@/lib/game/options';
import { getLesson } from '@/lib/lessons';

const BUMPS = 16;

/** The wavy edge of a badge. */
const EDGE = (() => {
  let d = '';
  for (let i = 0; i <= 160; i++) {
    const angle = (i / 160) * Math.PI * 2;
    const r = 46 + Math.sin(angle * BUMPS) * 2.6;
    d += `${i ? 'L' : 'M'}${(50 + Math.cos(angle) * r).toFixed(2)} ${(50 + Math.sin(angle) * r).toFixed(2)}`;
  }
  return `${d}Z`;
})();

function Trophy() {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      <g stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M28 26H14c0 18 6 26 18 28M72 26h14c0 18-6 26-18 28" fill="none" strokeWidth="6" />
        <path d="M26 14h48v24c0 18-10 28-24 28S26 56 26 38z" fill="#FFCB2E" />
        <path d="M44 66h12v10H44zM32 76h36v12H32z" fill="#FF9F4A" />
        <path d="m50 26 4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#fff" strokeWidth="3.500" />
      </g>
    </svg>
  );
}

/**
 * A mission sticker. The picture is the thing the child made in that mission,
 * so no two sticker books look the same.
 */
export function Sticker({ lesson, game, className = '' }: { lesson: number; game: Game; className?: string }) {
  const mission = getLesson(lesson);
  if (!mission) return null;
  return (
    <div className={`die-cut relative aspect-square ${className}`} role="img" aria-label={`${mission.sticker} sticker`}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <path d={EDGE} fill={mission.board} stroke={INK} strokeWidth="3" />
        <circle cx="50" cy="50" r="36.500" fill="#fff" stroke={INK} strokeWidth="2.500" />
      </svg>
      <div className="absolute inset-[14%] flex items-center justify-center overflow-hidden rounded-full">
        {lesson === 1 && <Art src={heroUrl(game.hero, game.colour, game.cape)} className="w-[82%]" />}
        {lesson === 2 && <Art src={itemUrl(game.item)} className="w-[70%]" />}
        {lesson === 3 && <Art src={placeUrl(game.place, game.time)} className="mt-[-45%] w-full" />}
        {lesson === 4 && game.baddie !== 'none' && <Art src={baddieUrl(game.baddie)} className="w-[72%]" />}
        {lesson === 5 && <Beep mood="oops" className="w-[74%]" />}
        {lesson === 6 && <div className="w-[72%]"><Trophy /></div>}
      </div>
    </div>
  );
}
