/** Sends progress to the server. */
import { useEffect, useEffectEvent, useRef } from 'react';
import type { Told } from '../beep/build.ts';
import type { Game } from '../game/options.ts';

type Message =
  | { type: 'start'; lesson: number }
  | { type: 'time'; lesson: number; step: string; seconds: number }
  | { type: 'ask'; lesson: number; said: string; understood: boolean; got: Told[]; guessed: Told[] }
  | { type: 'finish'; lesson: number; game: Game; /** Every part of the game that is different from when the mission began. */ changed: (keyof Game)[] };

/** Says where in the world this device is, so the server can work out what day it is for this child. */
const pack = (message: Message) => JSON.stringify({ ...message, zone: Intl.DateTimeFormat().resolvedOptions().timeZone });

/** How long to wait for an answer before giving up, so a child is never left looking at nothing. */
const PATIENCE = 12_000;

export async function send(message: Message): Promise<{ ok: boolean; next?: number | null; allDone?: boolean }> {
  /* AbortSignal.timeout would be shorter, but an old iPad doesn't have it and could never save a sticker. */
  const giveUp = new AbortController();
  const timer = window.setTimeout(() => giveUp.abort(), PATIENCE);
  try {
    const response = await fetch('/api/progress', { method: 'POST', body: pack(message), headers: { 'content-type': 'application/json' }, keepalive: true, signal: giveUp.signal });
    /* Signed out: loading the page again sends them back to the front door. */
    if (response.status === 401) window.location.reload();
    return (await response.json()) as { ok: boolean };
  } catch {
    return { ok: false };
  } finally {
    window.clearTimeout(timer);
  }
}

const SEND_EVERY = 10;
const AWAY_AFTER = 75_000;

/**
 * Counts the seconds a child is really there: the page is on screen and they
 * have touched something in the last minute or so. Adds them up on the server
 * every ten seconds, and once more when they leave.
 */
export function useTimeSpent(lesson: number, step: string) {
  const counted = useRef(0);

  const flush = useEffectEvent((leaving: boolean, onStep: string) => {
    const seconds = counted.current;
    if (seconds < 1) return;
    counted.current = 0;
    const message: Message = { type: 'time', lesson, step: onStep, seconds };
    if (leaving && navigator.sendBeacon) navigator.sendBeacon('/api/progress', new Blob([pack(message)], { type: 'application/json' }));
    else void send(message);
  });

  useEffect(() => {
    let active = Date.now();
    const touch = () => {
      active = Date.now();
    };
    const timer = window.setInterval(() => {
      if (document.hidden || Date.now() - active > AWAY_AFTER) return;
      counted.current += 1;
      if (counted.current >= SEND_EVERY) flush(false, step);
    }, 1000);
    const leave = () => {
      if (document.hidden) flush(true, step);
    };
    const signs = ['pointerdown', 'pointermove', 'keydown'] as const;
    signs.forEach((sign) => window.addEventListener(sign, touch, { passive: true }));
    document.addEventListener('visibilitychange', leave);
    return () => {
      window.clearInterval(timer);
      signs.forEach((sign) => window.removeEventListener(sign, touch));
      document.removeEventListener('visibilitychange', leave);
      flush(true, step);
    };
  }, [step]);
}
