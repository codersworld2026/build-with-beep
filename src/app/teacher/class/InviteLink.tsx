'use client';

import { useState, useSyncExternalStore } from 'react';
import { FunButton } from '@/components/ui/FunButton';

const never = () => () => undefined;

/** The page parents need, ready to paste into a message. */
export function InviteLink() {
  const link = useSyncExternalStore(never, () => `${window.location.origin}/parents`, () => '/parents');
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <code className="min-w-0 rounded-xl border-2 border-line bg-mist px-3 py-2 font-body [overflow-wrap:anywhere]">{link}</code>
      <FunButton
        size="small"
        tone="sky"
        onClick={() => {
          navigator.clipboard?.writeText(link).then(() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
          }, () => undefined);
        }}
      >
        <span role="status">{copied ? 'Copied!' : 'Copy the link'}</span>
      </FunButton>
    </div>
  );
}
