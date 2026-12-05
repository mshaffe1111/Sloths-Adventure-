/**
 * threadArt — the glowworm thread, code-drawn (W3-KIT K3) until the painted thread lands (a 24 px strand strip, a 34 px knot, dark /
 * lit / gold: the lead's Hugging Face job). Drawn at that size against Pokey's 89 px: a strand his paws close round, a glowworm every
 * 17 px a little to one side then the other, a knot a paw wide.
 *
 * Cheap by rule (PERFORMANCE-RULES §8): no gradient, no shadow, no picture. A thread is one stroke and at most five fills whatever its
 * length (every glowworm of one state goes into ONE path), and nothing is made per frame but the path itself.
 */
import { THREAD, threadDx, threadHang, threadKnots, threadWorms, type Thread, type ThreadLook } from './thread.ts';

/** a look's colours: the strand, a glowworm's body and the soft halo round it */
const TONE: Record<ThreadLook, { strand: string; worm: string; halo: string }> = {
  dark: { strand: 'rgba(96, 124, 122, 0.55)', worm: 'rgba(118, 150, 146, 0.75)', halo: 'rgba(0,0,0,0)' },
  lit: { strand: 'rgba(150, 232, 208, 0.8)', worm: 'rgb(206, 255, 232)', halo: 'rgba(120, 255, 205, 0.2)' },
  gold: { strand: 'rgba(240, 206, 120, 0.85)', worm: 'rgb(255, 240, 176)', halo: 'rgba(255, 206, 96, 0.24)' },
};
const FLASH = { worm: 'rgb(255, 255, 255)', halo: 'rgba(214, 255, 240, 0.34)' };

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

/** draw one thread (world px) */
export function drawThread(ctx: CanvasRenderingContext2D, th: Thread, s: ThreadShow): void {
  const y0 = th.top - threadHang(th);
  const worms = threadWorms(th);
  const base = TONE[th.look];
  const woke = TONE[s.to];
  const flash = s.flash > 0.02;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // the strand: tied at the roof, through every glowworm's height, to its tail
  ctx.beginPath();
  ctx.moveTo(th.x, y0);
  for (const y of worms) ctx.lineTo(th.x + threadDx(th, y, s.a, s.heldY), y);
  ctx.lineTo(th.x + threadDx(th, th.bottom, s.a, s.heldY), th.bottom);
  const anyLit = th.look !== 'dark' || worms.some((y) => s.lit(y));
  ctx.strokeStyle = anyLit && (th.look !== 'dark' || s.lit(worms[worms.length - 1])) ? (th.look === 'dark' ? woke.strand : base.strand) : base.strand;
  ctx.lineWidth = THREAD.strand;
  ctx.stroke();

  // the glowworms, each state in one path: the halos of the lit ones, then the lit bodies, then the sleeping ones
  const at = (i: number): [number, number, boolean] => {
    const y = worms[i];
    return [th.x + threadDx(th, y, s.a, s.heldY) + (i % 2 ? THREAD.side : -THREAD.side), y, th.look !== 'dark' || s.lit(y)];
  };
  const breathe = (i: number) => 0.88 + 0.12 * Math.sin(s.t * 2.1 + i * 1.7 + th.id);
  const tone = th.look === 'dark' ? woke : base;
  let n = 0;
  ctx.beginPath();
  for (let i = 0; i < worms.length; i++) {
    const [x, y, lit] = at(i);
    if (!lit && !flash) continue;
    const r = THREAD.worm * 2.5 * (lit ? breathe(i) : 0.7);
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, r, 0, TAU);
    n++;
  }
  if (n) {
    ctx.fillStyle = flash ? FLASH.halo : tone.halo;
    ctx.fill();
  }
  n = 0;
  ctx.beginPath();
  for (let i = 0; i < worms.length; i++) {
    const [x, y, lit] = at(i);
    if (!lit && !flash) continue;
    // (a glowworm: a short bead hanging on its own silk, longer than wide)
    ctx.moveTo(x + THREAD.worm * 0.62, y);
    ctx.ellipse(x, y, THREAD.worm * 0.62, THREAD.worm, 0, 0, TAU);
    n++;
  }
  if (n) {
    ctx.fillStyle = flash ? FLASH.worm : tone.worm;
    ctx.globalAlpha = flash ? 0.55 + 0.45 * s.flash : 1;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (th.look === 'dark' && !flash) {
    n = 0;
    ctx.beginPath();
    for (let i = 0; i < worms.length; i++) {
      const [x, y, lit] = at(i);
      if (lit) continue;
      ctx.moveTo(x + THREAD.worm * 0.5, y);
      ctx.ellipse(x, y, THREAD.worm * 0.5, THREAD.worm * 0.8, 0, 0, TAU);
      n++;
    }
    if (n) {
      ctx.fillStyle = base.worm;
      ctx.fill();
    }
  }

  // its knots: a paw-wide hold, in the strand's own tone
  const knots = threadKnots(th);
  if (knots.length) {
    ctx.beginPath();
    for (const y of knots) {
      const x = th.x + threadDx(th, y, s.a, s.heldY);
      ctx.moveTo(x + THREAD.knot / 2, y);
      ctx.ellipse(x, y, THREAD.knot / 2, THREAD.knot * 0.42, 0, 0, TAU);
    }
    const litKnots = th.look !== 'dark' || s.lit(knots[knots.length - 1]);
    ctx.fillStyle = th.look === 'dark' ? (litKnots ? 'rgb(112, 196, 172)' : 'rgb(84, 108, 104)') : th.look === 'gold' ? 'rgb(214, 170, 84)' : 'rgb(112, 196, 172)';
    ctx.fill();
  }
  ctx.restore();
}
