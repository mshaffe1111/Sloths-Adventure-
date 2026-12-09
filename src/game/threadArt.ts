/**
 * threadArt — the glowworm thread, PAINTED (the lead's Hugging Face cut, 12-09: humArtData.ts, humArt.ts). The strand is the painted
 * tile (thread-lit) laid end to end down the thread from its tie (its seam is cross-faded in the picture), 26 px wide with its glow at
 * 0.18 of the painting, and each knot is the painted knot bead, the same scale, on the strand. Against Pokey's 89 px: a strand his paws
 * close round, beads about 8 px.
 *
 * Its STATES are pictures baked once as the art comes in (humArt.ts): ASLEEP (dark), LIT as painted, GOLD, and a rumble's FLASH laid
 * over it fading; a PALE thread (the exit replay's soft note) is its lit picture at PALE's share. A fuse lights it as today: the part
 * of the strand within the front's reach of the fuse's start is drawn in its woken state, the rest asleep (a front's reach meets a
 * straight line in one stretch, so that is two spans of tiles, never a clip). Nothing is tinted, filtered or graded in a frame.
 *
 * The SWING (s.a) and his weight (heldY: pulled straight from the roof to his hands) bend it as today (thread.ts threadDx): where it
 * bends the strand is laid in short slices, each sheared to run from the bent line at its top to the bent line at its foot, so the
 * painted strand follows the curve with no step. Hanging still it is whole tiles. The top fades in out of the dark in steps (no cut
 * line); the tail fades out over its last few px.
 *
 * Code-drawn touches (STAGE-RULES §4): a TRUE note's bead running up it and a SOFT note's ring.
 */
import { THREAD, threadDx, threadHang, type Thread, type ThreadLook } from './thread.ts';
import { threadPic, type HumPic } from './humArt.ts';
import { HUM_PIC, THREAD_ART, threadTileH, type ThreadState } from './humArtData.ts';

/** a true note's bead (its light, then its bright middle; px) and a soft note's ring (pale, opening from `r0` to `r1` px) */
const BEAD = { glow: 'rgba(255, 236, 170, 0.32)', core: 'rgb(255, 250, 224)', r: 5.5, halo: 13 };
const RING = { tone: 'rgb(186, 214, 220)', r0: 7, r1: 30, w: 2.4 };
/** the top of a thread comes down out of the dark: its first FADE px are drawn in steps from nothing (it never ends in a cut line); its
 *  tail's last TAIL px fade out in steps */
const FADE = 40, FADE_STEPS = [0.18, 0.42, 0.7] as const;
const TAIL = 18, TAIL_STEPS = [0.75, 0.4] as const;
/** where it bends, the strand is laid in slices about this long (px) */
export const BEND_SLICE = 28;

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
  /** the fuse's start and how far its front has run (px): the strand within `reach` of it is lit. 0: none of a dark thread is lit;
   *  Infinity: all of it */
  fx: number;
  fy: number;
  reach: number;
  /** 0..1: a rumble's flash, fading */
  flash: number;
  /** the game's time */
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
export const PALE = 0.42;

const TAU = Math.PI * 2;
/** a look's baked state */
const STATE: Record<ThreadLook, ThreadState> = { dark: 'dark', lit: 'lit', gold: 'gold' };

/** the thread being drawn: its tie, tail, line, swing and hold (set once a thread; nothing is made per frame) */
const T = { th: null as unknown as Thread, y0: 0, bottom: 0, a: 0, heldY: undefined as number | undefined, bendFrom: Infinity };

/** the strand's x at height y on the thread being drawn */
const xAt = (y: number): number => T.th.x + threadDx(T.th, y, T.a, T.heldY);

/** the alpha the fade gives at height y (the top's steps, the tail's steps; 1 between) */
function fadeAt(y: number): number {
  const d = y - T.y0;
  if (d < FADE) return FADE_STEPS[Math.min(FADE_STEPS.length - 1, Math.floor((d / FADE) * FADE_STEPS.length))];
  const e = T.bottom - y;
  if (e < TAIL) return TAIL_STEPS[Math.min(TAIL_STEPS.length - 1, Math.floor(((TAIL - e) / TAIL) * TAIL_STEPS.length))];
  return 1;
}

/** the next height after y where a slice must end: a tile's seam, a fade step, the tail's steps, or a slice's length where it bends */
function nextCut(y: number, yb: number): number {
  let c = yb;
  const d = y - T.y0;
  const tile = T.y0 + (Math.floor(d / threadTileH + 1e-9) + 1) * threadTileH;
  if (tile < c) c = tile;
  if (d < FADE) {
    const step = T.y0 + ((Math.floor((d / FADE) * FADE_STEPS.length + 1e-9) + 1) * FADE) / FADE_STEPS.length;
    if (step < c) c = step;
  }
  const t0 = T.bottom - TAIL;
  if (y < t0 && t0 < c) c = t0;
  else if (y >= t0) {
    const step = t0 + ((Math.floor(((y - t0) / TAIL) * TAIL_STEPS.length + 1e-9) + 1) * TAIL) / TAIL_STEPS.length;
    if (step < c) c = step;
  }
  if (y + 1e-6 >= T.bendFrom) { if (y + BEND_SLICE < c) c = y + BEND_SLICE; }
  else if (T.bendFrom < c) c = T.bendFrom;
  return c;
}

