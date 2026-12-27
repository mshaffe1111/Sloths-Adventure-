/**
 * THE ARMS (ENG-W6HERD; SCOUT-W7's w7-7-arms, 12-23): the end of the level of the sleeping stones. After the catch he leans the little one once more, and it rolls away by itself
 * down a long gentle way. He runs ahead, as he has just learned. Where his feet belong, behind the hollow, a hand is lying already: it bumps against that as it did against him.
 * Two seconds of nothing. The other hand comes up over it, evenly, without a sound. Then one word, and the wall beside goes down.
 * It can't be missed and it costs nothing. It closes for somebody, never for nobody, and never on him: whoever stands on it or in its way is set down before it as it comes up.
 * Nobody brought? He left the little one asleep up the way: after a moment the open hand lifts and points back there, and the bowed head looks there and at him, back and forth.
 * Numbers and the clock; the stone is roller.ts's, the piece pieces/rollerPiece.ts, the look stoneArmsArt.ts. It names no stage.
 */
import type { Slope, Wall } from './roller.ts';

/** px from the hollow's middle, heights over its floor; seconds */
export const ARMS = {
  /** the hand it stops against: from, to, how high (a step for him) */
  right: { x0: 27, x1: 63, h: 70 },
  /** the open one, flat on the floor; its ends rise this gently (px) */
  left: { x0: -140, x1: -26, h: 14, ends: 34 },
  /** closed, it lies this high over the stone */
  fist: { x0: -58, h: 62 },
  /** the way out, its middle */
  gate: 330,
  /** he is there: this near on the side he comes from; past the hands, anywhere up to the wall (he has learned to run ahead: he ran on, came to rest against it, and nothing happened) */
  near: 480,
  waits: 2, closes: 1,
  /** in its way as it comes up, he is off it to the side he came from: a hop (px/s up), and this fast (px/s) */
  tips: 340, eases: 420,
  /** he is there and has brought nobody: so long (s), and then the hand points; it lifts in, goes down in; its eyes look up the way for, and at him for */
  asks: 1.5, lifts: 0.5, drops: 0.4, there: 1.4, him: 1,
  /** after it has closed: the word, and then the wall (s); it goes down in */
  word: 0.6, wall: 1.4, opens: 1.1,
  /** the middle of the word's slab: clear of the head and of the shoulder (SCOUT-W7: touching them it was a sign it wore) */
  slab: { x: 190, up: 430 },
  /** a curtain of creeper before the body, `up` px over the floor and higher: he sees two hands and a light hollow, and only when he has come past `past` the one they belong to
   *  (SCOUT-W7, 12-23: the head was in the picture before he had seen a hand). It goes in `fades` s, and stays gone; the body and both arms are there as much as it is gone, only
   *  the hands and the hollow from the start. Its last `side` px at either end are single strands with light between them */
  veil: { x0: -320, x1: 340, up: 110, past: -150, fades: 0.8, side: 80 },
  /** the picture: from, to, up */
  view: { x0: -170, x1: 280, up: 482 },
  /** sideways, from the bump till the hand has closed, the view comes in on the hands: only this high over the floor, this far to either side; how fast it comes and goes (1/s). There
   *  the stone was 20 px on the phone at the one moment that counts (SCOUT-W7). Upright it is near enough as it is */
  close: { up: 300, half: 380, in: 3, out: 4.5 },
} as const;
/** `way`: the long slope down to it; `x`, `floor`: its hollow's middle */
export interface ArmsRow { way: Slope; x: number; floor: number; gate: Wall; /** the word it says, cut in a slab beside the bowed head (litWord.ts's look) */ word: string }
export interface ArmsRun { /** s of nothing */ still: number; /** how far the other hand has come over (0..1) */ lift: number; /** s since it closed */ shut: number; /** the wall (0..1) */ k: number; /** the curtain (1 there .. 0 gone) */ veil: number; /** s he has been there with nobody, and how far the hand points (0..1) */ ask: number; point: number }
export const newArmsRun = (): ArmsRun => ({ still: 0, lift: 0, shut: 0, k: 0, veil: 1, ask: 0, point: 0 });
export type ArmsEvent = 'stirs' | 'shut' | 'word' | 'wall' | null;
/** one step. `home`: the little one lies there; `near`: he is, wherever he stands; `clear`: he is not where the hand comes (as it moves: rollerPiece.ts eases him off it) */
export function stepArms(o: ArmsRun, dt: number, home: boolean, near: boolean, clear: boolean): ArmsEvent {
  if (!home) return null;
  if (o.lift === 0) {
    // (he goes away: the two seconds begin again)
    o.still = near ? o.still + dt : 0;
    if (o.still < ARMS.waits) return null;
    o.lift = dt / ARMS.closes;
    return 'stirs';
  }
  if (o.lift < 1) {
    if (clear) o.lift = Math.min(1, o.lift + dt / ARMS.closes);
    return o.lift === 1 ? 'shut' : null;
  }
  const was = o.shut;
  o.shut += dt;
  if (o.shut >= ARMS.wall) o.k = Math.min(1, o.k + dt / ARMS.opens);
  return was < ARMS.word && o.shut >= ARMS.word ? 'word' : was < ARMS.wall && o.shut >= ARMS.wall ? 'wall' : null;
}
/** one step of the hand that points back up the way. `asks`: he is there, he sees whose hands they are, and the little one is neither here nor coming. True as it begins to lift */
export function stepPoint(o: ArmsRun, dt: number, asks: boolean): boolean {
  o.ask = asks ? o.ask + dt : 0;
  const was = o.point; o.point = o.ask >= ARMS.asks ? Math.min(1, was + dt / ARMS.lifts) : Math.max(0, was - dt / ARMS.drops);
  return was === 0 && o.point > 0;
}
/** has he come to see: `x`, his middle */
export const nearOf = (a: ArmsRow, x: number): boolean => x >= a.x - ARMS.near && x <= a.gate.x + a.gate.w;
/** as wide as the picture down there is at its edge (px) */
const WIDE = 634;
/** the picture down there: `x`, him; `home`: the little one lies there; `wide`: the phone is held sideways */
export function armsView(a: ArmsRow, o: ArmsRun, x: number, home: boolean, wide: boolean): { x0: number; x1: number; y0: number; y1: number; rate?: number; wide?: number } {
  const v = ARMS.view, c = ARMS.close, near = wide && home && nearOf(a, x), low = near && o.shut === 0,
    // (upright and far off on his own side: the two hands in the picture first, as near as before; the rest as it closes, in time for the word)
    [l, r] = near ? [-c.half, c.half] : [v.x0, home && o.lift === 0 ? Math.max(ARMS.right.x1 + 20, Math.min(v.x1, x - a.x - 24 + WIDE)) : v.x1];
  return { x0: Math.min(a.x + l, x - 24), x1: Math.max(a.x + r, x + 24), y0: a.floor - (low ? c.up : v.up), y1: a.floor + 30, ...(wide && home ? { rate: low ? c.in : c.out } : {}),
    // (from far up the way the word's slab goes in only if the view may open further than it does elsewhere: 810 px, where 726 is the cap, 1.65)
    ...(!wide && home && o.lift > 0 && x < a.x + v.x0 - 150 ? { wide: 1.88 } : {}) };
}
/** the curtain, a step on: he has come past it once, or the hand comes up for him before he has, and it goes for good */
export function stepVeil(o: ArmsRun, dt: number, a: ArmsRow, x: number): void { if (o.veil < 1 || o.lift > 0 || x > a.x + ARMS.veil.past) o.veil = Math.max(0, o.veil - dt / ARMS.veil.fades); }
/** is he out of the way of the hand that comes over: not on it, not on the stone, not in the hollow. On the other hand he may stand */
export const clearOf = (a: ArmsRow, x: number, feet: number, half: number): boolean => {
  const d = x - a.x, up = a.floor - feet;
  return d + half < ARMS.left.x0 - 4 || d - half > ARMS.right.x0 - 2 || up > 130 || (d > ARMS.right.x0 - 13 && up >= ARMS.right.h - 1);
};
/** the open hand's top over the floor (px), `d` px from the hollow's middle: he walks over it, the stone rolls over it */
export const palmAt = (d: number): number => {
  const q = ARMS.left;
  return d <= q.x0 || d >= q.x1 ? 0 : q.h * Math.min(1, (d - q.x0) / q.ends, (q.x1 - d) / q.ends);
};
/** the floor on the way down and under the hands, over x */
export const armsFloor = (a: ArmsRow, x: number, open: boolean): number => a.way.y0 + (a.way.y1 - a.way.y0) * Math.max(0, Math.min(1, (x - a.way.x0) / (a.way.x1 - a.way.x0))) - (open ? palmAt(x - a.x) : 0);

