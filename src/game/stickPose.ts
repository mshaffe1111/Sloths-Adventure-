/**
 * stickPose — WHERE EACH PART OF THE STICK INSECT IS (stickInsect.ts; ENG-W9FIRE), one table for the gray and for the paint: its numbers are ART-W6's own (reference/art/w9-stick/stick.py LEGS, scene.py HIPS; the lead's yes, 12-27).
 * It hangs by THREE PAIRS of legs, the near one before its body and the far one behind it: hind, middle, fore. Each is a thigh from its hip up to the knee and a shin from there to the foot, that has hold of the bough over it. It walks
 * as insects do, three feet at a time: near hind, far middle, near fore, then the other three; a foot that has hold does not slide.
 * FEAR (`fear` 0..1): the knees fold down to its body, the head draws back and down, and the whole of it hangs a third of its own thickness lower (`sinks`). Never with him on it, or about to be: what he stands on stands where it is.
 * Pure: run and drawn by pieces/stickInsectPiece.ts.
 */
export const POSE = {
  /** the length its hips are said for (px) */ long: 380,
  /** its hips along its body from the tail, how far under its back, and the far one so much further on (px) */ hips: [84, 196, 322], deep: 14, far: 15,
  /** hip to knee, and hip to foot along the bough, by pair, near and far; and in fear (px) */
  legs: [
    { near: { knee: [-56, -36], foot: -40, fold: [-48, -20], hold: -22 }, far: { knee: [-38, -52], foot: -12, fold: [-34, -34], hold: -4 } },
    { near: { knee: [-46, -40], foot: -34, fold: [-46, -22], hold: -20 }, far: { knee: [48, -44], foot: 36, fold: [46, -26], hold: 22 } },
    { near: { knee: [46, -38], foot: 12, fold: [44, -22], hold: 8 }, far: { knee: [44, -58], foot: 42, fold: [42, -40], hold: 34 } },
  ],
  /** from its hip to the bough the legs are said for (px): under higher leaves its knees are higher by a share of what is more */ reach: 126, share: 0.42,
  /** the middle of its head from the front end of its body and its back; in fear so much further back and down (px); half its width and height (62 x 55) */
  head: { x: 18, y: 15, back: 8, down: 8, rx: 31, ry: 27.5 },
  /** in fear it hangs so much lower (px), and it is up again before he is on it: he is so near its end (px), and it goes so fast (a second) */ sinks: 13, near: 60, eases: 11,
  /** a foot swings within this share of a step, and comes down from the bough so far as it does (px) */ swing: 0.46, lifts: 12,
} as const;
export type Pt = readonly [number, number];
export interface LegPose { pair: 0 | 1 | 2; far: boolean; hip: Pt; knee: Pt; foot: Pt; /** it is off the bough just now, 0..1 */ up: number }
export interface StickPose { legs: LegPose[]; head: Pt }
/** how far a foot is ahead of where it rests (px), and how high off its hold: it has gone `gone` px in steps of `stride`; `first`: one of the three that go first */
export function footAt(gone: number, stride: number, first: boolean): { ahead: number; up: number } {
  const u = gone / stride - Math.floor(gone / stride), v = Math.max(0, Math.min(1, (u - (first ? 0.02 : 0.52)) / POSE.swing)), s = v * v * (3 - 2 * v);
  return { ahead: stride * (s - u), up: Math.sin(Math.PI * v) };
}
/** every part of it: from x0 to x1, its back at y as drawn; the bough over a place; how far it has gone, how afraid it is */
export function stickPose(x0: number, x1: number, y: number, bough: (x: number) => number, gone: number, stride: number, fear: number): StickPose {
  const k = (x1 - x0) / POSE.long, mix = (a: number, b: number) => a + (b - a) * fear, legs: LegPose[] = [];
  for (const far of [true, false]) POSE.legs.forEach((p, i) => {
    const q = far ? p.far : p.near, hip: Pt = [x0 + POSE.hips[i] * k + (far ? POSE.far : 0), y + POSE.deep], { ahead, up } = footAt(gone, stride, far === (i === 1)), fx = hip[0] + mix(q.foot, q.hold) + ahead, top = bough(fx), more = hip[1] - top - POSE.reach;
    legs.push({ pair: i as 0 | 1 | 2, far, hip, knee: [hip[0] + mix(q.knee[0], q.fold[0]) + ahead * 0.45, hip[1] + mix(q.knee[1], q.fold[1]) - more * POSE.share * (1 - 0.6 * fear)], foot: [fx, top + POSE.lifts * up], up });
  });
  return { legs, head: [x1 + POSE.head.x - POSE.head.back * fear, y + POSE.head.y + POSE.head.down * fear] };
}
