'use client';

import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { Art } from '@/components/ui/Art';
import { FunButton } from '@/components/ui/FunButton';
import { AgainIcon, PlayIcon } from '@/components/ui/icons';
import type { Broken } from '@/lib/beep/build';
import { NOT_BROKEN } from '@/lib/beep/build';
import { celebrate } from '@/lib/client/party';
import { sounds } from '@/lib/client/sound';
import { itemUrl } from '@/lib/game/art';
import type { Hud } from '@/lib/game/engine';
import { Engine } from '@/lib/game/engine';
import type { Game } from '@/lib/game/options';
import { ITEM_NAME, POWER_DOES } from '@/lib/game/options';

type Phase = 'ready' | 'playing' | 'paused' | 'won' | 'lost';

type Props = {
  game: Game;
  broken?: Broken;
  goal: number | null;
  gentle: boolean;
  /** Ends the game by itself after this many seconds of play. Nobody can lose a game like that. */
  endAfter?: number;
  /** Where this child's best score is remembered on this device. */
  bestKey?: string;
  onDone?: () => void;
};

const startHud = (game: Game): Hud => ({ caught: 0, score: 0, lives: game.lives, level: 1 });

/** Arrow keys, or A and D, with caps lock on or off. */
function sideOf(key: string): 'left' | 'right' | null {
  const name = key.toLowerCase();
  if (name === 'arrowleft' || name === 'a') return 'left';
  return name === 'arrowright' || name === 'd' ? 'right' : null;
}

