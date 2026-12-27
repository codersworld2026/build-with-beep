'use client';

import { FunButton } from '@/components/ui/FunButton';
import { useForm } from '@/lib/client/form';
import { signInTeacher } from './actions';

export function PasscodeForm() {
  const { form, state, pending } = useForm(signInTeacher, { problem: '' });
  return (
    <form {...form} className="panel grid gap-4 p-6 sm:p-7">
      <h1 className="heading text-3xl">Teacher sign-in</h1>
      <label className="grid gap-1 font-semibold">
        Your passcode
        <input name="passcode" type="password" className="field font-normal" autoComplete="current-password" required />
      </label>
      <p role="alert" className={state.problem ? 'rounded-xl border-2 border-ink bg-tomato/25 px-4 py-2.5 font-semibold' : 'hidden'}>{state.problem}</p>
      <FunButton type="submit" disabled={pending}>{pending ? 'One moment…' : 'See my class'}</FunButton>
      <details>
        <summary className="min-h-11 cursor-pointer py-2 font-semibold">Forgotten your passcode?</summary>
        <div className="grid gap-2 pb-1">
          <p>You can set a new one in Vercel, where this website lives:</p>
          <ol className="grid list-decimal gap-1.5 pl-6">
            <li>Open the project, then <strong>Settings</strong>, then <strong>Environment Variables</strong>.</li>
            <li>Change <strong>TEACHER_PASSCODE</strong> to a new one, with at least 10 characters.</li>
            <li>Open <strong>Deployments</strong> and choose <strong>Redeploy</strong> on the newest one.</li>
          </ol>
          <p>Are you a parent? <a href="/parents" className="link">Sign in here</a> instead.</p>
        </div>
      </details>
    </form>
  );
}