/**
 * lay the strand's picture `pic` from height ya to yb on the thread being drawn, at `alpha`: tile rows from its tie, each slice sheared
 * from the bent line at its top to the bent line at its foot
 */
function laySpan(ctx: CanvasRenderingContext2D, pic: HumPic, ya: number, yb: number, alpha: number): void {
  if (!(yb > ya) || alpha <= 0.01) return;
  const k = pic.height / threadTileH, w = pic.width / k, left = THREAD_ART.strandX * THREAD_ART.scale;
  for (let y = ya; y < yb - 0.01; ) {
    const c = nextCut(y, yb);
    const sy = ((((y - T.y0) % threadTileH) + threadTileH) % threadTileH) * k;
    const sh = Math.min(pic.height - sy, (c - y) * k);
    if (sh > 0.01) {
      const xa = xAt(y), xb = xAt(c), sk = (xb - xa) / (c - y);
      ctx.globalAlpha = alpha * fadeAt(y);
      if (sk) ctx.transform(1, 0, sk, 1, -sk * y, 0);
      // (a slice a hair longer than its rows, so two slices never leave a seam of daylight between them)
      ctx.drawImage(pic, 0, sy, pic.width, sh, xa - left, y, w, c - y + 0.4);
      if (sk) ctx.transform(1, 0, -sk, 1, sk * y, 0);
    }
    y = c;
  }
}

/** draw one thread (world px) */
export function drawThread(ctx: CanvasRenderingContext2D, th: Thread, s: ThreadShow): void {
  const y0 = th.top - threadHang(th);
  T.th = th;
  T.y0 = y0;
  T.bottom = th.bottom;
  T.a = s.a;
  T.heldY = s.heldY;
  // (it bends below its tie on a swing, below his hands while he holds it: thread.ts threadDx)
  T.bendFrom = s.a === 0 ? Infinity : s.heldY === undefined ? y0 : Math.max(y0, Math.min(th.bottom, s.heldY));
  const look = s.as ?? th.look;
  const base = STATE[look];
  const woke = STATE[look === 'dark' ? s.to : look];
  const flash = s.flash > 0.02;
  // (the lit stretch: all of an awake thread; of a dark one, where the fuse's front has reached: a circle's reach meets the line in one
  //  stretch, [la, lb]; none when it has not reached the line)
  let la = 0, lb = -1;
  if (flash || look !== 'dark' || s.reach === Infinity) { la = y0; lb = th.bottom; }
  else if (s.reach > 0) {
    const dx2 = (th.x - s.fx) * (th.x - s.fx), r2 = s.reach * s.reach;
    if (r2 >= dx2) {
      const h = Math.sqrt(r2 - dx2);
      la = Math.max(y0, s.fy - h);
      lb = Math.min(th.bottom, s.fy + h);
    }
  }
  const lit = lb > la;
  ctx.save();
  // the strand: asleep where it is not lit, then its woken state over the lit stretch (pale at PALE's share), then a rumble's flash
  const asleep = threadPic('thread', base);
  if (asleep && base !== woke) {
    if (!lit) laySpan(ctx, asleep, y0, th.bottom, 1);
    else {
      laySpan(ctx, asleep, y0, la, 1);
      laySpan(ctx, asleep, lb, th.bottom, 1);
    }
  } else if (asleep && !lit) laySpan(ctx, asleep, y0, th.bottom, 1);
  const awake = lit ? threadPic('thread', woke) : null;
  if (awake) laySpan(ctx, awake, la, lb, s.pale ? PALE : 1);
  const fl = flash ? threadPic('thread', 'flash') : null;
  if (fl) laySpan(ctx, fl, y0, th.bottom, s.flash);

  // its knots: the painted knot bead on the strand, woken once the front has passed the lowest (as the strand)
  const knots = s.knots;
  if (knots.length) {
    const low = knots[knots.length - 1];
    const on = lit && low >= la && low <= lb;
    const kp = threadPic('knot', on ? woke : base);
    const kf = fl ? threadPic('knot', 'flash') : null;
    if (kp) {
      const w = HUM_PIC.knot.w * THREAD_ART.scale, h = HUM_PIC.knot.h * THREAD_ART.scale, left = THREAD_ART.strandX * THREAD_ART.scale, up = THREAD_ART.knotY * THREAD_ART.scale;
      for (const y of knots) {
        const x = xAt(y);
        ctx.globalAlpha = on && s.pale ? PALE : 1;
        ctx.drawImage(kp, x - left, y - up, w, h);
        if (kf) {
          ctx.globalAlpha = s.flash;
          ctx.drawImage(kf, x - left, y - up, w, h);
        }
      }
    }
  }
  ctx.globalAlpha = 1;

  // a hum thread's note: TRUE, a bead of light that runs up it to the roof (quick off the mark, slowing: two fills); SOFT, a pale ring
  // that opens where it was played and fades (one stroke)
  if (s.bead > 0.01) {
    const u = 1 - s.bead, e = 1 - (1 - u) * (1 - u);
    const y = s.at + (y0 + FADE - s.at) * e, x = xAt(y);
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
    ctx.arc(xAt(s.at), s.at, RING.r0 + (RING.r1 - RING.r0) * (1 - (1 - u) * (1 - u)), 0, TAU);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

/** (the thread's numbers the drawer uses, for a test's eye) */
export const THREAD_DRAW = { FADE, TAIL, strand: THREAD.strand } as const;
