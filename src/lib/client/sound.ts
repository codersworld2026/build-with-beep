/** Sound effects, made on the spot so there are no files to load. */
import { useSyncExternalStore } from 'react';

let audio: AudioContext | null = null;
let quiet: boolean | null = null;
const listeners = new Set<() => void>();

export function isQuiet(): boolean {
  if (quiet === null) {
    try {
      quiet = localStorage.getItem('beep-quiet') === 'yes';
    } catch {
      quiet = false;
    }
  }
  return quiet;
}

export function setQuiet(value: boolean) {
  quiet = value;
  try {
    localStorage.setItem('beep-quiet', value ? 'yes' : 'no');
  } catch {
    /* Private browsing: the choice lasts until the page closes. */
  }
  if (value && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  listeners.forEach((listener) => listener());
}

export function useQuiet(): boolean {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    isQuiet,
    () => false,
  );
}

type Note = { hz: number; at?: number; length?: number; shape?: OscillatorType; volume?: number; slideTo?: number };

/** A sound is a treat. If a device can't make one, the button it came from still has to work. */
function play(notes: Note[]) {
  if (isQuiet() || typeof AudioContext === 'undefined') return;
  try {
    audio ??= new AudioContext();
    if (audio.state !== 'running') audio.resume().catch(() => undefined);
    playOn(audio, notes);
  } catch {
    audio = null;
  }
}

function playOn(audio: AudioContext, notes: Note[]) {
  const now = audio.currentTime;
  for (const { hz, at = 0, length = 0.14, shape = 'triangle', volume = 0.16, slideTo } of notes) {
    const voice = audio.createOscillator();
    const gain = audio.createGain();
    voice.type = shape;
    voice.frequency.setValueAtTime(hz, now + at);
    if (slideTo) voice.frequency.exponentialRampToValueAtTime(slideTo, now + at + length);
    gain.gain.setValueAtTime(0.0001, now + at);
    gain.gain.exponentialRampToValueAtTime(volume, now + at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + at + length);
    voice.connect(gain).connect(audio.destination);
    voice.start(now + at);
    voice.stop(now + at + length + 0.02);
  }
}

/* A happy five-note scale: any two of these sound good together. */
const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];
const note = (step: number) => SCALE[Math.abs(step) % SCALE.length];
let presses = 0;

export const sounds = {
  press: () => play([{ hz: note(presses++ % 5), length: 0.12, slideTo: note(presses % 5) * 1.5 }]),
  pick: (step: number) => play([{ hz: note(step), length: 0.16 }, { hz: note(step + 2), at: 0.05, length: 0.16 }]),
  catch: (step: number) => play([{ hz: note(step), length: 0.13, shape: 'square', volume: 0.06 }, { hz: note(step) * 2, at: 0.04, length: 0.12 }]),
  hit: () => play([{ hz: 240, slideTo: 90, length: 0.3, shape: 'sawtooth', volume: 0.09 }]),
  block: () => play([{ hz: 880, slideTo: 1760, length: 0.16 }, { hz: 440, at: 0.03, length: 0.2, shape: 'sine' }]),
  wrong: () => play([{ hz: 330, length: 0.14 }, { hz: 262, at: 0.12, length: 0.2 }]),
  build: () => play([0, 1, 2, 3, 4, 5].map((i) => ({ hz: i % 2 ? 420 : 300, at: i * 0.24, length: 0.07, shape: 'square' as const, volume: 0.05 }))),
  tada: () => play([523, 659, 784, 1047].map((hz, i) => ({ hz, at: i * 0.09, length: 0.28 }))),
  sticker: () => play([{ hz: 180, length: 0.09, shape: 'square', volume: 0.12 }, ...[784, 988, 1175, 1568].map((hz, i) => ({ hz, at: 0.12 + i * 0.08, length: 0.3 }))]),
  level: () => play([{ hz: 659, length: 0.12 }, { hz: 988, at: 0.1, length: 0.22 }]),
};
