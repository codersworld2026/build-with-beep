'use client';

import { useRouter } from 'next/navigation';
import { useOffline } from 'next/offline';
import { useEffect } from 'react';

/** Reloads the numbers on the page every so often, while someone is looking at it. */
export function KeepFresh({ seconds }: { seconds: number }) {
  const router = useRouter();
  const offline = useOffline();
  useEffect(() => {
    if (offline) return;
    const reload = () => {
      if (!document.hidden) router.refresh();
    };
    const timer = window.setInterval(reload, seconds * 1000);
    document.addEventListener('visibilitychange', reload);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', reload);
    };
  }, [router, seconds, offline]);
  return null;
}
