'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useSyncExternalStore } from 'react';
import { Art } from '@/components/ui/Art';
import { FunButton } from '@/components/ui/FunButton';
import { SIGN_SEEN } from '@/lib/cookies';
import { itemUrl } from '@/lib/game/art';

const never = () => () => undefined;

function isNew(): boolean {
  try {
    return localStorage.getItem(SIGN_SEEN) === null;
  } catch {
    return true;
  }
}

/**
 * Tells people about cookies the first time they visit. It stays out of the workshop,
 * so it can't cover a child's game. The styles hide it until MARK_NEW_HERE has run.
 */
export function CookieSign() {
  const path = usePathname();
  const fresh = useSyncExternalStore(never, isNew, () => true);
  const [closed, setClosed] = useState(false);
  if (!fresh || closed || path.startsWith('/workshop')) return null;

  const close = () => {
    try {
      localStorage.setItem(SIGN_SEEN, 'yes');
    } catch {
      /* Private browsing: the sign comes back next time. */
    }
    setClosed(true);
  };
  return (
    <aside aria-label="Cookies" className="cookie-sign slide-up pointer-events-none fixed inset-x-0 bottom-0 z-40 justify-center px-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="card pointer-events-auto flex max-w-3xl flex-wrap items-center justify-end gap-x-4 gap-y-1 px-4 py-3 sm:flex-nowrap sm:px-5">
        <Art src={itemUrl('cookie')} className="w-10 shrink-0 sm:w-12" />
        <p className="min-w-0 grow basis-[min(100%-3.5rem,18rem)] text-sm leading-snug sm:text-base">
          <strong>Beep uses cookies.</strong> Not the yummy kind! They remember who you are, so you stay signed in. No adverts and no spying.
        </p>
        <div className="flex shrink-0 items-center gap-4">
          <Link href="/privacy#cookies" className="link inline-flex min-h-11 items-center text-sm sm:text-base">See our cookies</Link>
          <FunButton size="small" tone="leaf" onClick={close}>OK!</FunButton>
        </div>
      </div>
    </aside>
  );
}
