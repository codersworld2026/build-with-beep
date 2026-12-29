import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CoffeeForm } from '@/components/grownups/CoffeeForm';
import { GrownUpHeader } from '@/components/grownups/GrownUpHeader';
import { Art } from '@/components/ui/Art';
import { FunLink } from '@/components/ui/FunButton';
import { donatePlace } from '@/lib/donate';
import { itemUrl } from '@/lib/game/art';

export const metadata: Metadata = { title: 'Donate' };

export default function DonatePage() {
  const place = donatePlace();
  if (!place) notFound();
  return (
    <div className="quiet">
      <GrownUpHeader><Link href="/parents" className="inline-flex min-h-11 items-center hover:underline">Parents</Link></GrownUpHeader>
      <main className="mx-auto grid max-w-2xl grid-cols-1 gap-7 px-5 py-8 text-lg sm:py-12">
        <div className="panel grid justify-items-center gap-5 p-6 text-center sm:p-10">
          <Art src={itemUrl('heart')} className="bob w-24" />
          <h1 className="heading text-4xl sm:text-5xl">Thank you for being here</h1>
          <p className="max-w-md text-pretty">I hope Build with Beep makes your family smile. If you&rsquo;d ever like to share a coffee, that&rsquo;s very kind. If not, enjoying it is plenty.</p>
          {place.frame ? (
            <CoffeeForm frame={place.frame} service={place.service} />
          ) : (
            <>
              <FunLink href={place.link} target="_blank" rel="noopener noreferrer" size="big" tone="bubble" next>Donate</FunLink>
              <p className="text-base text-ink-soft">This opens {place.service} in a new tab.</p>
            </>
          )}
        </div>
        <section>
          <h2 className="heading text-2xl">Good to know</h2>
          <ul className="mt-3 grid list-disc gap-1.5 pl-6">
            <li>This page is for grown-ups. If you are a child, please leave it to them.</li>
            <li>A coffee is a gift to the teacher who runs Build with Beep.</li>
            <li>It changes nothing for your child. All six missions are free either way.</li>
            <li>{place.service} takes the payment, so we never see your card details.</li>
            <li>Build with Beep is not a charity, so Gift Aid can&rsquo;t be added.</li>
          </ul>
        </section>
      </main>
    </div>
  );
}
