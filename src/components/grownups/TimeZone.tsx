'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { COOKIES } from '@/lib/cookies';

const { name, lasts } = COOKIES.zone;

/** Tells the server which time zone the reader is in, so "today" means their today. */
export function TimeZone({ used }: { used: string }) {
  const router = useRouter();
  useEffect(() => {
    const mine = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!mine || mine === used || document.cookie.includes(`${name}=${encodeURIComponent(mine)}`)) return;
    document.cookie = `${name}=${encodeURIComponent(mine)}; path=/; max-age=${lasts}; samesite=lax`;
    router.refresh();
  }, [router, used]);
  return null;
}