/** the floors and walls it is made of, for the layout: the hand that stops it, the open hand in thin steps, the closed one (not there yet), the wall */
export interface ArmsIds { right: number; palm: number[]; fist: number; gate: number }
interface Box { x: number; y: number; width: number; height: number; broken?: true }
export function layArms(a: ArmsRow, add: (b: Box) => number): ArmsIds {
  const palm: number[] = [], n = Math.round((ARMS.left.x1 - ARMS.left.x0) / 6), w = (ARMS.left.x1 - ARMS.left.x0) / n;
  for (let k = 0; k < n; k++) { const d = ARMS.left.x0 + k * w; palm.push(add({ x: a.x + d, y: a.floor - palmAt(d + w / 2), width: w, height: 24 })); }
  return {
    right: add({ x: a.x + ARMS.right.x0, y: a.floor - ARMS.right.h, width: ARMS.right.x1 - ARMS.right.x0, height: ARMS.right.h }), palm,
    fist: add({ x: a.x + ARMS.fist.x0, y: a.floor - ARMS.fist.h, width: ARMS.right.x0 - ARMS.fist.x0, height: ARMS.fist.h, broken: true }),
    gate: add({ x: a.gate.x, y: a.gate.floor - a.gate.h, width: a.gate.w, height: a.gate.h }),
  };
}
