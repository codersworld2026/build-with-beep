'use client';

import { FunButton } from '@/components/ui/FunButton';
import { useForm } from '@/lib/client/form';
import { chooseNewPasscode } from '../../actions';

export function NewPasscodeForm({ token }: { token: string }) {
  const { form, state, pending } = useForm(chooseNewPasscode.bind(null, token), { problem: '' });
  return (
    <form {...form} className="grid gap-4">
      <label className="grid gap-1 font-semibold">
        Your new passcode
        <input name="next" type="password" className="field font-normal" autoComplete="new-password" minLength={10} aria-describedby="passcode-hint" required />
        <span id="passcode-hint" className="text-sm font-normal text-ink-soft">At least 10 characters.</span>
      </label>
      <p role="alert" className={state.problem ? 'rounded-xl border-2 border-ink bg-tomato/25 px-4 py-2.5 font-semibold' : 'hidden'}>{state.problem}</p>
      <FunButton type="submit" tone="leaf" disabled={pending}>{pending ? 'One moment…' : 'Save and sign in'}</FunButton>
    </form>
  );
}
