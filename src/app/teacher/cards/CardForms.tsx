'use client';

import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { FunButton } from '@/components/ui/FunButton';
import { useForm } from '@/lib/client/form';
import type { CardState } from './actions';
import { addToClass, makeClass, remakeCards, removeForGood } from './actions';
import { CardSheet } from './CardSheet';

function Problem({ words }: { words: string }) {
  return <p role="alert" className={words ? 'rounded-xl border-2 border-ink bg-tomato/25 px-4 py-2 font-semibold' : 'hidden'}>{words}</p>;
}

type Maker = { action: (before: CardState, form: FormData) => Promise<CardState>; label: string; small?: boolean; children?: ReactNode; done?: (classId: string) => void };

/** A form that ends with cards to print. Pressing Done brings back an empty form. */
function CardMaker(props: Maker) {
  const [round, setRound] = useState(0);
  return <Round key={round} {...props} next={() => setRound(round + 1)} />;
}

function Round({ action, label, small, children, done, next }: Maker & { next: () => void }) {
  const { form, state, pending } = useForm<CardState>(action, { problem: '' });
  return (
    <form {...form} className="grid justify-items-start gap-4">
      {children}
      <Problem words={state.problem} />
      <FunButton type="submit" tone="leaf" size={small ? 'small' : 'normal'} disabled={pending}>{pending ? 'Making cards…' : label}</FunButton>
      {state.made && <CardSheet made={state.made} onDone={() => { done?.(state.made!.classId); next(); }} />}
    </form>
  );
}

function Children() {
  return (
    <>
      <label className="grid w-full gap-1 font-semibold">
        The children&rsquo;s nicknames
        <textarea name="nicknames" rows={7} className="field font-normal" placeholder={'Sam\nAisha\nLeo'} aria-describedby="names-hint" autoComplete="off" spellCheck={false} required />
        <span id="names-hint" className="text-sm font-normal text-ink-soft">One on each line, up to 40. First names or nicknames only, please. No surnames.</span>
      </label>
      <fieldset className="grid gap-2">
        <legend className="mb-1 font-semibold">How old are they?</legend>
        <div className="flex flex-wrap gap-x-6 gap-y-1">
          {[['7-10', '7 to 10: they tap'], ['11-15', '11 to 15: they type']].map(([value, words]) => (
            <label key={value} className="flex min-h-11 items-center gap-2.5"><input type="radio" name="ageGroup" value={value} className="h-5 w-5 accent-ink" required />{words}</label>
          ))}
        </div>
      </fieldset>
      <label className="flex items-start gap-3">
        <input name="permission" type="checkbox" value="yes" className="mt-1 h-6 w-6 shrink-0 accent-ink" required />
        <span>A parent or guardian of <strong>every</strong> child here has said yes to them using Build with Beep, and has been told <a href="/privacy" target="_blank" className="link">what we keep</a>.</span>
      </label>
    </>
  );
}

export function NewClass() {
  const router = useRouter();
  return (
    <CardMaker action={makeClass} label="Make the cards" done={(id) => router.push(`/teacher/cards/${id}`)}>
      <label className="grid w-full max-w-sm gap-1 font-semibold">
        A name for the class
        <input name="name" className="field font-normal" maxLength={40} placeholder="Tuesday club" autoComplete="off" required />
      </label>
      <Children />
    </CardMaker>
  );
}

export const MoreChildren = ({ classId }: { classId: string }) => <CardMaker action={addToClass.bind(null, classId)} label="Make their cards"><Children /></CardMaker>;

export const NewCards = ({ who, label }: { who: { classId: string } | { kidId: string }; label: string }) => <CardMaker action={remakeCards.bind(null, who)} label={label} small />;

export function RemoveForGood({ who, label }: { who: { classId: string } | { kidId: string }; label: string }) {
  const { form, state, pending } = useForm(removeForGood.bind(null, who), { problem: '' });
  return (
    <form {...form} className="grid justify-items-start gap-3">
      <label className="grid w-full max-w-sm gap-1 font-semibold">
        Your passcode
        <input name="passcode" type="password" className="field font-normal" autoComplete="current-password" required />
      </label>
      <Problem words={state.problem} />
      <FunButton type="submit" size="small" tone="tomato" disabled={pending}><span className="btn-name">{pending ? 'One moment…' : label}</span></FunButton>
    </form>
  );
}
