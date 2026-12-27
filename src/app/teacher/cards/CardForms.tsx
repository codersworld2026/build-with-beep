'use client';

import { useState } from 'react';
import { FunButton } from '@/components/ui/FunButton';
import { useForm } from '@/lib/client/form';
import type { Pupil } from '@/lib/data/classes';
import type { AddState } from './actions';
import { addToClass, makeClass, newCode, removeForGood } from './actions';
import { CardSheet } from './CardSheet';

function Problem({ words }: { words: string }) {
  return <p role="alert" className={words ? 'rounded-xl border-2 border-ink bg-tomato/25 px-4 py-2 font-semibold' : 'hidden'}>{words}</p>;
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
  const { form, state, pending } = useForm<AddState>(makeClass, { problem: '' });
  return (
    <form {...form} className="grid justify-items-start gap-4">
      <label className="grid w-full max-w-sm gap-1 font-semibold">
        A name for the class
        <input name="name" className="field font-normal" maxLength={40} placeholder="Tuesday club" autoComplete="off" required />
      </label>
      <Children />
      <Problem words={state.problem} />
      <FunButton type="submit" tone="leaf" disabled={pending}>{pending ? 'Making codes…' : 'Make their codes'}</FunButton>
    </form>
  );
}

/** Adding children brings back an empty form, ready for the next ones. */
export function MoreChildren({ classId }: { classId: string }) {
  const [added, setAdded] = useState({ round: 0, count: 0 });
  return (
    <div className="grid gap-4">
      <p role="status" className={added.count ? 'rounded-xl border-2 border-ink bg-leaf/30 px-4 py-2 font-semibold' : 'hidden'}>
        {added.count === 1 ? 'Added 1 child. Their code is' : `Added ${added.count} children. Their codes are`} in the list above.
      </p>
      <MoreForm key={added.round} classId={classId} onAdded={(count) => setAdded(({ round }) => ({ round: round + 1, count }))} />
    </div>
  );
}

function MoreForm({ classId, onAdded }: { classId: string; onAdded: (count: number) => void }) {
  const { form, state, pending } = useForm<AddState>(async (before, answers) => {
    const next = await addToClass(classId, before, answers);
    if (next.added) onAdded(next.added);
    return next;
  }, { problem: '' });
  return (
    <form {...form} className="grid justify-items-start gap-4">
      <Children />
      <Problem words={state.problem} />
      <FunButton type="submit" tone="leaf" disabled={pending}>{pending ? 'Making codes…' : 'Make their codes'}</FunButton>
    </form>
  );
}

export function NewCode({ kidId, nickname }: { kidId: string; nickname: string }) {
  const { form, state, pending } = useForm<{ problem: string; done?: boolean }>(newCode.bind(null, kidId), { problem: '' });
  return (
    <form {...form} className="grid justify-items-start gap-3">
      <p role="status" className={state.done ? 'font-semibold' : 'hidden'}>Done. {nickname}&rsquo;s old code has stopped working.</p>
      <Problem words={state.problem} />
      <FunButton type="submit" size="small" tone="paper" disabled={pending}>{pending ? 'One moment…' : 'Make a new code'}</FunButton>
    </form>
  );
}

export function PrintCards({ name, pupils }: { name: string; pupils: Pupil[] }) {
  const [open, setOpen] = useState(false);
  const ready = pupils.filter((pupil) => pupil.code);
  if (ready.length === 0) return null;
  return (
    <>
      <FunButton size="small" tone="sky" onClick={() => setOpen(true)}>{pupils.length === 1 ? 'Print a card' : 'Print cards'}</FunButton>
      {open && <CardSheet name={name} cards={ready} onDone={() => setOpen(false)} />}
    </>
  );
}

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
