'use client';

import type { ComponentProps, ReactNode } from 'react';
import { SecretPictures } from '@/components/grownups/SecretPictures';
import { FunButton } from '@/components/ui/FunButton';
import { useForm } from '@/lib/client/form';
import type { FormState } from '../actions';
import { changeChildPictures, closeAccount, removeChild } from '../actions';

const EMPTY: FormState = { problem: '' };

function Reply({ state }: { state: FormState }) {
  const words = state.problem || state.done;
  return <p role="status" className={words ? `rounded-xl border-2 border-ink px-4 py-2 font-semibold ${state.problem ? 'bg-tomato/25' : 'bg-leaf/30'}` : 'hidden'}>{words}</p>;
}

function Delete({ form, state, pending, label, children }: { form: ComponentProps<'form'>; state: FormState; pending: boolean; label: string; children: ReactNode }) {
  return (
    <form {...form} className="grid justify-items-start gap-3">
      <p className="max-w-prose">{children}</p>
      <label className="grid w-full max-w-sm gap-1 font-semibold">
        Your password
        <input name="password" type="password" className="field font-normal" autoComplete="current-password" required />
      </label>
      <Reply state={state} />
      <FunButton type="submit" size="small" tone="tomato" disabled={pending}><span className="btn-name">{pending ? 'One moment…' : label}</span></FunButton>
    </form>
  );
}

/** New pictures for a child who forgot theirs, and removing a child. */
export function ChildSettings({ kidId, name }: { kidId: string; name: string }) {
  const pictures = useForm(changeChildPictures.bind(null, kidId), EMPTY);
  const remove = useForm(removeChild.bind(null, kidId), EMPTY);
  return (
    <details className="border-t-2 border-line pt-4">
      <summary className="min-h-11 cursor-pointer py-2 font-semibold">Settings for {name}</summary>
      <div className="grid gap-8 pb-2 pt-3">
        <form key={pictures.state.done ? 'saved' : 'open'} {...pictures.form} className="grid justify-items-start gap-4">
          <h3 className="heading text-xl">Choose new secret pictures</h3>
          <SecretPictures label={`New secret pictures for ${name}`} />
          <Reply state={pictures.state} />
          <FunButton type="submit" size="small" disabled={pictures.pending}>{pictures.pending ? 'Saving…' : 'Save new pictures'}</FunButton>
        </form>
        <div className="grid gap-2">
          <h3 className="heading text-xl">Remove {name}</h3>
          <Delete {...remove} label={`Remove ${name}`}>
            This deletes {name}&rsquo;s game, stickers and every report. It can&rsquo;t be undone.
          </Delete>
        </div>
      </div>
    </details>
  );
}

export function CloseAccount() {
  const close = useForm(closeAccount, EMPTY);
  return (
    <details className="mt-8">
      <summary className="min-h-11 cursor-pointer py-2 font-semibold text-ink-soft">Delete my account</summary>
      <div className="panel mt-2 p-5">
        <Delete {...close} label="Delete everything">
          This deletes your account, your children, their games and every report. It can&rsquo;t be undone.
        </Delete>
      </div>
    </details>
  );
}
