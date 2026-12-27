'use client';

import { useEffect, useRef, useState } from 'react';
import { FunButton } from '@/components/ui/FunButton';

/**
 * Opens the payment service's own form inside our page, so nobody is sent away.
 * It leaves its own cookies, so nothing is loaded from it until a grown-up presses the button.
 */
export function CoffeeForm({ frame, service }: { frame: string; service: string }) {
  const [open, setOpen] = useState(false);
  const form = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    if (open) form.current?.focus();
  }, [open]);

  if (!open) {
    return (
      <>
        <FunButton size="big" tone="bubble" next onClick={() => setOpen(true)}>Buy me a coffee</FunButton>
        <p className="text-base text-ink-soft">The form opens right here. It comes from {service}, which uses its own cookies.</p>
      </>
    );
  }
  return (
    <div className="grid w-full max-w-md gap-3 max-sm:w-[calc(100%+2.25rem)]">
      <iframe
        ref={form}
        src={frame}
        title={`Buy me a coffee, a form from ${service}`}
        allow="payment; publickey-credentials-get"
        className="h-[46rem] w-full rounded-2xl border-2 border-ink bg-white"
      />
      <p className="text-base text-ink-soft">Can&rsquo;t see the form? Load this page again, or try another browser.</p>
    </div>
  );
}
