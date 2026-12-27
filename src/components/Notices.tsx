'use client';

import { useOffline } from 'next/offline';
import { useSyncExternalStore } from 'react';

const never = () => () => undefined;

/**
 * Says what is wrong when a page can't do its job. Without the internet, Next.js
 * waits and tries again by itself (see next.config.ts), so nobody has to start again.
 */
export function Notices() {
  const offline = useOffline();
  const cookies = useSyncExternalStore(never, () => navigator.cookieEnabled, () => true);
  const words = offline
    ? 'No internet just now. This page will carry on when it’s back.'
    : cookies ? null : 'This website needs cookies to remember who you are. Please switch them on in your browser’s settings.';
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 top-2 z-50 flex justify-center px-3">
      {words && <p className="slide-up max-w-md rounded-2xl border-[3px] border-ink bg-white px-5 py-2 text-center font-semibold text-balance">{words}</p>}
    </div>
  );
}
