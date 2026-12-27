'use client';

import { unstable_isUnrecognizedActionError as isOldPage, unstable_rethrow } from 'next/navigation';
import { useState, useTransition } from 'react';
import { Beep } from '@/components/Beep';
import { Art } from '@/components/ui/Art';
import { FunButton } from '@/components/ui/FunButton';
import { BackIcon } from '@/components/ui/icons';
import { useForm } from '@/lib/client/form';
import { sounds } from '@/lib/client/sound';
import type { Buddy } from '@/lib/data/families';
import { heroUrl, itemUrl } from '@/lib/game/art';
import type { Item } from '@/lib/game/options';
import { ITEM_NAME, ITEMS } from '@/lib/game/options';
import { enterFamilyCode, signInKid, switchFamily } from './actions';

export function FamilyCodeForm() {
  const { form, state, pending } = useForm(enterFamilyCode, { problem: '' });
  return (
    <form {...form} className="card mx-auto flex w-full max-w-md flex-col items-center gap-4 p-6 text-center">
      <Beep mood={state.problem ? 'oops' : 'happy'} className="-mt-24 w-32" />
      <h1 className="heading text-4xl">Hello!</h1>
      <label htmlFor="code" className="text-lg font-semibold">What&rsquo;s your code?</label>
      <input id="code" name="code" className="field text-center font-display text-2xl uppercase" placeholder="FROG-MOON-42" autoComplete="off" autoCapitalize="characters" spellCheck={false} required />
      <p className="font-semibold" role="alert">{state.problem}</p>
      <FunButton type="submit" size="big" next disabled={pending}>Let me in!</FunButton>
      <p>It&rsquo;s on your card. No code yet? Ask your grown-up to set one up at the <a className="link" href="/parents">parents&rsquo; page</a>.</p>
    </form>
  );
}

/** The family or class is new, or its last child has been removed. */
export function NobodyYet({ isClass }: { isClass: boolean }) {
  return (
    <div className="card mx-auto flex w-full max-w-md flex-col items-center gap-3 p-6 text-center">
      <Beep className="-mt-24 w-32" />
      <h1 className="heading text-4xl">Nobody here yet!</h1>
      <p className="text-lg">{isClass ? 'Ask your teacher to add you' : <>Ask your grown-up to <a className="link" href="/parents/add-child">add you</a></>}, then come back.</p>
      <OtherFamily />
    </div>
  );
}

export function BuddyPicker({ buddies }: { buddies: Buddy[] }) {
  const [who, setWho] = useState<Buddy | null>(buddies.length === 1 ? buddies[0] : null);
  const [chosen, setChosen] = useState<Item[]>([]);
  const [problem, setProblem] = useState('');
  const [pending, start] = useTransition();

  const tap = (item: Item, index: number) => {
    if (pending || !who || chosen.length === 3) return;
    sounds.pick(index);
    const next = [...chosen, item];
    setChosen(next);
    setProblem('');
    if (next.length < 3) return;
    start(async () => {
      let words = 'Oops, that was my fault. Try your 3 pictures again.';
      try {
        words = (await signInKid(who.id, next.join(','))).problem;
      } catch (error) {
        /* Opening the workshop arrives here too, and has to carry on. */
        unstable_rethrow(error);
        /* The website was updated while this page was open. */
        if (isOldPage(error)) window.location.reload();
      }
      sounds.wrong();
      setProblem(words);
      setChosen([]);
    });
  };

  if (!who) {
    return (
      <div className="mx-auto w-full max-w-3xl text-center">
        <h1 className="sticker-text text-5xl sm:text-6xl">Who&rsquo;s building?</h1>
        <ul className="mt-8 flex flex-wrap justify-center gap-5">
          {buddies.map((buddy) => (
            <li key={buddy.id}>
              <button type="button" className="tile w-40 px-4 pb-4 pt-5" onClick={() => { sounds.press(); setWho(buddy); }}>
                <Art src={heroUrl(buddy.buddy, buddy.buddyColour)} className="w-28" />
                <span className="heading max-w-full text-2xl [overflow-wrap:anywhere]">{buddy.nickname}</span>
              </button>
            </li>
          ))}
        </ul>
        <OtherFamily />
      </div>
    );
  }

  return (
    <div className="card mx-auto w-full max-w-md p-5 text-center sm:p-6">
      <div className="flex items-center justify-center gap-3">
        <Art src={heroUrl(who.buddy, who.buddyColour)} className={`w-20 ${problem ? 'wobble' : ''}`} />
        <div className="min-w-0 text-left">
          <h1 className="heading text-3xl [overflow-wrap:anywhere]">Hi {who.nickname}!</h1>
          <p className="text-lg font-semibold" role="status">{pending ? 'Opening the door…' : problem || 'Tap your 3 secret pictures.'}</p>
        </div>
      </div>
      <div className="my-4 flex justify-center gap-3" role="img" aria-label={`${chosen.length} of 3 chosen`}>
        {[0, 1, 2].map((i) => (
          <span key={i} className={`flex h-14 w-14 items-center justify-center rounded-2xl border-[3px] border-ink ${chosen[i] ? 'bg-sun' : 'border-dashed bg-mist'}`}>
            {chosen[i] && <Art src={itemUrl(chosen[i])} className="pop-in w-10" />}
          </span>
        ))}
      </div>
      <div className="tiles [--columns:3] [--least:4rem]">
        {ITEMS.map((item, i) => (
          <button key={item} type="button" className="tile items-center justify-center py-3" onClick={() => tap(item, i)} aria-label={ITEM_NAME[item][0]}>
            <Art src={itemUrl(item)} className="w-14" />
          </button>
        ))}
      </div>
      {buddies.length > 1 ? (
        <FunButton size="small" tone="paper" className="mt-5" onClick={() => { setWho(null); setChosen([]); setProblem(''); }}><BackIcon /> Not me</FunButton>
      ) : (
        <OtherFamily />
      )}
    </div>
  );
}

function OtherFamily() {
  return (
    <form action={switchFamily} className="mt-4">
      <button type="submit" className="link inline-flex min-h-11 items-center">Use a different code</button>
    </form>
  );
}
