'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Art } from '@/components/ui/Art';
import { FunButton } from '@/components/ui/FunButton';
import type { Pupil } from '@/lib/data/classes';
import { heroUrl } from '@/lib/game/art';

/** The cards, over the whole page, ready to print. Only the cards themselves go on the paper. */
export function CardSheet({ name, cards, onDone }: { name: string; cards: Pupil[]; onDone: () => void }) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const page = document.documentElement;
    page.setAttribute('data-cards', '');
    title.current?.focus();
    return () => page.removeAttribute('data-cards');
  }, []);
  return createPortal(
    <div role="dialog" aria-modal="true" aria-labelledby="cards-title" className="card-sheet">
      <div className="card-sheet-top mx-auto grid max-w-4xl gap-3 px-5 py-6">
        <h1 id="cards-title" ref={title} tabIndex={-1} className="heading text-3xl outline-none sm:text-4xl">{cards.length === 1 ? `A card for ${cards[0].nickname}` : `${cards.length} cards for ${name}`}</h1>
        <p className="max-w-prose text-lg">Print these, cut them out and give one to each child.</p>
        <div className="flex flex-wrap gap-3">
          <FunButton onClick={() => window.print()}>Print the cards</FunButton>
          <FunButton tone="paper" onClick={onDone}>Done</FunButton>
        </div>
      </div>
      <ul className="card-sheet-cards mx-auto grid max-w-4xl gap-4 px-5 pb-10 sm:grid-cols-2">
        {cards.map((card) => (
          <li key={card.id} className="kid-card">
            <div className="flex items-center gap-3">
              <Art src={heroUrl(card.buddy, card.buddyColour)} className="w-14 shrink-0" />
              <div className="min-w-0">
                <h2 className="heading text-2xl [overflow-wrap:anywhere]">{card.nickname}</h2>
                <p className="text-sm">Build with Beep, {name}</p>
              </div>
            </div>
            <ol className="mt-3 grid list-decimal gap-1.5 pl-5">
              <li>Go to <strong className="[overflow-wrap:anywhere]">{window.location.host}</strong></li>
              <li>Press <strong>I&rsquo;m a kid</strong></li>
              <li>Type your code:</li>
            </ol>
            <p className="kid-code mt-2">{card.code}</p>
            <p className="mt-2 text-sm">This code is just for you. Keep it secret!</p>
          </li>
        ))}
      </ul>
    </div>,
    document.body,
  );
}
