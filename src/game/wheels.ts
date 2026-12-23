/**
 * wheels — A WHEEL HE TURNS (World 6, ENG-W6TIDE): he pushes on against it, as he pushes through soft mud, and it goes round, for good. It says so once
 * (`wheel:<id>`), and what waits on it changes, near or far: a tide (tide.ts), a line. Then THE PICTURE FOLLOWS THE WATER along its pipe to what it changed,
 * shows it change, and comes back to him: at most LOOK.most s in all, the world held so nothing can touch him, and any press brings it home.
 *   no wheel turns back, and a wheel turned already spins when it is pushed, for the fun of it
 * Rules here, drawing in wheelsArt.ts, run by pieces/turnPiece.ts. No stage id, world number or x of its own.
 */
import type { Platform } from './types.ts';

export interface WheelRow {
  id: string;
  /** the middle of its foot, and the floor it stands on */
  x: number;
  floor: number;
  /** the pipe its water runs along, from the wheel to what it changes (points, world px). The picture follows it */
  pipe?: ReadonlyArray<readonly [number, number]>;
  /** where the picture comes to rest: the middle of what changes. Unset: the pipe's end */
  shows?: { x: number; y: number };
}
export interface WheelLaid extends WheelRow { /** its post's floor id: what he pushes against */ post: number }

export const WHEEL = {
  /** its post: what stands in his way (px). Low enough to hop over */
  w: 34, h: 84,
  /** he is at it within this much of its side (px), and pushes this long to turn it (s; Easy less) */
  near: 10, push: 0.7, easyPush: 0.5,
  /** let go, it holds what he has turned; turned, it spins on this long (s) */
  spin: 1.6,
} as const;
/** the picture's run (s): along the pipe at `speed` px/s between `least` and `far`, on what changed, and home; a press after `free` s takes it home in `quick` */
export const LOOK = { speed: 1500, least: 0.7, far: 1.35, hold: 0.95, back: 0.6, quick: 0.3, free: 0.25, most: 3 } as const;

export interface FlowLook {
  /** the pipe's points, how far along it each is, and its length (px) */
  pts: ReadonlyArray<readonly [number, number]>; at: number[]; len: number;
  /** how long the way there takes (s), how long it has run, and once a press ended it: when, and where the picture was */
  go: number; t: number; cut: { t: number; x: number; y: number } | null;
  /** where it started from, and where it rests (the view's middle) */
  from: { x: number; y: number }; rest: { x: number; y: number };
  /** with less motion asked for (the phone's setting): it cuts there and cuts back */
  still: boolean;
}
export function startFlow(w: WheelRow, from: { x: number; y: number }, still: boolean): FlowLook | null {
  if (!w.pipe?.length) return null;
  const at = [0];
  for (let i = 1; i < w.pipe.length; i++) at.push(at[i - 1] + Math.hypot(w.pipe[i][0] - w.pipe[i - 1][0], w.pipe[i][1] - w.pipe[i - 1][1]));
  const len = at[at.length - 1], end = w.pipe[w.pipe.length - 1];
  return { pts: w.pipe, at, len, go: Math.max(LOOK.least, Math.min(LOOK.far, len / LOOK.speed)), t: 0, cut: null, from, rest: w.shows ?? { x: end[0], y: end[1] }, still };
}
const ease = (u: number) => { const q = Math.max(0, Math.min(1, u)); return q * q * (3 - 2 * q); };
/** the pipe `d` px along */
export function alongPipe(l: Pick<FlowLook, 'pts' | 'at' | 'len'>, d: number): [number, number] {
  let i = 1;
  while (i < l.pts.length - 1 && l.at[i] < d) i++;
  const [a, b] = [l.pts[i - 1], l.pts[i]], u = l.at[i] > l.at[i - 1] ? Math.max(0, Math.min(1, (d - l.at[i - 1]) / (l.at[i] - l.at[i - 1]))) : 1;
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
}
export const flowTime = (l: FlowLook): number => l.go + LOOK.hold + LOOK.back;
/** the view's middle now */
export function flowEye(l: FlowLook): { x: number; y: number } {
  if (l.cut) { const u = ease((l.t - l.cut.t) / LOOK.quick); return { x: l.cut.x + (l.from.x - l.cut.x) * u, y: l.cut.y + (l.from.y - l.cut.y) * u }; }
  if (l.still) return l.t < flowTime(l) - 0.02 ? l.rest : l.from;
  if (l.t >= l.go + LOOK.hold) { const u = ease((l.t - l.go - LOOK.hold) / LOOK.back); return { x: l.rest.x + (l.from.x - l.rest.x) * u, y: l.rest.y + (l.from.y - l.rest.y) * u }; }
  // (out of his own picture onto the pipe, along it with the water, and off it onto what it changes)
  const u = ease(l.t / l.go), [x, y] = alongPipe(l, u * l.len), a = Math.min(1, u / 0.2), b = Math.max(0, (u - 0.75) / 0.25);
  const px = l.from.x + (x - l.from.x) * ease(a), py = l.from.y + (y - l.from.y) * ease(a);
  return { x: px + (l.rest.x - px) * ease(b), y: py + (l.rest.y - py) * ease(b) };
}
/** one step, `press`: a new press came; false once the picture is back on him */
export function stepFlow(l: FlowLook, press: boolean, dt: number): boolean {
  const all = flowTime(l);
  l.t += dt;
  if (press && !l.cut && l.t > LOOK.free && l.t < all - LOOK.quick) l.cut = l.still ? { t: l.t - LOOK.quick, ...l.from } : { t: l.t, ...flowEye(l) };
  return l.cut ? l.t < l.cut.t + LOOK.quick - 1e-6 : l.t < all - 1e-6;
}

