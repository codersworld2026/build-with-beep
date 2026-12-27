'use client';

import { useEffect, useEffectEvent, useState } from 'react';
import { Beep } from '@/components/Beep';
import { Sticker } from '@/components/Sticker';
import { FunButton, FunLink } from '@/components/ui/FunButton';
import { AgainIcon, ArrowIcon, HomeIcon } from '@/components/ui/icons';
import { celebrate } from '@/lib/client/party';
import { send } from '@/lib/client/progress';
import { sounds } from '@/lib/client/sound';
import { hush, speak } from '@/lib/client/speak';
import type { Game } from '@/lib/game/options';
import type { Lesson } from '@/lib/lessons';
import { getLesson } from '@/lib/lessons';

type Saved = 'saving' | 'saved' | 'failed';

/** The reward: the sticker is stuck down only once it has really been saved. */
export function StickerWon({ lesson, game, changed, sticker, younger }: {
  lesson: Lesson;
  game: Game;
  changed: (keyof Game)[];
  /** The sticker already earned, when this is a replay. */
  sticker: Game | null;
  younger: boolean;
}) {
  const [saved, setSaved] = useState<Saved>('saving');
  const [tries, setTries] = useState(1);
  const again = sticker !== null;
  const next = again ? undefined : getLesson(lesson.number + 1);

  const save = useEffectEvent(() => send({ type: 'finish', lesson: lesson.number, game, changed }));
  const onReply = useEffectEvent((ok: boolean) => {
    setSaved(ok ? 'saved' : 'failed');
    if (!ok) return;
    sounds.sticker();
    window.setTimeout(() => celebrate(lesson.number === 6 ? 'fireworks' : 'confetti'), 500);
    if (younger) speak(again ? 'Your game is updated!' : `You earned the ${lesson.sticker} sticker! ${lesson.learned}`);
  });

  useEffect(() => {
    let here = true;
    void save().then((reply) => {
      if (here) onReply(reply.ok);
    });
    return () => {
      here = false;
      hush();
    };
  }, [tries]);

  const tryAgain = useEffectEvent(() => {
    setSaved('saving');
    setTries((n) => n + 1);
  });
  useEffect(() => {
    if (saved !== 'failed') return;
    window.addEventListener('online', tryAgain);
    return () => window.removeEventListener('online', tryAgain);
  }, [saved]);

  if (saved === 'failed') {
    return (
      <div className="card mx-auto flex max-w-md flex-col items-center gap-4 p-6 text-center">
        <Beep mood="oops" className="w-28" />
        <p className="text-lg font-semibold">Your sticker didn&rsquo;t save. Check your internet, then try again.</p>
        <FunButton next onClick={() => { setSaved('saving'); setTries((n) => n + 1); }}>
          <AgainIcon /> Try again
        </FunButton>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-5 text-center short:grid short:max-w-3xl short:grid-cols-[auto_1fr] short:justify-items-center short:gap-x-10 short:gap-y-2">
      <h2 className="sticker-text text-4xl sm:text-6xl short:col-start-2 short:text-4xl">{again ? 'Game updated!' : lesson.number === 6 ? 'You built a game!' : 'New sticker!'}</h2>
      <div className="relative aspect-square w-56 max-w-full sm:w-64 short:row-span-4 short:row-start-1 short:w-56">
        <span className="absolute inset-[4%] rounded-full border-[4px] border-dashed border-ink bg-white/40" />
        {saved === 'saved' && <Sticker lesson={lesson.number} game={sticker ?? game} className="slap w-full" />}
      </div>
      <p className="heading text-3xl">{lesson.sticker}</p>
      <div className="card px-5 py-4 short:py-2">
        <p className="font-semibold text-ink-soft">What you learned</p>
        <p className="text-xl font-semibold text-balance">{lesson.learned}</p>
      </div>
      {/* The next mission is locked until this one is saved, so its button waits for that. */}
      <div className="flex min-h-20 w-full flex-wrap items-center justify-center gap-x-4 gap-y-5">
        {saved === 'saved' && (
          <>
            {next ? (
              <FunLink href={`/workshop/mission/${next.number}`} size="big" next>Next mission <ArrowIcon /></FunLink>
            ) : (
              <FunLink href="/workshop/game" size="big" next>Play my game <ArrowIcon /></FunLink>
            )}
            <FunLink href="/workshop" tone="paper"><HomeIcon /> My workshop</FunLink>
          </>
        )}
      </div>
    </div>
  );
}
