import type { Metadata } from 'next';
import { Beep } from '@/components/Beep';
import { FunLink } from '@/components/ui/FunButton';

export const metadata: Metadata = { title: 'Nothing here' };

export default function NotFound() {
  return (
    <main className="board flex flex-col items-center justify-center gap-6 px-5 py-10 text-center short:gap-3 short:py-4">
      <Beep mood="oops" className="bob w-36 short:w-20" />
      <h1 className="sticker-text text-5xl sm:text-6xl short:text-4xl">Nothing here!</h1>
      <p className="card max-w-md px-6 py-4 text-balance text-lg font-semibold">I looked everywhere, but I can&rsquo;t find that page.</p>
      <FunLink href="/" size="big" next>Take me home</FunLink>
    </main>
  );
}
