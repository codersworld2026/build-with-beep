'use client';

import type { ReactNode } from 'react';
import { useEffect } from 'react';
import type { Mood } from '@/components/Beep';
import { Beep } from '@/components/Beep';
import { SoundIcon } from '@/components/ui/icons';
import { hush, speak } from '@/lib/client/speak';

/** Beep and a speech bubble. Younger children hear it read aloud as well. */
export function Says({ words, mood = 'talk', aloud, big, children }: { words: string; mood?: Mood; aloud: boolean; big?: boolean; children?: ReactNode }) {
  useEffect(() => {
    if (aloud) speak(words);
    return hush;
  }, [words, aloud]);

  return (
    <div className="flex w-full items-start gap-4 sm:gap-5">
      <Beep mood={mood} className={`bob shrink-0 ${big ? 'w-28 max-w-[28vw] sm:w-40 short:w-28' : 'w-20 max-w-[22vw] sm:w-24 short:w-16'}`} />
      {/* The part that stays put is the one that tells a screen reader about new words. */}
      <div className={`min-w-0 flex-1 ${big ? 'sm:mt-4 short:mt-0' : ''}`} aria-live="polite">
        <div key={words} className="bubble slide-up">
          <p className={`font-semibold text-pretty ${big ? 'text-xl sm:text-2xl' : 'text-lg'}`}>{words}</p>
          {children}
          {mood !== 'think' && (
            <button type="button" onClick={() => speak(words)} className="mt-2 inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink">
              <SoundIcon /> Read it to me
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
