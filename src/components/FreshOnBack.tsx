'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/**
 * The Back button shows a page the way it was left, so a sticker won since then
 * would be missing. This asks the server for the page again.
 */
export function FreshOnBack() {
  const router = useRouter();
  useEffect(() => {
    let timer = 0;
    const back = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => router.refresh(), 0);
    };
    const shown = (event: PageTransitionEvent) => event.persisted && back();
    window.addEventListener('popstate', back);
    window.addEventListener('pageshow', shown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('popstate', back);
      window.removeEventListener('pageshow', shown);
    };
  }, [router]);
  return null;
}
