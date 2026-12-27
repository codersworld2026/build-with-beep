'use client';

import Link, { useLinkStatus } from 'next/link';
import type { ComponentProps, CSSProperties } from 'react';
import { useFormStatus } from 'react-dom';
import { sparks } from '@/lib/client/party';
import { sounds } from '@/lib/client/sound';

const TONES = {
  sun: 'var(--color-sun)',
  leaf: 'var(--color-leaf)',
  bubble: 'var(--color-bubble)',
  sky: 'var(--color-sky)',
  grape: 'var(--color-grape)',
  tang: 'var(--color-tang)',
  tomato: 'var(--color-tomato)',
  paper: '#ffffff',
};

type Look = {
  tone?: keyof typeof TONES;
  size?: 'small' | 'normal' | 'big' | 'round';
  /** The one thing to press next. It breathes, so it is easy to spot. */
  next?: boolean;
};

const SIZES = { small: 'btn-small', normal: '', big: 'btn-big', round: 'btn-round' };

function dress({ tone = 'sun', size = 'normal', next }: Look, className?: string, style?: CSSProperties) {
  return {
    className: ['btn', SIZES[size], next ? 'btn-next' : '', className ?? ''].filter(Boolean).join(' '),
    style: { '--tone': TONES[tone], ...style } as CSSProperties,
  };
}

function cheer(from: Element) {
  sounds.press();
  sparks(from);
}

export function FunButton({ tone, size, next, className, style, onClick, disabled, type = 'button', ...rest }: ComponentProps<'button'> & Look) {
  /* A second tap must not send the same thing twice. */
  const { pending } = useFormStatus();
  return (
    <button
      type={type}
      disabled={disabled || (type === 'submit' && pending)}
      {...rest}
      {...dress({ tone, size, next }, className, style)}
      onClick={(event) => {
        cheer(event.currentTarget);
        onClick?.(event);
      }}
    />
  );
}

/** Three dots that show a press has worked, if the next page is slow to come. */
function OnItsWay() {
  const { pending } = useLinkStatus();
  return pending && <span className="on-its-way" aria-hidden="true"><i /><i /><i /></span>;
}

export function FunLink({ tone, size, next, className, style, onClick, children, ...rest }: ComponentProps<typeof Link> & Look) {
  return (
    <Link
      {...rest}
      {...dress({ tone, size, next }, className, style)}
      onClick={(event) => {
        cheer(event.currentTarget);
        onClick?.(event);
      }}
    >
      {children}
      <OnItsWay />
    </Link>
  );
}
