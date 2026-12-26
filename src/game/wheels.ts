/**
 * wheels — A WHEEL HE TURNS (World 6, ENG-W6TIDE): he pushes on against it, as he pushes through soft mud, and it goes round, for good. It says so once
 * (`wheel:<id>`), and what waits on it changes, near or far: a tide (tide.ts), a line. Then THE PICTURE FOLLOWS THE WATER along its pipe to what it changed,
 * shows it change, and comes back to him: at most LOOK.most s in all, the world held so nothing can touch him, and any press brings it home.
 *   no wheel turns back, and a wheel turned already spins when it is pushed, for the fun of it
 * Rules here, drawing in wheelsArt.ts, run by pieces/turnPiece.ts. No stage id, world number or x of its own.
 */
import type { TravelRow } from './lookAlong.ts';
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
  /** a second place it changed, farther on: the picture goes on there from the first and rests on it for the look's last `hold` s, all inside LOOK.most */
  then?: { x: number; y: number };
}
export interface WheelLaid extends WheelRow { /** its post's floor id: what he pushes against */ post: number }

export const WHEEL = {
  /** its post: what stands in his way (px). Low enough to hop over */
  w: 34, h: 78,
  /** he is at it within this much of its side (px), and pushes this long to turn it (s; Easy less) */
  near: 10, push: 0.7, easyPush: 0.5,
  /** let go, it holds what he has turned; turned, it spins on this long (s) */
  spin: 1.6,
} as const;
/** the picture's run (s) along the pipe: at `speed` px/s, between `least` and `far`; on what changed; home. Never over `most` in all (the lead, 12-23) */
export const LOOK = { speed: 1500, least: 0.7, far: 1.3, hold: 0.7, back: 0.5, most: 2.5, /** with a second place: how long on the first, how long on to it (s), and how far that may be (px) */ stay: 0.2, on: 0.4, on2: 1600 } as const;
/** how long a wheel's water and its picture take along its pipe (s) */
export function pipeTime(w: WheelRow): number {
  let len = 0;
  const p = w.pipe ?? [];
  for (let i = 1; i < p.length; i++) len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  return w.then ? LOOK.least : Math.max(LOOK.least, Math.min(LOOK.far, len / LOOK.speed));
}
/** the look a wheel's turning gives: along its pipe to what it changed (lookAlong.ts); null: it has no pipe */
export function wheelLook(w: WheelRow): TravelRow | null {
  if (!w.pipe?.length) return null;
  return { path: [...w.pipe, ...(w.shows ? [[w.shows.x, w.shows.y] as const] : [])], go: pipeTime(w), hold: LOOK.hold, back: LOOK.back, ...(w.then ? { then: { at: [w.then.x, w.then.y] as const, stay: LOOK.stay, on: LOOK.on } } : {}), runs: true };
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
    if (w.then) {
      const at = w.shows ? [w.shows.x, w.shows.y] : w.pipe?.[w.pipe.length - 1], far = at ? Math.hypot(w.then.x - at[0], w.then.y - at[1]) : 0;
      if (!at) bad.push(`${name} shows a second place and no first`);
      else if (far > LOOK.on2) bad.push(`${name}: its second place is ${Math.round(far)} px on from the first: at most ${LOOK.on2}, or nobody sees where the picture went`);
      if (w.then.x < 0 || w.then.y < 0 || w.then.x > world.width || w.then.y > world.height) bad.push(`${name}: its second place is out of the world`);
    }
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
