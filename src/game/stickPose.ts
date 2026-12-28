/**
 * stickPose — WHERE EACH PART OF THE STICK INSECT IS (stickInsect.ts; ENG-W9FIRE), one table for the gray and for the paint: its numbers are ART-W6's own (stickPaint.ts; the lead's yes, 12-27).
 * It hangs by THREE PAIRS of legs, the near one before its body and the far one behind it: hind, middle, fore. Each is a thigh from its hip up to the knee and a shin from there to the foot, closed round the bough over it. It walks
 * as insects do, three feet at a time: near hind, far middle, near fore, then the other three; a foot that has hold does not slide.
 * FEAR (`fear` 0..1): the whole of it hangs lower (`sinks`), its head drawn back and down. Never with him on it, or about to be: what he stands on stands where it is.
 * Pure: run and drawn by pieces/stickInsectPiece.ts.
 */
export const POSE = {
  /** the length its hips are said for (px): longer or shorter, they go in proportion */ long: 380,
  /** by pair: its hip from the tail end, its foot along the bough from there, and the way its knee looks; how far its hips lie under its back (px) */
  near: { deep: 15, legs: [{ hip: 84, foot: -24, knee: -1 }, { hip: 200, foot: 34, knee: 1 }, { hip: 320, foot: 36, knee: 1 }] },
  far: { deep: 10, legs: [{ hip: 104, foot: -2, knee: -1 }, { hip: 188, foot: -20, knee: -1 }, { hip: 304, foot: 8, knee: 1 }] },
  /** thigh and shin, under low leaves (112 px over its back) and high ones (250 px) */ bones: { low: { up: 112, thigh: 78, shin: 82 }, high: { up: 250, thigh: 128, shin: 144 } },
  /** the bough under the leaves: so thick, its middle so far over their underside (px) */ bough: { thick: 17, in: 6 },
  /** the middle of its head from the front end of its body and its back; in fear so much further back and down (px); half its width and height (62 x 55) */
  head: { x: 21, y: 20, back: 25, down: 11, rx: 31, ry: 27.5 },
  /** in fear it hangs so much lower (px; seen at phone size: the lead), and it is up again before he is on it: he is so near its end (px), and it goes so fast (a second) */ sinks: 24, within: 110, eases: 14,
  /** a foot swings within this share of a step, and comes down from the bough so far as it does (px) */ swing: 0.46, lifts: 12,
} as const;
export type Pt = readonly [number, number];
export interface LegPose { pair: 0 | 1 | 2; far: boolean; hip: Pt; knee: Pt; foot: Pt; /** the way its knee looks */ way: 1 | -1; /** it is off the bough just now, 0..1 */ up: number }
export interface StickPose { legs: LegPose[]; head: Pt }
/** what it shows: stiff with its eyes shut, as a branch; wide awake with fright; hiding; wincing; brave, more or less (`brave`); glad */
export type StickFace = 'asleep' | 'wide' | 'hides' | 'winces' | 'brave' | 'glad';
/** ALL A PAINTER NEEDS for one frame (stickInsectPiece.ts `look`): its body from x0 to x1, its back at y, as drawn; `turned` -1: the whole of it the other way round, about its middle (x0 to x1, the feet and the head are said unturned) */
export interface StickLook extends StickPose { x0: number; x1: number; y: number; thick: number; turned: 1 | -1; face: StickFace; /** how wide its eyes are open (0..1), where it looks (-1 back .. 1 ahead) */ brave: number; looks: number; /** its fear (0..1) */ hides: number;
  /** its leaf: none; a hat; pulled down over its face; open over its face and him; open over its tail end; and how far open (0..1) */ leaf: 'none' | 'hat' | 'down' | 'over' | 'tail'; open: number; /** an ember comes: its small leaves lie over */ wind: boolean; /** it flinches, or winces (0..1); how much of its marks is there yet (0..1) */ flinch: number; marks: ReadonlyArray<{ at: number; side: 1 | -1; t: number }>; marked: number; /** it shivers, or shakes itself: so far to the side (px) */ shake: number }
/** how far a foot is ahead of where it rests (px), and how high off its hold: it has gone `gone` px in steps of `stride`; `first`: one of the three that go first */
export function footAt(gone: number, stride: number, first: boolean): { ahead: number; up: number } {
  const u = gone / stride - Math.floor(gone / stride), v = Math.max(0, Math.min(1, (u - (first ? 0.02 : 0.52)) / POSE.swing)), s = v * v * (3 - 2 * v);
  return { ahead: stride * (s - u), up: Math.sin(Math.PI * v) };
}
const mix = (a: number, b: number, u: number) => a + (b - a) * Math.max(0, Math.min(1, u));
/** the two lengths of a leg that hangs from a bough so far over its back (px); a foot far out of reach has it longer, never torn */
export function bones(up: number): { thigh: number; shin: number } { const { low, high } = POSE.bones, u = (up - low.up) / (high.up - low.up); return { thigh: mix(low.thigh, high.thigh, u), shin: mix(low.shin, high.shin, u) }; }
/** the knee between hip and foot: two lengths, the side it looks to */
export function kneeOf(hip: Pt, foot: Pt, thigh: number, shin: number, way: 1 | -1): Pt {
  const dx = foot[0] - hip[0], dy = foot[1] - hip[1], d = Math.max(1, Math.hypot(dx, dy)), k = Math.max(1, d / (thigh + shin - 0.5)), a = thigh * k, b = shin * k, m = Math.max(-a, Math.min(a, (a * a - b * b + d * d) / (2 * d))), h = Math.sqrt(Math.max(0, a * a - m * m));
  const n = [-dy / d, dx / d] as const, side = Math.sign(n[0]) === way ? 1 : -1; return [hip[0] + (dx / d) * m + n[0] * h * side, hip[1] + (dy / d) * m + n[1] * h * side];
}
/** every part of it: from x0 to x1, its back at y as drawn; the bough's middle over a place; how far it has gone, how afraid it is */
export function stickPose(x0: number, x1: number, y: number, bough: (x: number) => number, gone: number, stride: number, fear: number): StickPose {
  const k = (x1 - x0) / POSE.long, legs: LegPose[] = [];
  for (const far of [true, false]) { const S = far ? POSE.far : POSE.near; S.legs.forEach((q, i) => {
    const hip: Pt = [x0 + q.hip * k, y + S.deep], { ahead, up } = footAt(gone, stride, far === (i === 1)), fx = hip[0] + q.foot + ahead, top = bough(fx), foot: Pt = [fx, top + POSE.lifts * up], { thigh, shin } = bones(y - POSE.sinks * fear - top - POSE.bough.in);
    legs.push({ pair: i as 0 | 1 | 2, far, hip, knee: kneeOf(hip, foot, thigh, shin, q.knee), foot, way: q.knee, up });
  }); }
  return { legs, head: [x1 + POSE.head.x - POSE.head.back * fear, y + POSE.head.y + POSE.head.down * fear] };
}
