'use client';

import Link from 'next/link';
import { useState } from 'react';
import { FunButton } from '@/components/ui/FunButton';
import { useForm } from '@/lib/client/form';
import type { FormState } from './actions';
import { signInParent, signUp } from './actions';

const EMPTY: FormState = { problem: '' };

/** Two doors: make an account, or come back to one. */
export function ParentDoor({ beenBefore }: { /** Someone has signed in on this device before. */ beenBefore: boolean }) {
  const [door, setDoor] = useState<'new' | 'back'>(beenBefore ? 'back' : 'new');
  return (
    <div className="panel p-5 sm:p-7">
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border-2 border-ink bg-mist p-1.5" role="group" aria-label="Choose one">
        {([['new', "I'm new here"], ['back', 'I have an account']] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={door === id}
            onClick={() => setDoor(id)}
            className={`min-h-12 rounded-xl px-2 font-semibold transition-colors ${door === id ? 'bg-ink text-white' : 'hover:bg-white'}`}
          >
            {label}
          </button>
        ))}
      </div>
      {door === 'new' ? <NewAccount /> : <SignIn />}
    </div>
  );
}

function Problem({ state }: { state: FormState }) {
  return <p role="alert" className={state.problem ? 'rounded-xl border-2 border-ink bg-tomato/25 px-4 py-2.5 font-semibold' : 'hidden'}>{state.problem}</p>;
}

function NewAccount() {
  const { form, state, pending } = useForm(signUp, EMPTY);
  return (
    <form {...form} className="mt-5 grid gap-4">
      <label className="grid gap-1 font-semibold">
        Your first name
        <input name="parentName" className="field font-normal" autoComplete="given-name" maxLength={60} required />
      </label>
      <label className="grid gap-1 font-semibold">
        Your email
        <input name="email" type="email" className="field font-normal" autoComplete="email" required />
      </label>
      <label className="grid gap-1 font-semibold">
        Choose a password
        <input name="password" type="password" className="field font-normal" autoComplete="new-password" minLength={8} aria-describedby="password-hint" required />
        <span id="password-hint" className="text-sm font-normal text-ink-soft">At least 8 characters.</span>
      </label>
      <label className="flex items-start gap-3">
        <input name="consent" type="checkbox" value="yes" className="mt-1 h-6 w-6 shrink-0 accent-ink" required />
        <span>
          I am the parent or guardian, and I give permission for my child to use Build with Beep. I have read <Link href="/privacy" className="link">what we keep</Link>.
        </span>
      </label>
      <Problem state={state} />
      <FunButton type="submit" tone="leaf" disabled={pending}>{pending ? 'One moment…' : 'Create my account'}</FunButton>
    </form>
  );
}

function SignIn() {
  const { form, state, pending } = useForm(signInParent, EMPTY);
  return (
    <form {...form} className="mt-5 grid gap-4">
      <label className="grid gap-1 font-semibold">
        Your email
        <input name="email" type="email" className="field font-normal" autoComplete="email" required />
      </label>
      <label className="grid gap-1 font-semibold">
        Your password
        <input name="password" type="password" className="field font-normal" autoComplete="current-password" required />
      </label>
      <Problem state={state} />
      <FunButton type="submit" tone="leaf" disabled={pending}>{pending ? 'One moment…' : 'Sign in'}</FunButton>
      <details>
        <summary className="min-h-11 cursor-pointer py-2 font-semibold">Forgotten your password?</summary>
        <p className="pb-1">Ask the teacher who invited you. They can send you a link to choose a new one. Your child&rsquo;s game and stickers are safe.</p>
      </details>
    </form>
  );
}
