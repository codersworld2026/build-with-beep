'use client';

import { FunButton } from '@/components/ui/FunButton';
import { useForm } from '@/lib/client/form';
import { chooseNewPassword } from '../../actions';

export function NewPasswordForm({ token, email }: { token: string; email: string }) {
  const { form, state, pending } = useForm(chooseNewPassword.bind(null, token), { problem: '' });
  return (
    <form {...form} className="grid gap-4">
      <label className="grid gap-1 font-semibold">
        Your email
        <input name="email" type="email" value={email} readOnly className="field bg-mist font-normal" autoComplete="username" />
      </label>
      <label className="grid gap-1 font-semibold">
        Your new password
        <input name="password" type="password" className="field font-normal" autoComplete="new-password" minLength={8} aria-describedby="password-hint" required />
        <span id="password-hint" className="text-sm font-normal text-ink-soft">At least 8 characters.</span>
      </label>
      <p role="alert" className={state.problem ? 'rounded-xl border-2 border-ink bg-tomato/25 px-4 py-2.5 font-semibold' : 'hidden'}>{state.problem}</p>
      <FunButton type="submit" tone="leaf" disabled={pending}>{pending ? 'One moment…' : 'Save and sign in'}</FunButton>
    </form>
  );
}
