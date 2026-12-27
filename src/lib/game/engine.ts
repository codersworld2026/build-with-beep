/**
 * The game itself: things fall, the hero catches them, baddies cause trouble.
 * Every rule here is read from the child's own Game settings.
 */
import type { Broken } from '../beep/build.ts';
import { baddieUrl, heroUrl, INK, itemUrl, placeUrl } from './art.ts';
import type { Game } from './options.ts';

const WIDTH = 360;
const HEIGHT = 480;
const GROUND = 456;

const FALL = { slow: 110, medium: 165, fast: 240 };
const WARP = 760;
const ITEM_EVERY = { few: 1.5, some: 1.05, lots: 0.62 };
const BADDIE_EVERY = { few: 4, some: 2.7, lots: 1.6 };
const HERO_SIZE = { tiny: 66, normal: 96, giant: 134 };
const ITEM_SIZE = { tiny: 30, normal: 44, giant: 64 };
const BADDIE_SIZE = 54;

/** How quickly the hero gets to the finger, and the fastest it can run, in points a second. */
const RUN = { chase: 14, keys: 9, top: 820 };
const SUPER_SPEED = { chase: 26, keys: 20, top: 2200 };
/** How close a thing must be for the magnet to pull it, and how fast it comes. */
const MAGNET = { reach: 125, pull: 105 };
/** Seconds before a popped force field comes back. */
const FIELD_BACK = 6;

export type Hud = { caught: number; score: number; lives: number; level: number };

export type EngineOptions = {
  canvas: HTMLCanvasElement;
  game: Game;
  broken: Broken;
  /** How many catches win the game, or null to play for as long as you like. */
  goal: number | null;
  /** Slower and more forgiving, for ages 7 to 10. */
  gentle: boolean;
  /** Less movement on screen, for people who ask their device for that. */
  calm: boolean;
  onHud: (hud: Hud) => void;
  onCatch: (count: number) => void;
  onHit: () => void;
  /** The force field stopped a baddie. */
  onBlock: () => void;
  onLevel: () => void;
  onWin: () => void;
  onLose: () => void;
};

type Falling = { kind: 'item' | 'baddie'; x: number; y: number; size: number; turn: number; spin: number };
type Bit = { x: number; y: number; vx: number; vy: number; life: number; colour: string };
type Floater = { x: number; y: number; text: string; life: number; good: boolean };

function load(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('A drawing could not be loaded.'));
    image.src = url;
  });
}

