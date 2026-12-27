'use client';

import { useState } from 'react';
import { Beep } from '@/components/Beep';
import { GamePicture } from '@/components/game/GamePicture';
import { sparks } from '@/lib/client/party';
import { sounds } from '@/lib/client/sound';
import type { Colour, Game, Hero, Place } from '@/lib/game/options';
import { HERO_NAME, PLACE_NAME, START_GAME } from '@/lib/game/options';

const HEROES: Hero[] = ['dragon', 'cat', 'unicorn', 'alien', 'dino', 'frog', 'bunny', 'robot'];
const COLOURS: Colour[] = ['purple', 'rainbow', 'pink', 'green', 'red', 'yellow', 'blue', 'orange'];
const CAPES: Colour[] = ['red', 'blue', 'yellow', 'pink', 'green', 'purple', 'rainbow'];
const PLACES: Place[] = ['space', 'ocean', 'candy', 'jungle', 'city', 'snow'];

const after = <T,>(list: T[], now: T) => list[(list.indexOf(now) + 1) % list.length];

/** The whole idea of the site in one toy: change a word, and the game changes. */
export function TapASentence() {
  const [game, setGame] = useState<Game>({ ...START_GAME, hero: 'dragon', colour: 'purple', size: 'giant', cape: 'red', place: 'space', time: 'night', item: 'star' });
  const [taps, setTaps] = useState(0);

  const word = (label: string, tone: string, change: () => Game) => (
    <button
      type="button"
      className="rounded-2xl border-[3.5px] border-ink px-3 pb-1 transition-transform hover:-rotate-3 hover:scale-105 active:scale-95"
      style={{ background: tone, boxShadow: '0 4px 0 var(--color-ink)' }}
      onClick={(event) => {
        sounds.pick(taps);
        sparks(event.currentTarget, 7);
        setTaps(taps + 1);
        setGame(change());
      }}
    >
      {label}
    </button>
  );

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="relative mx-auto w-[74%] sm:w-[70%]">
        <div key={taps} className={`card overflow-hidden ${taps ? 'pop-in' : ''}`}>
          <GamePicture game={game} />
        </div>
        <Beep mood={taps ? 'cheer' : 'happy'} className="bob absolute -bottom-5 -left-[27%] w-[46%]" />
      </div>
      <p className="card relative mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-3 px-4 pb-5 pt-4 font-display text-2xl sm:text-[1.7rem]">
        Make a
        {word(game.colour, 'var(--color-bubble)', () => ({ ...game, colour: after(COLOURS, game.colour) }))}
        {word(HERO_NAME[game.hero], 'var(--color-sun)', () => ({ ...game, hero: after(HEROES, game.hero) }))}
        with a
        {word(`${game.cape} cape`, 'var(--color-tang)', () => ({ ...game, cape: after(CAPES, game.cape as Colour) }))}
        in
        {word(PLACE_NAME[game.place], 'var(--color-leaf)', () => ({ ...game, place: after(PLACES, game.place as Place) }))}
      </p>
      <p className="mt-4 text-center font-semibold">Tap the coloured words and see what Beep makes.</p>
    </div>
  );
}
