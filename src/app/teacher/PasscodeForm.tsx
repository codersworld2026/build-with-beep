'use client';

import { FunButton } from '@/components/ui/FunButton';
import { useForm } from '@/lib/client/form';
import { emailPasscodeLink, signInTeacher } from './actions';

export function PasscodeForm({ canEmail }: { canEmail: boolean }) {
  const { form, state, pending } = useForm(signInTeacher, { problem: '' });
  return (
    <div className="panel grid gap-2 p-6 sm:p-7">
      <form {...form} className="grid gap-4">
        <h1 className="heading text-3xl">Teacher sign-in</h1>
        <label className="grid gap-1 font-semibold">
          Your passcode
          <input name="passcode" type="password" className="field font-normal" autoComplete="current-password" required />
        </label>
        <p role="alert" className={state.problem ? 'rounded-xl border-2 border-ink bg-tomato/25 px-4 py-2.5 font-semibold' : 'hidden'}>{state.problem}</p>
        <FunButton type="submit" disabled={pending}>{pending ? 'One moment…' : 'See my class'}</FunButton>
      </form>
      <details>
        <summary className="min-h-11 cursor-pointer py-2 font-semibold">Forgotten your passcode?</summary>
        <div className="grid gap-3 pb-1">
          {canEmail ? <EmailMe /> : <p>Ask the person who looks after this website for a new one.</p>}
          <p>Are you a parent? <a href="/parents" className="link">Sign in here</a> instead.</p>
        </div>
      </details>
    </div>
  );
}

function EmailMe() {
  const { form, state, pending } = useForm<{ problem: string; done?: boolean }>(emailPasscodeLink, { problem: '' });
  if (state.done) return <p role="status" className="rounded-xl border-2 border-ink bg-leaf/30 px-4 py-2.5 font-semibold">Check your email. The link works once, for 30 minutes.</p>;
  return (
    <form {...form} className="grid justify-items-start gap-3">
      <FunButton type="submit" size="small" tone="sky" disabled={pending}>{pending ? 'Sending…' : 'Email me a link'}</FunButton>
      <p role="alert" className={state.problem ? 'rounded-xl border-2 border-ink bg-tomato/25 px-4 py-2 font-semibold' : 'hidden'}>{state.problem}</p>
    </form>
  );
}
