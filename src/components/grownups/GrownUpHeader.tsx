import type { ReactNode } from 'react';
import { Logo } from '@/components/Logo';

export function GrownUpHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="border-b-2 border-ink bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5 sm:px-5">
        <Logo />
        <div className="flex flex-wrap items-center gap-x-4 font-semibold sm:gap-x-6">{children}</div>
      </div>
    </header>
  );
}
