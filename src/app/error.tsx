'use client';

import { Beep } from '@/components/Beep';
import { FunButton, FunLink } from '@/components/ui/FunButton';

export default function ErrorPage({ retry }: { retry: () => void }) {
  /* Loading the whole page again also mends one that was open while the website was updated. */
  const again = () => (navigator.onLine ? window.location.reload() : retry());
  return (
    <main className="board flex flex-col items-center justify-center gap-6 px-5 py-10 text-center short:gap-3 short:py-4">
      <Beep mood="oops" className="bob w-36 short:w-20" />
      <h1 className="sticker-text text-5xl sm:text-6xl short:text-4xl">Oops, my fault!</h1>
      <p className="card max-w-md px-6 py-4 text-balance text-lg font-semibold">Something went wrong while I was opening this page. Your stickers are safe.</p>
      <div className="flex flex-wrap justify-center gap-4">
        <FunButton size="big" next onClick={again}>Try again</FunButton>
        <FunLink href="/" size="big" tone="paper">Take me home</FunLink>
      </div>
    </main>
  );
}
