/** Sparks from buttons, and the big finish when a child wins. */
import type { Party } from '../game/options.ts';

const COLOURS = ['#FF6F61', '#FFCB2E', '#4FD694', '#4CB9F5', '#B08BFF', '#FF93CC'];
const INK = '#22114A';

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const colour = (i: number) => COLOURS[i % COLOURS.length];

function piece(style: Partial<CSSStyleDeclaration>, frames: Keyframe[], options: KeyframeAnimationOptions) {
  const bit = document.createElement('div');
  bit.setAttribute('aria-hidden', 'true');
  Object.assign(bit.style, { position: 'fixed', zIndex: '60', pointerEvents: 'none', left: '0', top: '0', ...style });
  document.body.append(bit);
  /* Old browsers can't do this. The button still has to work, so the bit just goes away. */
  try {
    bit.animate(frames, { fill: 'both', ...options }).finished.catch(() => undefined).finally(() => bit.remove());
  } catch {
    bit.remove();
  }
}

/** A few bits fly out from behind whatever was pressed. */
export function sparks(from: Element, amount = 9) {
  if (calm()) return;
  const box = from.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  for (let i = 0; i < amount; i++) {
    const angle = (Math.PI * 2 * i) / amount + Math.random() * 0.5;
    const far = Math.min(box.width, 180) / 2 + 30 + Math.random() * 40;
    const size = 9 + Math.random() * 8;
    piece(
      { width: `${size}px`, height: `${size}px`, background: colour(i), border: `2.5px solid ${INK}`, borderRadius: i % 3 === 0 ? '50%' : '4px' },
      [
        { transform: `translate(${x - size / 2}px, ${y - size / 2}px) scale(.3)`, opacity: 1 },
        { transform: `translate(${x + Math.cos(angle) * far}px, ${y + Math.sin(angle) * far * 0.8}px) rotate(${200 - i * 40}deg)`, opacity: 1, offset: 0.7 },
        { transform: `translate(${x + Math.cos(angle) * far * 1.1}px, ${y + Math.sin(angle) * far + 26}px) rotate(${300 - i * 40}deg) scale(.2)`, opacity: 0 },
      ],
      { duration: 520 + Math.random() * 200, easing: 'cubic-bezier(.2,.8,.4,1)' },
    );
  }
}

function confetti() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  for (let i = 0; i < 80; i++) {
    const x = Math.random() * w;
    const drift = (Math.random() - 0.5) * 220;
    piece(
      { width: `${8 + Math.random() * 8}px`, height: `${12 + Math.random() * 10}px`, background: colour(i), border: `2px solid ${INK}`, borderRadius: i % 4 === 0 ? '50%' : '3px' },
      [
        { transform: `translate(${x}px, -40px) rotate(0deg)` },
        { transform: `translate(${x + drift}px, ${h + 60}px) rotate(${(Math.random() - 0.5) * 1400}deg)` },
      ],
      { duration: 1900 + Math.random() * 1700, delay: Math.random() * 700, easing: 'cubic-bezier(.3,.2,.7,1)' },
    );
  }
}

function fireworks() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  for (let burst = 0; burst < 6; burst++) {
    const x = w * (0.15 + Math.random() * 0.7);
    const y = h * (0.12 + Math.random() * 0.4);
    const far = 90 + Math.random() * 70;
    for (let i = 0; i < 18; i++) {
      const angle = (Math.PI * 2 * i) / 18;
      piece(
        { width: '11px', height: '11px', background: colour(burst + (i % 2)), border: `2px solid ${INK}`, borderRadius: '50%' },
        [
          { transform: `translate(${x}px, ${y}px) scale(.2)`, opacity: 0 },
          { transform: `translate(${x}px, ${y}px) scale(.6)`, opacity: 1, offset: 0.05 },
          { transform: `translate(${x + Math.cos(angle) * far}px, ${y + Math.sin(angle) * far}px)`, opacity: 1, offset: 0.6 },
          { transform: `translate(${x + Math.cos(angle) * far * 1.1}px, ${y + Math.sin(angle) * far * 1.1 + 50}px) scale(.1)`, opacity: 0 },
        ],
        { duration: 1150, delay: burst * 330, easing: 'cubic-bezier(.1,.7,.4,1)' },
      );
    }
  }
}

function balloons() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  for (let i = 0; i < 18; i++) {
    const size = 46 + Math.random() * 34;
    const x = Math.random() * (w - size);
    const sway = 30 + Math.random() * 40;
    piece(
      { width: `${size}px`, height: `${size * 1.18}px`, background: colour(i), border: `3.5px solid ${INK}`, borderRadius: '50% 50% 48% 48%', boxShadow: 'inset -7px -9px 0 rgb(34 17 74 / .14), inset 8px 9px 0 rgb(255 255 255 / .5)' },
      [
        { transform: `translate(${x}px, ${h + 40}px) rotate(-5deg)` },
        { transform: `translate(${x + sway}px, ${h * 0.55}px) rotate(6deg)`, offset: 0.4 },
        { transform: `translate(${x - sway}px, ${h * 0.15}px) rotate(-6deg)`, offset: 0.75 },
        { transform: `translate(${x}px, ${-size * 2}px) rotate(4deg)` },
      ],
      { duration: 3000 + Math.random() * 1600, delay: Math.random() * 900, easing: 'linear' },
    );
  }
}

export function celebrate(kind: Party) {
  if (calm()) return;
  ({ confetti, fireworks, balloons })[kind]();
}
