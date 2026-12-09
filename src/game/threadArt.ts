/**
 * threadArt — the glowworm thread, code-drawn (W3-KIT K3) until the painted thread lands (a 24 px wide strip that tiles down and a
 * 12 px knot, each dark / lit / gold: the lead's Hugging Face job). Drawn at that size against Pokey's 89 px: a strand his paws close
 * round (22 px with its glow), a glowworm every 17 px a little to one side then the other, a knot under a paw's width.
 *
 * Cheap by rule (PERFORMANCE-RULES §8): no gradient, no shadow, no picture. A thread is at most eight strokes and three fills whatever
 * its length (the strand, its top fading in, the lit part's glow as two wide soft strokes, then every glowworm of one state in ONE
 * path), and nothing is made per frame but the paths themselves.
 */
import { THREAD, threadDx, threadHang, type Thread, type ThreadLook } from './thread.ts';

/** a look's colours: the strand, a glowworm's body, the soft glow along a lit thread (drawn twice, wide then narrow) and its knots */
const TONE: Record<ThreadLook, { strand: string; worm: string; glow: string; knot: string }> = {
  dark: { strand: 'rgb(74, 98, 96)', worm: 'rgb(104, 134, 130)', glow: 'rgba(0,0,0,0)', knot: 'rgb(84, 108, 104)' },
  lit: { strand: 'rgb(118, 214, 188)', worm: 'rgb(222, 255, 240)', glow: 'rgba(110, 255, 205, 0.13)', knot: 'rgb(112, 196, 172)' },
  gold: { strand: 'rgb(226, 188, 104)', worm: 'rgb(255, 244, 196)', glow: 'rgba(255, 204, 92, 0.15)', knot: 'rgb(214, 170, 84)' },
};
const FLASH = { strand: 'rgb(226, 255, 244)', worm: 'rgb(255, 255, 255)', glow: 'rgba(214, 255, 240, 0.2)' };
/** a true note's bead (its light, then its bright middle; px) and a soft note's ring (pale, opening from `r0` to `r1` px) */
const BEAD = { glow: 'rgba(255, 236, 170, 0.32)', core: 'rgb(255, 250, 224)', r: 5.5, halo: 13 };
const RING = { tone: 'rgb(186, 214, 220)', r0: 7, r1: 30, w: 2.4 };
/** the top of a thread comes down out of the dark: its first FADE px are drawn in steps from nothing (it never ends in a cut line) */
const FADE = 40, FADE_STEPS = [0.18, 0.42, 0.7] as const;

/** what the piece knows of a thread this frame (one object, reused: nothing is made per frame) */
export interface ThreadShow {
  /** its swing now (rad) */
  a: number;
  /** his hands' height while he holds it (the thread is pulled straight down to them) */
  heldY?: number;
  /** its glowworms' and knots' heights (thread.ts threadWorms, threadKnots: the piece keeps them, they never change) */
  worms: readonly number[];
  knots: readonly number[];
  /** the look a dark thread's glowworms turn as the fuse passes */
  to: Exclude<ThreadLook, 'dark'>;
  /** the fuse's start and how far its front has run (px): a glowworm within `reach` of it is lit. 0: none of a dark thread is lit;
   *  Infinity: all of it */
  fx: number;
  fy: number;
  reach: number;
  /** 0..1: a rumble's flash, fading */
  flash: number;
  /** the game's time, for the glowworms' slow breathing */
  t: number;
  /** the look it is drawn as now (a hum thread: asleep, awake or gold as its hum stands). Unset: its own */
  as?: ThreadLook;
  /** a hum thread's TRUE note: a bead of light running up it from where it was played (`at`, a height), 1 as it starts to 0 as it
   *  reaches the roof; and its SOFT note: a pale ring opening there, 1 to 0. 0: none */
  bead: number;
  ring: number;
  at: number;
  /** the exit replay's SOFT note (ENG-34D): the thread is awake but PALE, its light at PALE's share. Unset: as it is */
  pale?: boolean;
}

/** a pale thread's light, as a share of an awake one's (the exit replay's soft note) */
const PALE = 0.42;

const TAU = Math.PI * 2;
/** the strand's points this frame, reused (x, y pairs: its tie, each glowworm's height, its tail) */
const PX: number[] = [], PY: number[] = [];

/** is the glowworm at this height lit, on the thread being drawn (set once a thread: the front's reach from the fuse's start) */
const LIT = { all: false, dx2: 0, fy: 0, r2: -1 };
const isLit = (y: number): boolean => LIT.all || LIT.dx2 + (y - LIT.fy) * (y - LIT.fy) <= LIT.r2;

