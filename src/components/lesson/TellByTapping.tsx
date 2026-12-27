'use client';

import { useEffect, useRef, useState } from 'react';
import { FunButton } from '@/components/ui/FunButton';
import type { Picks } from '@/lib/beep/build';
import { titleHero } from '@/lib/beep/build';
import { sounds } from '@/lib/client/sound';
import { speak } from '@/lib/client/speak';
import type { Game } from '@/lib/game/options';
import type { BlankKey, Lesson } from '@/lib/lessons';
import { Says } from './Says';
import { TileArt } from './TileArt';

/** How many tiles go side by side, for each number of choices. */
const COLUMNS: Record<number, string> = { 2: '[--columns:2] max-w-sm', 8: '[--columns:4] [--least:3.75rem]', 9: '[--columns:3] sm:[--columns:5]' };

/** Says the whole sentence, once every gap is filled. */
export function sayPicks(lesson: Lesson, picks: Picks, game: Game): string {
  const labelOf = (key: BlankKey) => {
    const blank = lesson.younger.blanks.find((b) => b.key === key);
    const choice = blank?.choices.find((c) => c.value === picks[key]);
    return choice?.says ?? choice?.label ?? '';
  };
  return lesson.younger.sentence
    .map((part) => (typeof part === 'string' ? part : 'gap' in part ? labelOf(part.gap) : titleHero(game)))
    .join(' ')
    .replace(/ \./g, '.');
}

/** Ages 7 to 10: build a sentence for Beep by tapping pictures. */
export function TellByTapping({ lesson, game, picks, onPick, onDone }: {
  lesson: Lesson;
  game: Game;
  picks: Picks;
  onPick: (picks: Picks) => void;
  onDone: () => void;
}) {
  const { blanks, sentence } = lesson.younger;
  const [open, setOpen] = useState<BlankKey | null>(() => blanks.find((blank) => !picks[blank.key])?.key ?? null);
  const blank = blanks.find((b) => b.key === open);
  const ready = blanks.every((b) => picks[b.key]);

  const tiles = useRef<HTMLDivElement>(null);
  const arrived = useRef(false);
  useEffect(() => {
    /* So the Tab key goes straight to the new pictures. */
    if (arrived.current) tiles.current?.focus({ preventScroll: true });
    arrived.current = true;
  }, [open]);

  const choose = (key: BlankKey, value: string, label: string, index: number) => {
    const next = { ...picks, [key]: value };
    sounds.pick(index);
    speak(label);
    onPick(next);
    setOpen(blanks.find((b) => !next[b.key])?.key ?? null);
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <Says words={blank ? blank.ask : 'Ready? Tap the big button and I will build it!'} mood={blank ? 'talk' : 'cheer'} aloud />

      <div className="card px-4 py-4 sm:px-6" aria-label="Your sentence for Beep">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-2.5 font-display text-2xl sm:text-3xl">
          {sentence.map((part, i) => {
            /* A full stop belongs to the gap before it, so it never starts a new line. */
            if (typeof part === 'string') return <span key={i}>{part.replace(/^\.\s*/, '')}</span>;
            if ('heroName' in part) return <span key={i}>{titleHero(game)}</span>;
            const chosen = blanks.find((b) => b.key === part.gap)?.choices.find((choice) => choice.value === picks[part.gap]);
            const isOpen = open === part.gap;
            const after = sentence[i + 1];
            return (
              <span key={i} className="inline-flex items-end gap-0.5">
                <button
                  type="button"
                  onClick={() => {
                    sounds.press();
                    setOpen(part.gap);
                  }}
                  className={`min-h-12 min-w-20 rounded-2xl border-[3px] px-3 pb-1 transition-transform hover:-rotate-2 ${
                    chosen ? 'border-ink bg-sun' : isOpen ? 'border-dashed border-ink bg-mist' : 'border-dashed border-ink-soft bg-white'
                  }`}
                  aria-label={chosen ? `${chosen.says ?? chosen.label}. Tap to change it` : 'Empty. Tap to choose'}
                >
                  {chosen ? <span className="pop-in inline-block">{chosen.says ?? chosen.label}</span> : '?'}
                </button>
                {typeof after === 'string' && after.startsWith('.') && <span>.</span>}
              </span>
            );
          })}
        </p>
      </div>

      {blank ? (
        <div key={blank.key} ref={tiles} tabIndex={-1} role="group" aria-label={blank.ask} className={`tiles slide-up mx-auto w-full ${COLUMNS[blank.choices.length] ?? '[--columns:3]'}`}>
          {blank.choices.map((choice, i) => {
            const words = blank.key === 'titleStart' || blank.key === 'titleEnd';
            return (
              <button key={choice.value} type="button" className="tile" aria-pressed={picks[blank.key] === choice.value} onClick={() => choose(blank.key, choice.value, choice.label, i)}>
                {words ? (
                  <span className="py-3 font-display text-xl sm:text-2xl">{choice.label}</span>
                ) : (
                  <>
                    <span className={`flex w-full items-center justify-center ${blank.choices.length > 6 ? 'h-14 sm:h-20 short:h-14' : 'h-20 sm:h-28 short:h-16'}`}>
                      <TileArt blank={blank.key} value={choice.value} game={game} picks={picks} />
                    </span>
                    {choice.label}
                  </>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        ready && (
          <div ref={tiles} tabIndex={-1} role="group" className="flex justify-center pt-2">
            <FunButton size="big" next onClick={onDone}>Build it!</FunButton>
          </div>
        )
      )}
    </div>
  );
}
