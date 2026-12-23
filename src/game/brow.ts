/**
 * THE BROW, 7-9's last hall: HE HAS TO BE LEVEL. The rule is DIRECT-54's, number for number (qa-reports/DIRECT-79/hall9/rule.cjs, ca9a7ea0ff; held against it in brow.test.ts).
 * The great face lies across the hall and tips. On its flat top: Pokey, and the three who always stand behind him on the middle's side, so they count too. Four fingertips show in a
 * wall for one breath; then a part of him slides in UNDER that end and lifts it. So: run TO the hand. As it slides on to its place the lift fades, and he has to come back with it.
 * Level: the frown goes smooth and the face sinks on to his own body. Tipped right over: the part goes back and comes again; nobody is hurt, and it is kinder each time.
 * x from the middle of the face (px, right is +); y its own measure down, `notch` a part. Pure: no canvas, no engine, no stage. pieces/browRoom.ts runs it, browArt.ts draws it.
 */
import type { Platform } from './types.ts';

export const BROW = {
  half: 230, edge: 216, march: 190, lag: 0.5, gap: 32, breath: 2, breathEasy: 2.5,
  /** weight times distance that is a tilt of 1; how much kinder after each one lost here; Easy's start */
  tips: 240, kind: 0.6, easy: 1.15,
  /** level is this wide, part by part (px to each side of the right spot) */
  wide: [40, 38, 36, 34, 32],
  /** it leans with this lag (s); sinks at this pace, this far a part; right over for this long and it slides back, up again in this long */
  slow: 0.8, sink: 48, notch: 100, over: 0.45, home: 1.5,
  /** where a part lifts, how far it slides on, and how long it takes to get its grip (px, px, s) */
  at: 215, creep: 150, grab: 0.35,
} as const;
/** what slides in, in its order: the part, from which side (-1 left), how heavy (he is 1) */
export const PARTS = [['foot', -1, 1.3], ['knee', 1, 1.8], ['belt', 1, 2.0], ['chest', -1, 2.2], ['hand', 1, 2.5]] as const;
export type PartName = (typeof PARTS)[number][0];
export type BrowEvent = 'tips' | 'shoves' | 'place' | 'slides' | 'again' | 'whole';

export interface BrowRun {
  t: number; easy: boolean;
  three: Array<{ x: number; goes: boolean }>;
  tilt: number; y: number;
  /** how many parts lie in their place; the one that comes, and since when (s) */
  n: number; part: { t: number } | null;
  over: number; lost: number; here: number; back: number;
  /** since he is whole (s); 0: not yet */
  done: number;
  log: Array<[number, number]>;
}
export const newBrow = (easy: boolean, x = 0): BrowRun => ({ t: 0, easy, three: [1, 2, 3].map((k) => ({ x: x - k * BROW.gap, goes: false })), tilt: 0, y: 0, n: 0, part: null, over: 0, lost: 0, here: 0, back: 0, done: 0, log: [[0, x]] });
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** where it lifts: at the very end first, and as the face sinks it slides on toward its place under the middle */
export const gripAt = (s: BrowRun): number => BROW.at - BROW.creep * clamp((s.y - s.n * BROW.notch) / BROW.notch, 0, 1);
export const tipsOf = (s: BrowRun): number => BROW.tips * (1 + BROW.kind * Math.min(4, s.here + (s.easy && s.here ? 1 : 0))) * (s.easy ? BROW.easy : 1);
export const breathOf = (s: BrowRun): number => (s.easy ? BROW.breathEasy : BROW.breath);
export const levelOf = (s: BrowRun): number => (BROW.wide[Math.min(4, s.n)] * (s.easy ? 1.25 : 1) * 4) / tipsOf(s);
/** where he must stand so that it lies level, the three being on that side of him (-1 left, 1 right) */
export const levelAt = (n: number, side: number, at: number = BROW.at): number => (PARTS[n][1] * PARTS[n][2] * at) / 4 - side * 48;
/** the sum of who stands where, and what lifts under the end */
function turn(s: BrowRun, x: number, air: boolean): number {
  let T = s.three.reduce((a, q) => a + q.x, 0) + (air ? 0 : x);
  if (s.part && s.part.t > breathOf(s)) T -= PARTS[s.n][1] * PARTS[s.n][2] * gripAt(s) * Math.min(1, (s.part.t - breathOf(s)) / BROW.grab);
  return T;
}
/** on foot, down a steep tilt he slides a little (px/s); while it slides back its tilt is already less by this step */
export const slopeOf = (s: BrowRun, dt: number): number => { const tilt = s.back > 0 ? s.tilt * Math.exp(-dt * 4) : s.tilt; return Math.abs(tilt) > 0.8 && !s.done ? tilt * 60 * 2.2 : 0; };

