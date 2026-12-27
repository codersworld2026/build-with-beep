'use client';

import { useState } from 'react';
import { FunButton } from '@/components/ui/FunButton';
import { useForm } from '@/lib/client/form';
import type { PasswordLink } from './actions';
import { makePasswordLink } from './actions';

/** For a parent who forgot their password. Give it a child, or leave that out to ask for the parent's email. */
export function PasswordLinkForm({ kidId = null }: { kidId?: string | null }) {
  const { form, state, pending } = useForm<PasswordLink>(makePasswordLink.bind(null, kidId), { problem: '' });
  return (
    <div className="grid gap-4">
      <form {...form} className="grid justify-items-start gap-3">
        <p className="max-w-prose">Make a link and send it to the parent. It lets them choose a new password. It works once, for 24 hours.</p>
        {!kidId && (
          <label className="grid w-full max-w-sm gap-1 font-semibold">
            The parent&rsquo;s email
            <input name="email" type="email" className="field font-normal" autoComplete="off" required />
          </label>
        )}
        <p role="alert" className={state.problem ? 'rounded-xl border-2 border-ink bg-tomato/25 px-4 py-2 font-semibold' : 'hidden'}>{state.problem}</p>
        <FunButton type="submit" size="small" tone="sky" disabled={pending}>{pending ? 'One moment…' : 'Make a link'}</FunButton>
      </form>
      {state.link && <Ready key={state.link.path} link={state.link} />}
    </div>
  );
}

function Ready({ link: { parentName, email, path } }: { link: NonNullable<PasswordLink['link']> }) {
  const [copied, setCopied] = useState(false);
  const link = `${window.location.origin}${path}`;
  const message = `Hello ${parentName},\n\nHere is your link to choose a new password for Build with Beep. It works once, for 24 hours.\n\n${link}\n`;
  return (
    <div role="status" className="grid justify-items-start gap-3 rounded-2xl border-2 border-ink bg-leaf/30 px-4 py-4">
      <p>The link for <strong>{parentName}</strong> is ready. Only send it to <strong className="[overflow-wrap:anywhere]">{email}</strong>, because whoever opens it gets into their account.</p>
      <div className="flex flex-wrap gap-3">
        <FunButton size="small" onClick={() => void navigator.clipboard?.writeText(link).then(() => setCopied(true), () => undefined)}>{copied ? 'Copied!' : 'Copy the link'}</FunButton>
        <a href={`mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent('Your new password for Build with Beep')}&body=${encodeURIComponent(message)}`} className="link inline-flex min-h-11 items-center font-semibold">Write the email for me</a>
      </div>
      <label className="grid w-full gap-1 text-sm font-semibold">
        The link
        <input readOnly value={link} onFocus={(event) => event.currentTarget.select()} className="field font-normal" />
      </label>
    </div>
  );
}