/** Draws an SVG once at the size it is needed, so each frame only copies pixels. */
function ready(image: HTMLImageElement, width: number, height: number, sharpness: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * sharpness);
  canvas.height = Math.round(height * sharpness);
  canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export class Engine {
  private readonly o: EngineOptions;
  private readonly pen: CanvasRenderingContext2D;
  private art: { world: HTMLCanvasElement; hero: HTMLCanvasElement; item: HTMLCanvasElement; baddie: HTMLCanvasElement | null } | null = null;
  private frame = 0;
  private then = 0;
  private running = false;
  private over = false;

  private x = WIDTH / 2;
  private target = WIDTH / 2;
  private keys = { left: false, right: false };
  private falling: Falling[] = [];
  private bits: Bit[] = [];
  private floaters: Floater[] = [];
  private nextItem = 0.35;
  private nextBaddie = 1.8;
  private lastX = WIDTH / 2;
  private time = 0;
  private dizzy = 0;
  private small = 0;
  private safe = 0;
  private hop = 0;
  /** Seconds until the force field is back. It is up at 0. */
  private noField = 0;
  /** Where a hero with super speed has just been. */
  private trail: { x: number; life: number }[] = [];
  private hud: Hud;

  constructor(options: EngineOptions) {
    this.o = options;
    this.pen = options.canvas.getContext('2d') as CanvasRenderingContext2D;
    this.hud = { caught: 0, score: 0, lives: options.game.lives, level: 1 };
  }

  /** Loads the drawings and shows the first picture, without starting. */
  async prepare(): Promise<void> {
    const { game, canvas } = this.o;
    const sharpness = Math.min(2, window.devicePixelRatio || 1) * Math.max(1, Math.min(1.6, canvas.clientWidth / WIDTH));
    canvas.width = Math.round(WIDTH * sharpness);
    canvas.height = Math.round(HEIGHT * sharpness);
    const [world, hero, item, baddie] = await Promise.all([
      load(placeUrl(game.place, game.time)),
      load(heroUrl(game.hero, game.colour, game.cape)),
      load(itemUrl(game.item)),
      game.baddie === 'none' ? null : load(baddieUrl(game.baddie)),
    ]);
    const heroSize = HERO_SIZE[game.size];
    const itemSize = ITEM_SIZE[game.itemSize];
    this.art = {
      world: ready(world, WIDTH, HEIGHT, sharpness),
      hero: ready(hero, heroSize, heroSize, sharpness),
      item: ready(item, itemSize, itemSize, sharpness),
      baddie: baddie && ready(baddie, BADDIE_SIZE, BADDIE_SIZE, sharpness),
    };
    this.draw();
  }

  start() {
    if (this.running || this.over) return;
    this.running = true;
    this.then = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  pause() {
    this.running = false;
    this.keys = { left: false, right: false };
    cancelAnimationFrame(this.frame);
  }

  /** Moves the hero towards a point, given as a share of the width from 0 to 1. */
  moveTo(share: number) {
    this.target = Math.min(WIDTH, Math.max(0, share * WIDTH));
  }

  hold(side: 'left' | 'right', down: boolean) {
    this.keys[side] = down;
  }

  private heroSize() {
    return HERO_SIZE[this.o.game.size] * (this.small > 0 ? 0.55 : 1);
  }

  private tick = (now: number) => {
    if (!this.running) return;
    const dt = Math.min(0.05, (now - this.then) / 1000);
    this.then = now;
    this.step(dt);
    this.draw();
    this.frame = requestAnimationFrame(this.tick);
  };

  private step(dt: number) {
    const { game, broken, gentle } = this.o;
    this.time += dt;
    this.dizzy = Math.max(0, this.dizzy - dt);
    this.small = Math.max(0, this.small - dt);
    this.safe = Math.max(0, this.safe - dt);
    this.hop = Math.max(0, this.hop - dt);
    this.noField = Math.max(0, this.noField - dt);

    const push = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
    if (push) this.target = this.x + push * 40;
    const reach = this.heroSize() * 0.45;
    this.target = Math.min(WIDTH - reach, Math.max(reach, this.target));
    const run = game.power === 'speed' ? SUPER_SPEED : RUN;
    const most = run.top * dt;
    const moved = Math.max(-most, Math.min(most, (this.target - this.x) * Math.min(1, dt * (push ? run.keys : run.chase))));
    this.x += moved;
    this.trail = this.trail.map((spot) => ({ ...spot, life: spot.life - dt * 5 })).filter((spot) => spot.life > 0);
    if (game.power === 'speed' && !this.o.calm && Math.abs(moved) > 3) this.trail.push({ x: this.x - moved, life: 1 });

    const quicker = Math.min(2, 1 + (this.hud.level - 1) * 0.12);
    const fall = broken.speed ? WARP : FALL[game.speed] * (gentle ? 0.86 : 1) * quicker;

    if (!this.over) {
      this.nextItem -= dt * (broken.speed ? 2.6 : quicker);
      if (this.nextItem <= 0) {
        this.nextItem = ITEM_EVERY[game.amount] * (0.85 + Math.random() * 0.3);
        /* Each new thing falls within reach of the last one. */
        const spread = gentle ? 150 : 230;
        const edge = 30;
        let x = this.lastX + (Math.random() - 0.5) * 2 * spread;
        if (x < edge) x = edge + (edge - x) * 0.5;
        if (x > WIDTH - edge) x = WIDTH - edge - (x - WIDTH + edge) * 0.5;
        this.lastX = Math.min(WIDTH - edge, Math.max(edge, x));
        this.falling.push({ kind: 'item', x: this.lastX, y: -40, size: ITEM_SIZE[game.itemSize], turn: 0, spin: (Math.random() - 0.5) * 2 });
      }
      if (game.baddie !== 'none') {
        this.nextBaddie -= dt * (broken.speed ? 2 : 1);
        if (this.nextBaddie <= 0) {
          this.nextBaddie = BADDIE_EVERY[game.baddieAmount] * (0.8 + Math.random() * 0.4) * (gentle ? 1.25 : 1);
          /* Never right on top of the last thing worth catching, so there is always a fair way through. */
          let x = 34 + Math.random() * (WIDTH - 68);
          if (Math.abs(x - this.lastX) < 70) x = this.lastX + (this.lastX > WIDTH / 2 ? -1 : 1) * (70 + Math.random() * 60);
          this.falling.push({ kind: 'baddie', x, y: -44, size: BADDIE_SIZE, turn: 0, spin: 0 });
        }
      }
    }

    const size = this.heroSize();
    const middle = GROUND - size * 0.45;
    this.falling = this.falling.filter((thing) => {
      thing.y += fall * (thing.kind === 'baddie' ? 0.88 : 1) * dt;
      thing.turn += thing.spin * dt;
      const away = this.x - thing.x;
      if (game.power === 'magnet' && thing.kind === 'item' && this.dizzy <= 0 && thing.y > 130 && thing.y < middle && Math.abs(away) < MAGNET.reach) {
        thing.x += Math.sign(away) * Math.min(Math.abs(away), MAGNET.pull * dt);
      }
      const wide = size * 0.36 + thing.size * (thing.kind === 'item' ? 0.42 : 0.26) * (gentle && thing.kind === 'item' ? 1.2 : 1);
      const touching = Math.abs(thing.x - this.x) < wide && Math.abs(thing.y - middle) < size * 0.4 + thing.size * 0.22;
      if (touching && !this.over) {
        if (thing.kind === 'item' && this.dizzy <= 0) {
          this.caught(thing);
          return false;
        }
        if (thing.kind === 'baddie' && this.safe <= 0) {
          if (game.power === 'shield' && this.noField <= 0) this.block(thing);
          else this.hit(thing);
          return false;
        }
      }
      return thing.y < HEIGHT + 60;
    });

    this.bits = this.bits.filter((bit) => {
      bit.x += bit.vx * dt;
      bit.y += bit.vy * dt;
      bit.vy += 420 * dt;
      bit.life -= dt;
      return bit.life > 0;
    });
    this.floaters = this.floaters.filter((floater) => {
      floater.y -= 46 * dt;
      floater.life -= dt;
      return floater.life > 0;
    });
    if (this.over && this.time > 1.6 && this.bits.length === 0) this.pause();
  }

  private burst(x: number, y: number, colours: string[]) {
    for (let i = 0; i < (this.o.calm ? 4 : 11); i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 130;
      this.bits.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 90, life: 0.45 + Math.random() * 0.25, colour: colours[i % colours.length] });
    }
  }

  private caught(thing: Falling) {
    const { game, goal } = this.o;
    const caught = this.hud.caught + 1;
    const level = game.levelEvery > 0 ? 1 + Math.floor(caught / game.levelEvery) : 1;
    const up = level > this.hud.level;
    this.hud = { ...this.hud, caught, score: this.hud.score + game.points, level };
    this.hop = 0.22;
    this.burst(thing.x, thing.y, ['#FFCB2E', '#FFFFFF', '#FF93CC', '#4FD694']);
    this.floaters.push({ x: thing.x, y: thing.y - 20, text: up ? 'Level up!' : `+${game.points}`, life: up ? 1.3 : 0.8, good: true });
    this.o.onCatch(caught);
    if (up) this.o.onLevel();
    this.o.onHud(this.hud);
    if (goal !== null && caught >= goal) this.finish(this.o.onWin);
  }

  private block(thing: Falling) {
    this.noField = FIELD_BACK;
    this.safe = 0.6;
    this.burst(thing.x, thing.y, ['#8FE3FF', '#FFFFFF', '#3BB2FF']);
    this.floaters.push({ x: thing.x, y: thing.y - 24, text: 'Blocked!', life: 0.9, good: true });
    this.o.onBlock();
  }

  private hit(thing: Falling) {
    const { game } = this.o;
    this.safe = 1.1;
    this.burst(thing.x, thing.y, ['#B08BFF', '#22114A', '#FFFFFF']);
    let text = 'Ouch!';
    if (game.hitRule === 'points') {
      this.hud = { ...this.hud, caught: Math.max(0, this.hud.caught - 1), score: Math.max(0, this.hud.score - game.points) };
      text = `-${game.points}`;
    } else if (game.hitRule === 'dizzy') {
      this.dizzy = 1.5;
      text = 'Dizzy!';
    } else if (game.hitRule === 'shrink') {
      this.small = 3.5;
      text = 'Shrink!';
    }
    if (game.lives > 0) this.hud = { ...this.hud, lives: this.hud.lives - 1 };
    this.floaters.push({ x: thing.x, y: thing.y - 24, text, life: 0.9, good: false });
    this.o.onHit();
    this.o.onHud(this.hud);
    if (game.lives > 0 && this.hud.lives <= 0) this.finish(this.o.onLose);
  }

  private finish(tell: () => void) {
    this.over = true;
    this.time = 0;
    this.falling = [];
    tell();
  }

  private draw() {
    const { pen, art } = this;
    if (!art) return;
    const { game, broken, canvas, calm } = this.o;
    const scale = canvas.width / WIDTH;
    pen.setTransform(scale, 0, 0, scale, 0, 0);
    pen.drawImage(art.world, 0, 0, WIDTH, HEIGHT);

    for (const thing of this.falling) {
      const picture = thing.kind === 'item' ? art.item : art.baddie;
      if (!picture) continue;
      pen.save();
      pen.translate(thing.x, thing.y);
      pen.rotate(thing.kind === 'item' ? thing.turn : Math.sin(this.time * 7 + thing.x) * 0.12);
      pen.drawImage(picture, -thing.size / 2, -thing.size / 2, thing.size, thing.size);
      pen.restore();
    }

    const size = this.heroSize();
    const hop = this.over ? Math.abs(Math.sin(this.time * 9)) * 20 : Math.sin((this.hop / 0.22) * Math.PI) * 9;
    const lean = Math.max(-0.2, Math.min(0.2, (this.target - this.x) * 0.006));
    pen.fillStyle = 'rgb(34 17 74 / .2)';
    pen.beginPath();
    pen.ellipse(this.x, GROUND + 3, size * 0.33, size * 0.065, 0, 0, Math.PI * 2);
    pen.fill();
    const middle = GROUND - size / 2 - hop;
    if (game.power === 'magnet' && !this.over) this.drawPull(size, middle);
    for (const spot of this.trail) {
      pen.globalAlpha = spot.life * 0.22;
      pen.drawImage(art.hero, spot.x - size / 2, middle - size / 2, size, size);
    }
    pen.globalAlpha = 1;
    pen.save();
    pen.translate(this.x, middle);
    let turn = lean;
    if (this.dizzy > 0) turn += calm ? 0.35 : this.dizzy * 11;
    if (broken.wayUp || game.upsideDown) turn += Math.PI;
    pen.rotate(turn);
    if (this.safe > 0 && this.dizzy <= 0 && Math.floor(this.safe * 10) % 2 === 0) pen.globalAlpha = 0.45;
    pen.drawImage(art.hero, -size / 2, -size / 2, size, size);
    pen.restore();
    if (game.power === 'shield') this.drawField(size, middle);

    for (const bit of this.bits) {
      pen.globalAlpha = Math.min(1, bit.life * 4);
      pen.fillStyle = bit.colour;
      pen.fillRect(bit.x - 4, bit.y - 4, 8, 8);
    }
    pen.globalAlpha = 1;

    pen.font = `26px ${getComputedStyle(canvas).fontFamily}`;
    pen.textAlign = 'center';
    pen.lineJoin = 'round';
    for (const floater of this.floaters) {
      pen.globalAlpha = Math.min(1, floater.life * 3);
      pen.lineWidth = 7;
      pen.strokeStyle = INK;
      pen.fillStyle = floater.good ? '#FFFFFF' : '#FFB5A8';
      const x = Math.min(WIDTH - 60, Math.max(60, floater.x));
      pen.strokeText(floater.text, x, floater.y);
      pen.fillText(floater.text, x, floater.y);
    }
    pen.globalAlpha = 1;
  }

  /** Rings that close in on the hero, like a magnet pulling. */
  private drawPull(size: number, middle: number) {
    const { pen } = this;
    pen.strokeStyle = '#FFFFFF';
    pen.lineWidth = 4;
    pen.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const phase = this.o.calm ? (i + 1) / 4 : (this.time * 0.8 + i / 3) % 1;
      pen.globalAlpha = Math.min(phase, 1 - phase) * 1.5;
      pen.beginPath();
      pen.arc(this.x, middle, size * 0.55 + (1 - phase) * 58, -Math.PI * 0.8, -Math.PI * 0.2);
      pen.stroke();
    }
    pen.globalAlpha = 1;
  }

  /** The bubble around the hero. It blinks just before it comes back. */
  private drawField(size: number, middle: number) {
    const back = this.noField <= 0;
    if (!back && (this.noField > 0.9 || Math.floor(this.noField * 8) % 2 === 0)) return;
    const { pen } = this;
    pen.beginPath();
    pen.arc(this.x, middle, size * 0.56, 0, Math.PI * 2);
    pen.fillStyle = 'rgb(143 227 255 / .2)';
    pen.fill();
    pen.globalAlpha = back ? 1 : 0.5;
    pen.lineWidth = 5.5;
    pen.strokeStyle = '#2FA3E8';
    pen.stroke();
    pen.lineWidth = 2.5;
    pen.strokeStyle = '#FFFFFF';
    pen.stroke();
    pen.beginPath();
    pen.arc(this.x, middle, size * 0.46, Math.PI * 1.1, Math.PI * 1.4);
    pen.lineWidth = 4;
    pen.stroke();
    pen.globalAlpha = 1;
  }
}