export function stepBrow(s: BrowRun, dt: number, x: number, air: boolean): BrowEvent[] {
  const out: BrowEvent[] = [], slope = slopeOf(s, dt);
  s.t += dt;
  const walk = (q: { x: number; goes: boolean }, to: number, slack: number) => { const m = to - q.x; q.goes = Math.abs(m) > slack; if (q.goes) q.x += Math.sign(m) * Math.min(BROW.march * dt, Math.abs(m)); };
  if (s.done) {
    s.done += dt; s.tilt *= Math.exp(-dt * 3);
    s.three.forEach((q, i) => walk(q, x + (x < 0 ? 1 : -1) * BROW.gap * (i + 1), 3));
    return out;
  }
  if (s.back > 0) {
    const to = s.n * BROW.notch;
    s.back -= dt; s.tilt *= Math.exp(-dt * 4); s.y += (to - s.y) * Math.min(1, dt * 5);
    if (s.back <= 0) { s.y = to; s.part = { t: 0 }; out.push('again', 'tips'); }
  }
  s.log.push([s.t, x]);
  while (s.log.length > 1 && s.log[1][0] <= s.t - BROW.lag) s.log.shift();
  const seen = s.log[0][1], d = seen < 0 ? 1 : -1;
  s.three.forEach((q, i) => { walk(q, seen + d * BROW.gap * (i + 1), 3); q.x = clamp(q.x + slope * dt, -BROW.edge - 8, BROW.edge + 8); });
  if (s.back > 0) return out;
  if (!s.part) { s.part = { t: 0 }; out.push('tips'); }
  const b = breathOf(s), was = s.part.t;
  s.part.t += dt;
  if (was <= b && s.part.t > b) out.push('shoves');
  s.tilt += (clamp(turn(s, x, air) / tipsOf(s), -1.6, 1.6) - s.tilt) * Math.min(1, dt / BROW.slow);
  if (s.part.t > b + BROW.grab && Math.abs(s.tilt) < levelOf(s)) {
    s.y += BROW.sink * dt;
    if (s.y >= (s.n + 1) * BROW.notch) {
      s.y = (s.n + 1) * BROW.notch; s.n++; s.here = 0; s.part = null; out.push('place');
      if (s.n >= PARTS.length) { s.done = 0.01; out.push('whole'); }
    }
  }
  s.over = Math.abs(s.tilt) >= 1 ? s.over + dt : 0;
  if (s.over > BROW.over) { s.over = 0; s.lost++; s.here++; s.back = BROW.home; s.part = null; out.push('slides'); }
  return out;
}

// ───────────────────────────── in the world ─────────────────────────────
/** the face, how far it sinks a part (px), the hall round it, and how deep it lies in the end: his whole body under it */
export const FACE = { w: 460, h: 236, step: 210, hall: 660 } as const;
export const BODY = [['foot', 64], ['knee', 84], ['belt', 54], ['chest', 150]] as const;
export const FLOOR = PARTS.length * FACE.step + FACE.h - 8 + 64 + 84 + 54 + 150 - 24;
/** the angle that is drawn and stood on (radians): what lies level looks level */
export const angle = (tilt: number): number => 0.15 * tilt * Math.pow(Math.abs(tilt), 0.6);
export const topOf = (s: BrowRun): number => (s.y / BROW.notch) * FACE.step;
/** the face's top at x (px from its top at rest) */
export const surface = (s: BrowRun, x: number): number => topOf(s) + x * Math.tan(angle(s.tilt));
/** the end, since he is whole (s): the view goes back, the eyes open, and for two seconds there is nothing else on the screen (the lead, 6:05 PM); then the word, the moss, and it is over */
export const END = { back: [0.4, 1.7], eyes: [1.8, 2.6], good: 4.6, moss: 5.4, over: 7.6 } as const;
/** its place in a level: the middle of the face and its top as it lies at first */
export interface BrowPlace { x: number; y: number }
export interface BrowLaid extends BrowPlace { plat: number }
export function layBrow(r: BrowPlace, add: (q: Omit<Platform, 'id'>) => Platform): BrowLaid {
  const H = FACE.hall / 2, solid = { type: 'solid', style: 'moss_stone', art: 'kit' } as const, block = (x0: number, x1: number, y0: number, y1: number) => add({ ...solid, x: r.x + x0, y: r.y + y0, width: x1 - x0, height: y1 - y0 } as Omit<Platform, 'id'>);
  block(-H - 60, -H, -700, FLOOR);
  block(H, H + 60, -700, FLOOR);
  block(-H - 60, H + 60, FLOOR, FLOOR + 700);
  return { ...r, plat: block(-BROW.half, BROW.half, 0, 50).id };
}
