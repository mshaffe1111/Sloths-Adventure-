/**
 * lookAlong — ONE SLOW LOOK ALONG IT (ENG-W6TIDE; the lead, 12-23, for 6-1's and 6-2's crux): the picture leaves him once, travels along a named stretch, and
 * comes back. The world is held meanwhile, all of it, so nothing can touch him and nothing in the level's rhythm moves on. A tap or a step ends it at once (a last picture may ask for its first seconds: TravelRow.stays).
 *   a level's look (LookAlongRow)  once for each flag, as he STANDS on it: never on a put-back, never twice, never if the stretch is in his picture already;
 *                                  held sideways only where the row says so
 *   a wheel's look (wheels.ts)     the same travel, quick, along the pipe to what the wheel changed, and only the water runs on
 * The engine runs one (engine.ts startTravel, stepTravel); pieces/lookAlongPiece.ts asks for a level's. Pure. No stage id, world number or x of its own.
 */
import type { Platform } from './types.ts';

export interface Eye { x: number; y: number }
/** the picture's way: the middle of the picture goes through `path`, `go` s there, `hold` s on its end, `back` s home */
export interface TravelRow { /** (ENG-W5G) whatever he presses while it runs, a step or a jump, is done at once, on the next frame; the picture alone takes `quick` s home (TRAVEL.quick), engine.ts homeCamera */ keeps?: true; quick?: number; path: ReadonlyArray<readonly [number, number]>; go: number; hold: number; back: number; /** so long no press ends it (s; unset: any press does) */ stays?: number; /** from the way's end, after `stay` s, on to a second place in `on` s: `hold` is then on that one */ then?: { at: readonly [number, number]; stay: number; on: number }; /** the water goes on running while the rest is held (a wheel's) */ runs?: true; /** a line goes with it: its card stays up (SAY_LOOK) */ said?: true }
export interface Travel extends TravelRow {
  /** (ENG-W5G) the jump it keeps */
  flick?: { lean: -1 | 0 | 1; slant: -1 | 0 | 1 };
  /** the whole way, from where the picture stood; how far along it each point is, and its length (px) */
  pts: Array<readonly [number, number]>; at: number[]; len: number;
  t: number;
  /** a press ended it: when, and where the picture was */
  cut: { t: number; x: number; y: number } | null;
  from: Eye;
  /** with less motion asked for (the phone's setting): it cuts there and cuts back */
  still: boolean;
}
export const TRAVEL = { /** home after a press (s) */ quick: 0.3, /** its corners are rounded over this much of the way, a side (px) */ round: 90, /** it sets off and stops over this long (s), at the most a third of the way */ ease: 0.4 } as const;

export function startTravel(row: TravelRow, from: Eye, still: boolean): Travel | null {
  if (!row.path.length) return null;
  const pts: Array<readonly [number, number]> = [[from.x, from.y], ...row.path], at = [0];
  for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { ...row, pts, at, len: at[at.length - 1], t: 0, cut: null, from, still };
}
const soft = (u: number) => { const q = Math.max(0, Math.min(1, u)); return q * q * (3 - 2 * q); };
/** how far along a way of `secs` it is, `t` s in (0..1): off softly, level between, softly to rest */
export function travelled(t: number, secs: number): number {
  const e = Math.min(TRAVEL.ease, secs / 3), v = 1 / (secs - e);
  return t <= 0 ? 0 : t >= secs ? 1 : t < e ? (v * t * t) / (2 * e) : t > secs - e ? 1 - (v * (secs - t) ** 2) / (2 * e) : v * (t - e / 2);
}
/** the way `d` px along it */
export function along(l: Pick<Travel, 'pts' | 'at'>, d: number): [number, number] {
  let i = 1;
  while (i < l.pts.length - 1 && l.at[i] < d) i++;
  const a = l.pts[i - 1], b = l.pts[i], u = l.at[i] > l.at[i - 1] ? Math.max(0, Math.min(1, (d - l.at[i - 1]) / (l.at[i] - l.at[i - 1]))) : 1;
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
}
export const travelTime = (l: TravelRow): number => l.go + (l.then ? l.then.stay + l.then.on : 0) + l.hold + l.back;
const quickOf = (l: TravelRow): number => l.quick ?? TRAVEL.quick;
/** the picture's middle now */
export function travelEye(l: Travel): Eye {
  const home = (p: Eye, u: number): Eye => ({ x: p.x + (l.from.x - p.x) * soft(u), y: p.y + (l.from.y - p.y) * soft(u) }), last = l.pts[l.pts.length - 1], end = { x: last[0], y: last[1] };
  if (l.cut) return home(l.cut, (l.t - l.cut.t) / quickOf(l));
  const n = l.then, far = n ? { x: n.at[0], y: n.at[1] } : end, off = l.go + (n ? n.stay : 0), there = off + (n ? n.on : 0);
  if (l.still) return l.t >= travelTime(l) - 0.05 ? l.from : l.t < there ? end : far;
  if (l.t >= there + l.hold) return home(far, (l.t - there - l.hold) / l.back);
  if (n && l.t >= l.go) { const u = soft((l.t - off) / n.on); return { x: end.x + (far.x - end.x) * u, y: end.y + (far.y - end.y) * u }; }
  // (its corners rounded: the middle of a short stretch of the way, shorter near both its ends)
  const d = travelled(l.t / l.go, 1) * l.len, r = Math.min(TRAVEL.round, d, l.len - d);
  let x = 0, y = 0;
  for (let k = -3; k <= 3; k++) { const q = along(l, d + (k / 3) * r); x += q[0] / 7; y += q[1] / 7; }
  return { x, y };
}
/** one step, `press`: a new press came; false once the picture is home */
export function stepTravel(l: Travel, press: boolean, dt: number): boolean {
  const all = travelTime(l);
  if (press && !l.cut && l.t >= (l.stays ?? 0) && l.t < all - quickOf(l)) l.cut = l.still ? { t: l.t - quickOf(l), ...l.from } : { t: l.t, ...travelEye(l) };
  l.t += dt;
  return l.cut ? l.t < l.cut.t + quickOf(l) - 1e-6 : l.t < all - 1e-6;
}

