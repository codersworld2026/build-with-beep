'use client';

import { useEffect, useRef, useState } from 'react';
import { GamePicture } from '@/components/game/GamePicture';
import { FunButton } from '@/components/ui/FunButton';
import { ArrowIcon, CheckIcon, DiceIcon, PencilIcon } from '@/components/ui/icons';
import type { Broken, BuildResult } from '@/lib/beep/build';
import { sparks } from '@/lib/client/party';
import { sounds } from '@/lib/client/sound';
import type { Game } from '@/lib/game/options';
import { Says } from './Says';

const WORKING = 1700;

/** Beep gets to work, then shows what it made and what it had to guess. */
export function Built({ game, broken, said, result, younger, onChange, onLove }: {
  game: Game;
  broken: Broken;
  said: string;
  /** Only the older missions show what was understood and what was guessed. */
  result: BuildResult | null;
  younger: boolean;
  onChange: () => void;
  onLove: () => void;
}) {
  const [done, setDone] = useState(false);
  const picture = useRef<HTMLDivElement>(null);

  useEffect(() => {
    sounds.build();
    const timer = window.setTimeout(() => {
      setDone(true);
      sounds.tada();
    }, WORKING);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (done && picture.current) sparks(picture.current, 14);
  }, [done]);

  if (!done) {
    return (
      <div className="flex w-full max-w-xl flex-col items-center gap-6 pt-6 text-center">
        <Says words="On it! Building…" mood="think" aloud={false} big />
        <p className="card max-w-full px-5 py-3 text-lg font-semibold text-pretty [overflow-wrap:anywhere]">“{said}”</p>
      </div>
    );
  }

  const stillWrong = [
    broken.speed ? 'Everything is still super fast.' : '',
    broken.wayUp ? 'Your hero is still upside down.' : '',
  ].filter(Boolean);
  const words = stillWrong.length > 0
    ? 'I only fix what you tell me about. Something is still wrong!'
    : younger
      ? 'Ta-da! Is that what you had in your head?'
      : result && result.guessed.length > 0
        ? 'Done! You left some things out, so I had to guess.'
        : 'Done! You told me everything I needed.';

  return (
    <div className="mx-auto grid w-full max-w-4xl items-center gap-6 md:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] md:gap-10">
      <div className="pop-in mx-auto w-full max-w-[13.5rem] md:max-w-none" ref={picture}>
        <div className="card overflow-hidden"><GamePicture game={game} broken={broken} /></div>
      </div>
      <div className="flex flex-col gap-5">
        <Says words={words} mood={stillWrong.length > 0 ? 'oops' : 'cheer'} aloud={younger} />
        {result && (
          <div className="card grid gap-4 p-5 sm:grid-cols-2">
            <section>
              <h2 className="heading flex items-center gap-2 text-xl"><span className="rounded-full bg-leaf p-1"><CheckIcon /></span> You told me</h2>
              <ul className="mt-2 grid gap-1">
                {result.got.map((row) => <li key={row.label}>{row.label}: <strong>{row.value}</strong></li>)}
              </ul>
            </section>
            {(result.guessed.length > 0 || stillWrong.length > 0) && (
              <section>
                <h2 className="heading flex items-center gap-2 text-xl">
                  <span className="rounded-full bg-sun p-1"><DiceIcon /></span> {stillWrong.length > 0 ? 'Not fixed yet' : 'I guessed'}
                </h2>
                <ul className="mt-2 grid gap-1">
                  {stillWrong.length > 0
                    ? stillWrong.map((line) => <li key={line}>{line}</li>)
                    : result.guessed.map((row) => <li key={row.label}>{row.label}: <strong>{row.value}</strong></li>)}
                </ul>
              </section>
            )}
            {result.notes.map((note) => <p key={note} className="rounded-xl bg-mist px-3 py-2 sm:col-span-2">{note}</p>)}
          </div>
        )}
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-5 md:justify-start">
          {stillWrong.length === 0 && (
            <FunButton size="big" next onClick={onLove}>{younger ? 'Love it!' : 'Play it!'} <ArrowIcon /></FunButton>
          )}
          <FunButton tone={stillWrong.length > 0 ? 'sun' : 'paper'} next={stillWrong.length > 0} onClick={onChange}>
            <PencilIcon /> {stillWrong.length > 0 ? 'Tell Beep again' : 'Change it'}
          </FunButton>
        </div>
      </div>
    </div>
  );
}
