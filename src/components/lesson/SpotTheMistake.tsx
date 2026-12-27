'use client';

import { useEffect, useRef, useState } from 'react';
import { Art } from '@/components/ui/Art';
import { FunButton } from '@/components/ui/FunButton';
import { ArrowIcon } from '@/components/ui/icons';
import { sounds } from '@/lib/client/sound';
import { speak } from '@/lib/client/speak';
import { heroUrl } from '@/lib/game/art';
import type { Game } from '@/lib/game/options';
import { Says } from './Says';
import { TileArt } from './TileArt';

const CHOICES = [
  { id: 'fast', label: 'It is too fast', wrong: true },
  { id: 'colour', label: 'My hero is the wrong colour', wrong: false },
  { id: 'flip', label: 'My hero is upside down', wrong: true },
  { id: 'gone', label: 'My hero is gone', wrong: false },
];

/** Mission 5, ages 7 to 10: find the two things Beep got wrong. */
export function SpotTheMistake({ game, onDone }: { game: Game; onDone: () => void }) {
  const [found, setFound] = useState<string[]>([]);
  const [miss, setMiss] = useState<string | null>(null);
  const allFound = found.length === 2;
  const fix = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (allFound) fix.current?.scrollIntoView({ block: 'nearest' });
  }, [allFound]);
  const words = allFound
    ? 'You found both! Sorry, boss. Even robots make mistakes.'
    : miss
      ? 'Hmm, that bit is fine. Look again!'
      : found.length === 1
        ? 'Yes, well spotted! There is one more.'
        : 'Uh oh. What went wrong? Tap the 2 mistakes.';

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <Says words={words} mood={allFound ? 'happy' : 'oops'} aloud />
      <div className="tiles [--columns:2] [--least:8rem] sm:[--columns:4]">
        {CHOICES.map((choice) => (
          <button
            key={choice.id}
            type="button"
            className={`tile ${miss === choice.id ? 'wobble' : ''}`}
            aria-pressed={found.includes(choice.id)}
            disabled={allFound}
            onClick={() => {
              if (choice.wrong) {
                if (!found.includes(choice.id)) setFound([...found, choice.id]);
                setMiss(null);
                sounds.tada();
              } else {
                setMiss(choice.id);
                sounds.wrong();
              }
              speak(choice.label);
            }}
          >
            <span className="flex h-20 w-full items-center justify-center sm:h-24">
              {choice.id === 'fast' && <TileArt blank="speed" value="fast" game={game} picks={{}} />}
              {choice.id === 'flip' && <TileArt blank="wayUp" value="down" game={game} picks={{}} />}
              {choice.id === 'colour' && <Art src={heroUrl(game.hero, game.colour === 'green' ? 'pink' : 'green', game.cape)} className="h-full" />}
              {choice.id === 'gone' && <span className="h-16 w-16 rounded-full border-4 border-dashed border-ink-soft" />}
            </span>
            {choice.label}
          </button>
        ))}
      </div>
      {allFound && (
        <div ref={fix} className="flex justify-center pb-4">
          <FunButton size="big" next onClick={onDone}>Fix it! <ArrowIcon /></FunButton>
        </div>
      )}
    </div>
  );
}