function readBest(key: string | undefined): number {
  if (!key || typeof window === 'undefined') return 0;
  try {
    return Number(localStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
}

export function GameStage({ game: built, broken = NOT_BROKEN, goal, gentle, endAfter, bestKey, onDone }: Props) {
  const game = useMemo(() => (endAfter ? { ...built, lives: 0 } : built), [built, endAfter]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>('ready');
  const [drawn, setDrawn] = useState<boolean | 'failed'>(false);
  const [hud, setHud] = useState<Hud>(() => startHud(game));
  const [best, setBest] = useState(0);

  const finished = useEffectEvent(() => onDone?.());
  const lost = useEffectEvent((score: number) => {
    const before = readBest(bestKey);
    setBest(Math.max(before, score));
    if (bestKey && score > before) {
      try {
        localStorage.setItem(bestKey, String(score));
      } catch {
        /* Private browsing: the best score lasts until the page closes. */
      }
    }
  });

  useEffect(() => {
    if (!canvas.current) return;
    let live = true;
    let timer = 0;
    let latest = startHud(game);
    const made = new Engine({
      canvas: canvas.current,
      game,
      broken,
      goal,
      gentle,
      calm: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      onHud: (next) => {
        latest = next;
        setHud(next);
      },
      onCatch: (count) => sounds.catch(count),
      onHit: () => sounds.hit(),
      onBlock: () => sounds.block(),
      onLevel: () => sounds.level(),
      onWin: () => {
        setPhase('won');
        sounds.tada();
        celebrate(game.party);
        timer = window.setTimeout(() => finished(), 2100);
      },
      onLose: () => {
        sounds.wrong();
        lost(latest.score);
        setPhase('lost');
      },
    });
    engine.current = made;
    made.prepare().then(() => true, () => 'failed' as const).then((result) => live && setDrawn(result));
    return () => {
      live = false;
      window.clearTimeout(timer);
      made.pause();
      engine.current = null;
    };
  }, [game, broken, goal, gentle, round]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const press = (event: KeyboardEvent) => {
      const side = sideOf(event.key);
      const down = event.type === 'keydown';
      /* Ctrl and D together is the browser's business, not the game's. */
      if (!side || (down && (event.ctrlKey || event.metaKey || event.altKey))) return;
      event.preventDefault();
      engine.current?.hold(side, down);
    };
    const away = () => {
      if (!document.hidden) return;
      engine.current?.pause();
      setPhase('paused');
    };
    window.addEventListener('keydown', press);
    window.addEventListener('keyup', press);
    document.addEventListener('visibilitychange', away);
    const end = endAfter
      ? window.setTimeout(() => {
          engine.current?.pause();
          finished();
        }, endAfter * 1000)
      : 0;
    return () => {
      window.removeEventListener('keydown', press);
      window.removeEventListener('keyup', press);
      document.removeEventListener('visibilitychange', away);
      window.clearTimeout(end);
    };
  }, [phase, endAfter]);

  const play = () => {
    setPhase('playing');
    engine.current?.start();
  };
  const again = () => {
    setHud(startHud(game));
    setDrawn(false);
    setRound((n) => n + 1);
    setPhase('ready');
  };
  const steer = (event: React.PointerEvent) => {
    const box = event.currentTarget.getBoundingClientRect();
    engine.current?.moveTo((event.clientX - box.left) / box.width);
  };

  /* Shows the "Oops, my fault!" page, which has a button to try again. */
  if (drawn === 'failed') throw new Error('The drawings for the game could not be loaded.');

  const things = ITEM_NAME[game.item][1];
  return (
    <div className="card game-stage relative mx-auto overflow-hidden">
      <canvas
        ref={canvas}
        className="block aspect-[3/4] w-full touch-none select-none"
        style={{ fontFamily: 'var(--font-bagel), system-ui' }}
        aria-label="The game. Move left and right with the arrow keys, or slide your finger."
        role="img"
        onPointerDown={steer}
        onPointerMove={steer}
      />

      {(phase === 'playing' || phase === 'won') && (
        <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex flex-wrap items-start justify-between gap-1.5 font-display text-lg">
          <p className="flex items-center gap-1.5 rounded-full border-[3px] border-ink bg-white px-2.5 py-0.5" role="status">
            <Art src={itemUrl(game.item)} alt={things} className="h-6 w-6" />
            {goal === null ? hud.caught : `${Math.min(hud.caught, goal)} / ${goal}`}
          </p>
          <div className="flex flex-wrap justify-end gap-1.5">
            {game.lives > 0 && (
              <p className="flex items-center gap-1 rounded-full border-[3px] border-ink bg-white px-2.5 py-0.5">
                <Art src={itemUrl('heart')} alt="Lives" className="h-5 w-5" />
                {hud.lives}
              </p>
            )}
            {game.levelEvery > 0 && <p className="rounded-full border-[3px] border-ink bg-white px-2.5 py-0.5">Level {hud.level}</p>}
            {game.points > 1 && <p className="rounded-full border-[3px] border-ink bg-sun px-2.5 py-0.5">{hud.score.toLocaleString('en-GB')}</p>}
          </div>
        </div>
      )}

      {phase !== 'playing' && phase !== 'won' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-ink/45 p-5 text-center short:gap-2.5 short:p-3">
          {phase === 'ready' && (
            <>
              {game.title && <p className="sticker-text max-w-full text-4xl short:text-2xl">{game.title}</p>}
              <p className="rounded-2xl border-[3px] border-ink bg-white px-4 py-2 font-semibold short:px-3 short:py-1 short:text-sm">
                {goal === null ? `Catch as many ${things} as you can!` : `Slide left and right. Catch ${goal} ${things}!`}
                {game.power !== 'none' && <span className="block">{POWER_DOES[game.power]}</span>}
              </p>
              <FunButton size="big" next onClick={play} disabled={!drawn}>
                <PlayIcon /> Play
              </FunButton>
            </>
          )}
          {phase === 'paused' && (
            <FunButton size="big" next onClick={play}>
              <PlayIcon /> Keep playing
            </FunButton>
          )}
          {phase === 'lost' && (
            <div className="pop-in card flex flex-col items-center gap-3 px-6 py-5">
              <p className="heading text-3xl">Out of lives!</p>
              <p className="text-lg">
                You caught {hud.caught} and scored <strong>{hud.score.toLocaleString('en-GB')}</strong>.
                {bestKey && <span className="block">Your best is {best.toLocaleString('en-GB')}.</span>}
              </p>
              <FunButton next onClick={again}>
                <AgainIcon /> Have another go
              </FunButton>
            </div>
          )}
        </div>
      )}
      {phase === 'won' && (
        <div className="pointer-events-none absolute inset-x-0 top-1/3 flex justify-center">
          <p className="sticker-text slap text-6xl">You did it!</p>
        </div>
      )}
    </div>
  );
}