/** draw one thread (world px) */
export function drawThread(ctx: CanvasRenderingContext2D, th: Thread, s: ThreadShow): void {
  const y0 = th.top - threadHang(th);
  const worms = s.worms;
  const flash = s.flash > 0.02;
  const look = s.as ?? th.look;
  const base = TONE[look];
  // (what a glowworm turns as the fuse passes it: a dark thread's `to`; a lit or gold thread is its own look from the start)
  const woke = TONE[look === 'dark' ? s.to : look];
  LIT.all = flash || look !== 'dark' || s.reach === Infinity;
  LIT.dx2 = (th.x - s.fx) * (th.x - s.fx);
  LIT.fy = s.fy;
  LIT.r2 = s.reach > 0 && s.reach !== Infinity ? s.reach * s.reach : -1;
  let n = 0;
  PX[n] = th.x; PY[n++] = y0 + FADE;
  for (const y of worms) { PX[n] = th.x + threadDx(th, y, s.a, s.heldY); PY[n++] = y; }
  PX[n] = th.x + threadDx(th, th.bottom, s.a, s.heldY); PY[n++] = th.bottom;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // the strand, in its sleeping tone: its top fading in out of the dark, then down through every glowworm to its tail
  ctx.strokeStyle = base.strand;
  ctx.lineWidth = THREAD.strand;
  for (let k = 0; k < FADE_STEPS.length; k++) {
    ctx.globalAlpha = FADE_STEPS[k];
    ctx.beginPath();
    ctx.moveTo(th.x, y0 + (FADE * k) / FADE_STEPS.length);
    ctx.lineTo(th.x, y0 + (FADE * (k + 1)) / FADE_STEPS.length);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.moveTo(PX[0], PY[0]);
  for (let i = 1; i < n; i++) ctx.lineTo(PX[i], PY[i]);
  ctx.stroke();

  // its lit part (all of a lit thread; of a fused one, as far as the front has run): a soft glow along it, then the strand awake
  let any = false;
  ctx.beginPath();
  for (let i = 1, pen = false; i < n; i++) {
    const lit = isLit(PY[i]);
    if (lit && !pen) ctx.moveTo(PX[i - 1], Math.max(PY[i - 1], PY[i] - THREAD.gap));
    if (lit) { ctx.lineTo(PX[i], PY[i]); any = true; }
    pen = lit;
  }
  if (any) {
    if (s.pale) ctx.globalAlpha = PALE;
    ctx.strokeStyle = flash ? FLASH.glow : woke.glow;
    ctx.lineWidth = THREAD.worm * 5.2;
    ctx.stroke();
    ctx.lineWidth = THREAD.worm * 2.9;
    ctx.stroke();
    ctx.strokeStyle = flash ? FLASH.strand : woke.strand;
    ctx.lineWidth = THREAD.strand;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // the glowworms, each state in one path: awake (each breathing a little, on its own count), then asleep
  const side = (i: number) => (i % 2 ? THREAD.side : -THREAD.side);
  if (any) {
    ctx.beginPath();
    for (let i = 0; i < worms.length; i++) {
      if (!isLit(worms[i])) continue;
      const x = PX[i + 1] + side(i), y = worms[i], b = 0.86 + 0.14 * Math.sin(s.t * 2.1 + i * 1.7 + th.id);
      // (a glowworm: a short bead on its own silk, longer than wide)
      ctx.moveTo(x + THREAD.worm * 0.6 * b, y);
      ctx.ellipse(x, y, THREAD.worm * 0.6 * b, THREAD.worm * b, 0, 0, TAU);
    }
    ctx.fillStyle = flash ? FLASH.worm : woke.worm;
    ctx.globalAlpha = (flash ? 0.6 + 0.4 * s.flash : 1) * (s.pale ? PALE + 0.2 : 1);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (look === 'dark' && !flash) {
    let asleep = false;
    ctx.beginPath();
    for (let i = 0; i < worms.length; i++) {
      if (isLit(worms[i])) continue;
      const x = PX[i + 1] + side(i), y = worms[i];
      ctx.moveTo(x + THREAD.worm * 0.5, y);
      ctx.ellipse(x, y, THREAD.worm * 0.5, THREAD.worm * 0.8, 0, 0, TAU);
      asleep = true;
    }
    if (asleep) {
      ctx.fillStyle = base.worm;
      ctx.fill();
    }
  }

  // its knots: a paw-wide hold, in the strand's own tone (awake once the front has passed the lowest)
  const knots = s.knots;
  if (knots.length) {
    ctx.beginPath();
    for (const y of knots) {
      const x = th.x + threadDx(th, y, s.a, s.heldY);
      ctx.moveTo(x + THREAD.knot / 2, y);
      ctx.ellipse(x, y, THREAD.knot / 2, THREAD.knot * 0.42, 0, 0, TAU);
    }
    ctx.fillStyle = isLit(knots[knots.length - 1]) ? woke.knot : base.knot;
    ctx.fill();
  }

  // a hum thread's note: TRUE, a bead of light that runs up it to the roof (quick off the mark, slowing: two fills); SOFT, a pale ring
  // that opens where it was played and fades (one stroke)
  if (s.bead > 0.01) {
    const u = 1 - s.bead, e = 1 - (1 - u) * (1 - u);
    const y = s.at + (y0 + FADE - s.at) * e, x = th.x + threadDx(th, y, s.a, s.heldY);
    ctx.globalAlpha = Math.min(1, s.bead * 3);
    ctx.fillStyle = BEAD.glow;
    ctx.beginPath();
    ctx.arc(x, y, BEAD.halo, 0, TAU);
    ctx.fill();
    ctx.fillStyle = BEAD.core;
    ctx.beginPath();
    ctx.ellipse(x, y, BEAD.r * 0.8, BEAD.r * 1.25, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (s.ring > 0.01) {
    const u = 1 - s.ring;
    ctx.globalAlpha = 0.75 * s.ring;
    ctx.strokeStyle = RING.tone;
    ctx.lineWidth = RING.w;
    ctx.beginPath();
    ctx.arc(th.x + threadDx(th, s.at, s.a, s.heldY), s.at, RING.r0 + (RING.r1 - RING.r0) * (1 - (1 - u) * (1 - u)), 0, TAU);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}
