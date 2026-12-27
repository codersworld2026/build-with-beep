'use client';

import { Art } from '@/components/ui/Art';
import { heroUrl } from '@/lib/game/art';
import type { Colour, Hero } from '@/lib/game/options';

/** A child's buddy. The browser draws it, so a page that keeps itself up to date never fetches the same picture twice. */
export function Buddy({ hero, colour, className }: { hero: Hero; colour: Colour; className?: string }) {
  return <Art src={heroUrl(hero, colour)} className={className} />;
}
