'use client';

import { useState } from 'react';
import { FunButton } from '@/components/ui/FunButton';
import type { Lesson } from '@/lib/lessons';
import { Says } from './Says';

const MAX = 300;

/** Ages 11 to 15: write a prompt. */
export function TellByTyping({ lesson, firstTry, problem, onSend }: {
  lesson: Lesson;
  firstTry: boolean;
  /** Set when Beep could not work out the last prompt. */
  problem: string | null;
  onSend: (prompt: string) => void;
}) {
  const [text, setText] = useState(firstTry && lesson.older.starter ? `${lesson.older.starter} ` : '');
  const empty = text.trim() === '' || text.trim() === lesson.older.starter;
  const brief = problem ?? (firstTry ? lesson.older.brief : 'What should I change? Just tell me the new bit. I remember the rest.');

  return (
    <form
      className="mx-auto flex w-full max-w-3xl flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (!empty) onSend(text.trim());
      }}
    >
      <Says words={brief} mood={problem ? 'oops' : 'talk'} aloud={false} />
      <div className="card p-4 sm:p-5">
        <label htmlFor="prompt" className="heading text-2xl">Your prompt</label>
        <textarea
          id="prompt"
          className="field mt-2 min-h-32 resize-none text-xl"
          maxLength={MAX}
          value={text}
          autoComplete="off"
          enterKeyHint="send"
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            /* Some languages use Enter to choose a word while it is still being typed. */
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          aria-describedby="prompt-safety"
        />
        <p id="prompt-safety" className="mt-1.5 text-sm text-ink-soft">Never tell an AI your full name, school or address.</p>
        <div className="mt-3 flex justify-end">
          <FunButton type="submit" next={!empty} disabled={empty}>Build it!</FunButton>
        </div>
      </div>
      <details className="card px-5 py-3" open={problem !== null || undefined}>
        <summary className="min-h-9 cursor-pointer font-semibold">Stuck? See some words I know</summary>
        <dl className="mt-2 grid gap-2 pb-1">
          {lesson.older.wordBank.map((bank) => (
            <div key={bank.label} className="sm:flex sm:gap-3">
              <dt className="shrink-0 font-semibold sm:w-32">{bank.label}</dt>
              <dd>{bank.words}</dd>
            </div>
          ))}
        </dl>
      </details>
    </form>
  );
}
