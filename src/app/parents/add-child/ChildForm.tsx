'use client';

import type { ReactNode } from 'react';
import { useState } from 'react';
import { SecretPictures } from '@/components/grownups/SecretPictures';
import { Art } from '@/components/ui/Art';
import { FunButton } from '@/components/ui/FunButton';
import { useForm } from '@/lib/client/form';
import { sounds } from '@/lib/client/sound';
import { heroUrl, PAINT } from '@/lib/game/art';
import type { AgeGroup, Colour, Hero } from '@/lib/game/options';
import { COLOURS, HERO_NAME, HEROES } from '@/lib/game/options';
import { addChild } from '../actions';

const AGES: { value: AgeGroup; title: string; words: string }[] = [
  { value: '7-10', title: '7 to 10', words: 'They tap pictures to tell Beep what to build. Beep reads everything aloud.' },
  { value: '11-15', title: '11 to 15', words: 'They type their own prompts, and Beep shows what it had to guess.' },
];

const RAINBOW = 'linear-gradient(#ff5a52 0 17%, #ff9330 17% 33%, #ffcb2e 33% 50%, #35ce82 50% 67%, #3bb2ff 67% 83%, #a06bff 83%)';

function Part({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0 border-t-2 border-line pt-6 first:border-0 first:pt-0">
      <legend className="contents"><span className="heading text-2xl">{title}</span></legend>
      <p className="mb-3 mt-1 text-ink-soft">{hint}</p>
      {children}
    </fieldset>
  );
}

export function ChildForm() {
  const { form, state, pending } = useForm(addChild, { problem: '' });
  const [nickname, setNickname] = useState('');
  const [age, setAge] = useState<AgeGroup | null>(null);
  const [buddy, setBuddy] = useState<Hero>('cat');
  const [colour, setColour] = useState<Colour>('orange');
  const name = nickname.trim();

  return (
    <form {...form} className="panel grid grid-cols-1 gap-7 p-5 sm:p-8">
      <Part title="Nickname" hint="Something they like being called. Please don't use a full name.">
        <input name="nickname" className="field max-w-sm" aria-label="Nickname" maxLength={20} value={nickname} onChange={(event) => setNickname(event.target.value)} autoComplete="off" required />
      </Part>

      <Part title="Age" hint="Both groups build the same game. Only the way they talk to Beep changes.">
        <div className="grid gap-3 sm:grid-cols-2">
          {AGES.map((group) => (
            <label key={group.value} className={`cursor-pointer rounded-2xl border-[3px] border-ink p-4 transition-colors has-focus-visible:outline-4 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${age === group.value ? 'bg-sun' : 'bg-white hover:bg-mist'}`}>
              <input type="radio" name="ageGroup" value={group.value} className="sr-only" checked={age === group.value} onChange={() => { sounds.press(); setAge(group.value); }} required />
              <span className="heading block text-2xl">{group.title}</span>
              <span className="mt-1 block">{group.words}</span>
            </label>
          ))}
        </div>
      </Part>

      <Part title="Buddy" hint="The picture they look for when they sign in. Let them choose.">
        <input type="hidden" name="buddy" value={buddy} />
        <input type="hidden" name="buddyColour" value={colour} />
        <div className="tiles [--columns:4] [--least:3.5rem] sm:[--columns:8]">
          {HEROES.map((hero, i) => (
            <button key={hero} type="button" className="tile" aria-pressed={buddy === hero} onClick={() => { sounds.pick(i); setBuddy(hero); }}>
              <Art src={heroUrl(hero, colour)} className="h-14 min-w-0 object-contain" />
              <span className="text-sm">{HERO_NAME[hero]}</span>
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {COLOURS.map((c, i) => (
            <button
              key={c}
              type="button"
              aria-label={c}
              aria-pressed={colour === c}
              onClick={() => { sounds.pick(i); setColour(c); }}
              className={`h-11 w-11 rounded-full border-[3px] border-ink transition-transform hover:scale-110 ${colour === c ? 'outline-4 outline-offset-2 outline-ink' : ''}`}
              style={{ background: c === 'rainbow' ? RAINBOW : PAINT[c].base }}
            />
          ))}
        </div>
      </Part>

      <Part title="Three secret pictures" hint="Choose them together. Your child taps the same three, in the same order, to sign in.">
        <SecretPictures label="Three secret pictures" />
      </Part>

      <div className="grid justify-items-start gap-4 border-t-2 border-line pt-6">
        <p role="alert" className={state.problem ? 'rounded-xl border-2 border-ink bg-tomato/25 px-4 py-2.5 font-semibold' : 'hidden'}>{state.problem}</p>
        <FunButton type="submit" tone="leaf" disabled={pending}><span className="btn-name">{pending ? 'One moment…' : `Add ${name || 'my child'}`}</span></FunButton>
      </div>
    </form>
  );
}
