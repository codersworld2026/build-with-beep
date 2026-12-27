import { Art } from '@/components/ui/Art';
import { FunLink } from '@/components/ui/FunButton';
import { donatePlace } from '@/lib/donate';
import { itemUrl } from '@/lib/game/art';

/** Lets grown-ups know they can donate. Only for their pages: children must never be asked for money. */
export function DonatePanel({ className = '' }: { className?: string }) {
  const place = donatePlace();
  if (!place) return null;
  return (
    <section className={`flex flex-wrap items-center gap-x-5 gap-y-4 rounded-2xl border-2 border-ink bg-bubble/25 px-5 py-5 sm:px-7 ${className}`}>
      <Art src={itemUrl('heart')} className="w-14 shrink-0" />
      <div className="min-w-0 grow basis-[min(100%,15rem)]">
        <h2 className="heading text-2xl">Do you like Build with Beep?</h2>
        <p className="mt-1">It&rsquo;s free for every family. If you&rsquo;d like to say thank you, you can give a little money.</p>
      </div>
      {/* "_top" loads the page afresh. Only that page may show the payment form: see next.config.ts. */}
      <FunLink href="/donate" target="_top" prefetch={false} tone="bubble">{place.frame ? 'Buy me a coffee' : 'Donate'}</FunLink>
    </section>
  );
}
