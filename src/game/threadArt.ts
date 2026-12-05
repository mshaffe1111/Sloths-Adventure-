/**
 * threadArt — the glowworm thread, code-drawn (W3-KIT K3) until the painted thread lands (a 24 px wide strip that tiles down and a
 * 12 px knot, each dark / lit / gold: the lead's Hugging Face job). Drawn at that size against Pokey's 89 px: a strand his paws close
 * round (22 px with its glow), a glowworm every 17 px a little to one side then the other, a knot under a paw's width.
 *
 * Cheap by rule (PERFORMANCE-RULES §8): no gradient, no shadow, no picture. A thread is at most eight strokes and three fills whatever
 * its length (the strand, its top fading in, the lit part's glow as two wide soft strokes, then every glowworm of one state in ONE
 * path), and nothing is made per frame but the paths themselves.
 */
import { THREAD, threadDx, threadHang, threadKnots, threadWorms, type Thread, type ThreadLook } from './thread.ts';

/** a look's colours: the strand, a glowworm's body, the soft glow along a lit thread (drawn twice, wide then narrow) and its knots */
const TONE: Record<ThreadLook, { strand: string; worm: string; glow: string; knot: string }> = {
  dark: { strand: 'rgb(74, 98, 96)', worm: 'rgb(104, 134, 130)', glow: 'rgba(0,0,0,0)', knot: 'rgb(84, 108, 104)' },
  lit: { strand: 'rgb(118, 214, 188)', worm: 'rgb(222, 255, 240)', glow: 'rgba(110, 255, 205, 0.13)', knot: 'rgb(112, 196, 172)' },
  gold: { strand: 'rgb(226, 188, 104)', worm: 'rgb(255, 244, 196)', glow: 'rgba(255, 204, 92, 0.15)', knot: 'rgb(214, 170, 84)' },
};
const FLASH = { strand: 'rgb(226, 255, 244)', worm: 'rgb(255, 255, 255)', glow: 'rgba(214, 255, 240, 0.2)' };
/** the top of a thread comes down out of the dark: its first FADE px are drawn in steps from nothing (it never ends in a cut line) */
const FADE = 40, FADE_STEPS = [0.18, 0.42, 0.7] as const;

/** what the piece knows of a thread this frame */
export interface ThreadShow {
  /** its swing now (rad) */
  a: number;
  /** his hands' height while he holds it (the thread is pulled straight down to them) */
  heldY?: number;
  /** the look its glowworms turn as the fuse passes, and how far down the list each is lit: `lit(y)` true once the front has passed that height */
  to: Exclude<ThreadLook, 'dark'>;
  lit: (y: number) => boolean;
  /** 0..1: a rumble's flash, fading */
  flash: number;
  /** the game's time, for the glowworms' slow breathing */
  t: number;
}

const TAU = Math.PI * 2;
/** the strand's points this frame, reused (x, y pairs: its tie, each glowworm's height, its tail) */
const PX: number[] = [], PY: number[] = [];

/** draw one thread (world px) */
export function drawThread(ctx: CanvasRenderingContext2D, th: Thread, s: ThreadShow): void {
  const y0 = th.top - threadHang(th);
  const worms = threadWorms(th);
  const flash = s.flash > 0.02;
  const base = TONE[th.look];
  // (what a glowworm turns as the fuse passes it: a dark thread's `to`; a lit or gold thread is its own look from the start)
  const woke = flash ? { ...TONE[th.look === 'dark' ? s.to : th.look], ...FLASH } : TONE[th.look === 'dark' ? s.to : th.look];
  const isLit = (y: number) => flash || th.look !== 'dark' || s.lit(y);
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
    ctx.strokeStyle = woke.glow;
    ctx.lineWidth = THREAD.worm * 5.2;
    ctx.stroke();
    ctx.lineWidth = THREAD.worm * 2.9;
    ctx.stroke();
    ctx.strokeStyle = woke.strand;
    ctx.lineWidth = THREAD.strand;
    ctx.stroke();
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
    ctx.fillStyle = woke.worm;
    ctx.globalAlpha = flash ? 0.6 + 0.4 * s.flash : 1;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (th.look === 'dark' && !flash) {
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
  const knots = threadKnots(th);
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
  ctx.restore();
}
