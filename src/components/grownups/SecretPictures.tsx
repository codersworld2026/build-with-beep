'use client';

import { useState } from 'react';
import { Art } from '@/components/ui/Art';
import { sounds } from '@/lib/client/sound';
import { itemUrl } from '@/lib/game/art';
import type { Item } from '@/lib/game/options';
import { ITEM_NAME, ITEMS } from '@/lib/game/options';

/** Three pictures, tapped in order. This is a child's password. */
export function SecretPictures({ label }: { label: string }) {
  const [chosen, setChosen] = useState<Item[]>([]);
  const full = chosen.length === 3;
  return (
    <div role="group" aria-label={label}>
      <input type="hidden" name="pictures" value={chosen.join(',')} />
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2" role="status" aria-label={chosen.length ? `Chosen: ${chosen.map((item) => ITEM_NAME[item][0]).join(', ')}` : 'None chosen yet'}>
          {[0, 1, 2].map((i) => (
            <span key={i} className={`flex h-14 w-14 items-center justify-center rounded-2xl border-[3px] border-ink ${chosen[i] ? 'bg-sun' : 'border-dashed bg-mist font-display text-xl text-ink-soft'}`}>
              {chosen[i] ? <Art src={itemUrl(chosen[i])} className="pop-in w-10" /> : i + 1}
            </span>
          ))}
        </div>
        {chosen.length > 0 && <button type="button" className="link min-h-11" onClick={() => setChosen([])}>Start again</button>}
      </div>
      <div className="tiles mt-4 max-w-md [--columns:5] [--least:2.9rem] sm:max-w-none sm:[--columns:9]">
        {ITEMS.map((item, i) => (
          <button
            key={item}
            type="button"
            className="tile items-center justify-center py-2"
            disabled={full}
            aria-label={ITEM_NAME[item][0]}
            onClick={() => {
              sounds.pick(i);
              setChosen([...chosen, item]);
            }}
          >
            <Art src={itemUrl(item)} className={`w-10 ${full ? 'opacity-40' : ''}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
