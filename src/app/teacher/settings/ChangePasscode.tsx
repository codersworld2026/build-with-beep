'use client';

import { FunButton } from '@/components/ui/FunButton';
import { useForm } from '@/lib/client/form';
import { newPasscode } from '../actions';

const BOXES = [['now', 'Your passcode now', 'current-password'], ['next', 'Your new passcode', 'new-password'], ['again', 'Your new passcode again', 'new-password']] as const;

export function ChangePasscode() {
  const { form, state, pending } = useForm<{ problem: string; done?: boolean }>(newPasscode, { problem: '' });
  if (state.done) return <p role="status" className="rounded-xl border-2 border-ink bg-leaf/30 px-4 py-2.5 font-semibold">Saved. Use your new passcode from now on. Any other device has been signed out.</p>;
  return (
    <form {...form} className="grid justify-items-start gap-3">
      {BOXES.map(([name, label, fill]) => (
        <label key={name} className="grid w-full max-w-sm gap-1 font-semibold">
          {label}
          <input name={name} type="password" className="field font-normal" autoComplete={fill} minLength={name === 'now' ? undefined : 10} aria-describedby={name === 'next' ? 'passcode-hint' : undefined} required />
          {name === 'next' && <span id="passcode-hint" className="text-sm font-normal text-ink-soft">At least 10 characters.</span>}
        </label>
      ))}
      <p role="alert" className={state.problem ? 'rounded-xl border-2 border-ink bg-tomato/25 px-4 py-2 font-semibold' : 'hidden'}>{state.problem}</p>
      <FunButton type="submit" disabled={pending}>{pending ? 'Saving…' : 'Save my new passcode'}</FunButton>
    </form>
  );
}
