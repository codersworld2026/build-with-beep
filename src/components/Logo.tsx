import Link from 'next/link';
import { Beep } from './Beep';

export function Logo({ href = '/' }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex min-h-11 items-center gap-2 font-display text-xl leading-none sm:text-2xl">
      <Beep className="w-9" />
      Build with Beep
    </Link>
  );
}