/** A LINE THAT LOOKS AT WHAT IT SPEAKS OF (direct/lay.ts Say.look, ENG-W7DIG): over to it, long enough to see it, and home; none if it stands well inside his picture already. He stays in the picture at its edge, or nobody sees where it is from him */
export const SAY_LOOK = { go: 0.6, hold: 1.2, back: 0.5, /** well inside (px); and so far inside he is kept */ inside: 70, him: 90 } as const;
export function sayLook(at: readonly [number, number], v: { x: number; y: number; w: number; h: number }, him: Eye): TravelRow | null {
  const L = SAY_LOOK, near = (q: number, p: number, side: number) => { const far = Math.max(0, side / 2 - L.him); return Math.max(p - far, Math.min(p + far, q)); };
  if (at[0] > v.x + L.inside && at[0] < v.x + v.w - L.inside && at[1] > v.y + L.inside && at[1] < v.y + v.h - L.inside) return null;
  return { path: [[near(at[0], him.x, v.w), near(at[1], him.y, v.h)]], go: L.go, hold: L.hold, back: L.back, said: true };
}

// ───────────── a level's own
export interface LookAlongRow {
  /** the flag he stands at as it starts (its x), or the level's start, and the floor there */
  at: number;
  floor: number;
  /** where the middle of the picture goes, from his own picture on: the stretch, point by point */
  path: ReadonlyArray<readonly [number, number]>;
  /** px/s (ALONG.speed unset) */
  speed?: number;
  /** held sideways too, where the stretch does not fit there either */
  sideways?: true;
}
export const ALONG = {
  speed: 640, least: 400, most: 760, hold: 0.3, back: 0.5,
  /** he stands: this near the flag (px), this still (px/s), for this long (s) */
  near: 90, still: 12, settle: 0.25,
  /** the longest it may take, there and back (s): it never keeps his hands from him for long (the lead, 12-23) */
  longest: 2.6,
  /** a point is in his picture when it stands this far inside it (px) */
  inside: 30,
} as const;
/** a row's look, from his own picture's middle */
export function alongRow(r: LookAlongRow, from: Eye): TravelRow {
  let len = 0, a: readonly [number, number] = [from.x, from.y];
  for (const p of r.path) { len += Math.hypot(p[0] - a[0], p[1] - a[1]); a = p; }
  return { path: r.path, go: Math.min(ALONG.longest - ALONG.hold - ALONG.back, len / (r.speed ?? ALONG.speed) + TRAVEL.ease), hold: ALONG.hold, back: ALONG.back };
}
/** does all of the stretch stand in this picture already? */
export const inPicture = (r: LookAlongRow, v: { x: number; y: number; w: number; h: number }): boolean => r.path.every(([x, y]) => x > v.x + ALONG.inside && x < v.x + v.w - ALONG.inside && y > v.y + ALONG.inside && y < v.y + v.h - ALONG.inside);

/** what is wrong with a level's looks, in words (direct/lay.ts throws them) */
export function alongFaults(rows: readonly LookAlongRow[], platforms: readonly Platform[], flags: ReadonlyArray<{ x: number; y: number }>, world: { width: number; height: number }): string[] {
  const bad: string[] = [];
  rows.forEach((r, i) => {
    const name = `the look along from x ${r.at}`;
    if (rows.findIndex((q) => q.at === r.at && q.floor === r.floor) !== i) bad.push(`${name} is laid twice: one look for one flag`);
    if (!flags.some((f) => Math.abs(f.x - r.at) < 2 && Math.abs(f.y - r.floor) < 2)) bad.push(`${name}: no flag stands there on the floor at ${r.floor}, nor does he start there`);
    const on = platforms.find((p) => !p.broken && p.type === 'solid' && Math.abs(p.y - r.floor) < 2 && r.at > p.x && r.at < p.x + p.width);
    if (!on) bad.push(`${name}: its floor at ${r.floor} is no solid ground`);
    if (!r.path.length) { bad.push(`${name} goes nowhere`); return; }
    for (const [x, y] of r.path) if (x < 0 || y < 0 || x > world.width || y > world.height) { bad.push(`${name} leaves the world at ${x}, ${y}`); break; }
    const v = r.speed ?? ALONG.speed;
    if (!(v >= ALONG.least && v <= ALONG.most)) bad.push(`${name} goes at ${v} px/s: ${ALONG.least} (slower is a wait) to ${ALONG.most} (faster cannot be read)`);
    let len = 0, a: readonly [number, number] = [r.at, r.floor - 80];
    for (const p of r.path) { len += Math.hypot(p[0] - a[0], p[1] - a[1]); a = p; }
    const all = len / v + TRAVEL.ease + ALONG.hold + ALONG.back;
    if (all > ALONG.longest) bad.push(`${name} takes ${all.toFixed(1)} s, over ${ALONG.longest}: a shorter stretch, or a flag nearer to it`);
  });
  return bad;
}