/** what is wrong with a stage's wheels, in words (direct/lay.ts throws them); `used`: the wheels a tide or a line waits on */
export function wheelFaults(rows: readonly WheelLaid[], platforms: readonly Platform[], used: ReadonlySet<string>, world: { width: number; height: number }): string[] {
  const bad: string[] = [], solid = platforms.filter((p) => p.type === 'solid' && !p.broken);
  rows.forEach((w, i) => {
    const name = `wheel '${w.id}'`;
    if (rows.findIndex((q) => q.id === w.id) !== i) bad.push(`${name}: its id is used twice`);
    if (!used.has(w.id)) bad.push(`${name} changes nothing: no tide, bucket or line waits on it`);
    if (!solid.some((p) => p.id !== w.post && Math.abs(p.y - w.floor) < 2 && w.x - 60 >= p.x && w.x + 60 <= p.x + p.width)) bad.push(`${name} has no floor under it at x ${w.x}, 60 px a side`);
    const over = solid.find((p) => p.id !== w.post && p.x < w.x + 70 && p.x + p.width > w.x - 70 && p.y < w.floor - 2 && p.y + p.height > w.floor - 150);
    if (over) bad.push(`${name} stands in the wood at x ${Math.round(over.x)}: 150 px of room over its floor, 70 a side`);
    for (const [x, y] of w.pipe ?? []) if (x < 0 || y < 0 || x > world.width || y > world.height) { bad.push(`${name}: its pipe leaves the world at ${x}, ${y}`); break; }
    if (w.pipe && w.pipe.length < 2) bad.push(`${name}: a pipe is two points or more`);
    if (w.pipe && Math.hypot(w.pipe[0][0] - w.x, w.pipe[0][1] - w.floor) > 220) bad.push(`${name}: its pipe starts ${Math.round(Math.hypot(w.pipe[0][0] - w.x, w.pipe[0][1] - w.floor))} px from it: under 220, or nobody sees that it is its own`);
    if (w.shows && !w.pipe) bad.push(`${name} shows a place and has no pipe to follow there`);
  });
  return bad;
}

// ───────────── the bucket chain a wheel sets going (6-7's climb that becomes a ride)
/** buckets on one rope, one under the next, every one the same: still until its wheel is turned, then up at one slow speed and never stopping */
export interface BucketRow { id: string; /** the wheel that sets it going */ wheel: string; /** the middle of its rope */ x: number; /** how wide a bucket is to stand in */ w?: number; /** where a bucket comes out below, and goes over above (its floor's y) */ bottom: number; top: number; /** how far apart (px), and how fast (px/s) */ every?: number; speed?: number }
export interface BucketLaid extends BucketRow { ids: number[] }
export const BUCKET = { w: 116, h: 46, every: 260, speed: 74, most: 90, /** at the top he has this long (s) at the least to step off beside a ledge */ off: 1.6, ease: 1.2 } as const;
export const bucketCount = (b: BucketRow): number => Math.max(2, Math.ceil((b.bottom - b.top) / (b.every ?? BUCKET.every)));
/** a bucket's floor, the chain having run `d` px */
export function bucketY(b: BucketRow, i: number, d: number): number {
  const every = b.every ?? BUCKET.every, all = bucketCount(b) * every, q = (((i * every + d) % all) + all) % all;
  return b.bottom - q;
}
export function bucketFaults(rows: readonly BucketLaid[], platforms: readonly Platform[], wheels: readonly WheelRow[]): string[] {
  const bad: string[] = [], mine = new Set(rows.flatMap((b) => b.ids)), solid = platforms.filter((p) => p.type === 'solid' && !p.broken && !mine.has(p.id));
  for (const b of rows) {
    const name = `buckets '${b.id}'`, w = b.w ?? BUCKET.w, v = b.speed ?? BUCKET.speed, every = b.every ?? BUCKET.every, x0 = b.x - w / 2, x1 = b.x + w / 2;
    if (!wheels.some((q) => q.id === b.wheel)) bad.push(`${name} wait on wheel '${b.wheel}', which this level does not lay`);
    if (!(v >= 40 && v <= BUCKET.most)) bad.push(`${name}: ${v} px/s: 40 to ${BUCKET.most}`);
    if (!(every >= 200 && every / v <= 5)) bad.push(`${name}: one every ${every} px at ${v} px/s: 200 px or more (room to stand under the next), and one at least every 5 s`);
    if (w < 90) bad.push(`${name}: ${w} px wide: 90 or more`);
    if (b.bottom - b.top < every) bad.push(`${name} rise ${b.bottom - b.top} px, less than from one to the next`);
    const near = (p: Platform) => Math.max(p.x - x1, x0 - p.x - p.width);
    const on = solid.some((p) => near(p) > -1 && near(p) <= 90 && p.y <= b.bottom - 20 && p.y >= b.top), off = solid.some((p) => near(p) > -1 && near(p) <= 90 && p.y >= b.top + v * BUCKET.off && p.y <= b.top + v * BUCKET.off + 260);
    if (!on) bad.push(`${name}: no floor beside them, within 90 px, to step on from`);
    if (!off) bad.push(`${name}: no floor beside them near the top to step off onto: ${Math.round(v * BUCKET.off)} to ${Math.round(v * BUCKET.off + 260)} px under where they go over`);
    const roof = solid.find((p) => p.x < x1 && p.x + p.width > x0 && p.y + p.height > b.top - 110 && p.y < b.bottom - BUCKET.h);
    if (roof) bad.push(`${name} run into the wood at x ${Math.round(roof.x)}, y ${Math.round(roof.y)}`);
  }
  return bad;
}
