/**
 * HOW OFTEN AN IMPERFECT THUMB IS UNDERSTOOD (ENG-W5D, for the lead's order of 12-28): uneven strokes through the phone's own chain (touchRig.ts: TouchGestures -> InputEngine -> the engine) on a virtual
 * clock, so a thousand take seconds and always the same ones. The upper half is meant (lost: nothing came of it), the lower half is not (wrong: he did what the thumb never asked).
 *   npx tsx tools/qa/strokeTable.ts [--n 200] [--only <words>] [--json]
 */
import { TouchRig, type TouchEv } from '../../src/game/touchRig.ts';
import type { Platform, Rope, Vine } from '../../src/game/types.ts';

import { pathToFileURL } from 'node:url';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const Y = 2000, VX = 1500, floor = { id: 1, x: 0, y: Y, width: 4000, height: 600, type: 'solid' } as Platform, vine = { id: 1, x: VX, topY: Y - 700, bottomY: Y, swaySpeed: 0, swayPhase: 0, vineType: 'tree_climb' } as unknown as Vine, liana = { id: 2, x: 2600, topY: Y - 700, bottomY: Y - 300, swaySpeed: 1, swayPhase: 0, vineType: 'swing_liana' } as unknown as Vine, rope: Rope = { id: 3, x0: 2900, x1: 3700, y: Y - 380, g0: Y, g1: Y, required: true };
const PHONES = [390, 844] as const;
export let s = 1; export const seed = (n: number) => { s = n; }; export const rnd = (a: number, b: number) => { s = (s * 16807) % 2147483647; return a + (b - a) * (s / 2147483647); }, sg = () => (rnd(0, 1) < 0.5 ? -1 : 1), deg = Math.PI / 180;

/** one finger: lies `rest` ms with a tremble, then goes `d` px at `lean` degrees off straight up in `ms`, bowed, and stays `hold` ms */
export function finger(id: number, x: number, y: number, q: { rest?: number; d: number; lean: number; ms: number; hold: number; from?: number }): TouchEv[] {
  const out: TouchEv[] = [], rest = q.rest ?? rnd(0, 50), dx = Math.sin(q.lean * deg) * q.d, dy = -Math.cos(q.lean * deg) * q.d, bow = rnd(-6, 6), t0 = q.from ?? 0, end = rest + q.ms + q.hold;
  let last = [x, y];
  for (let t = 0; t <= end; t += rnd(8, 17)) {
    const u = Math.max(0, Math.min(1, (t - rest) / q.ms)), e = u * u * (3 - 2 * u), b = Math.sin(Math.PI * u) * bow, k = t === 0 ? 0 : 1;
    last = [x + dx * e + k * rnd(-1, 1) - (dy / (q.d || 1)) * b * 0.5, y + dy * e + k * rnd(-1, 1)];
    out.push({ t: t0 + t, k: t === 0 ? 'd' : 'm', id, x: last[0], y: last[1] });
  }
  out.push({ t: t0 + end + 2, k: 'u', id, x: last[0], y: last[1] });
  return out;
}
/** as a browser hands a finger over (READ-2, 12-28): nothing of its first 15 px, and then all of them in one jump; one that never goes so far is where it is only as it lifts */
export function held(evs: TouchEv[]): TouchEv[] {
  const from = new Map<number, TouchEv>(), free = new Set<number>();
  return evs.filter((e) => { if (e.k === 'd') { from.set(e.id, e); return true; } if (e.k !== 'm' || free.has(e.id)) return true; const d = from.get(e.id)!; if (Math.hypot(e.x - d.x, e.y - d.y) < 15) return false; free.add(e.id); return true; });
}
/** a thumb that pumps a swing: to and fro, a rest at some turns, each stroke bowing up a little at its end; it lifts somewhere */
function pumps(id: number, x: number, y: number, most = 6): TouchEv[] {
  const out: TouchEv[] = [{ t: 0, k: 'd', id, x, y }]; let t = rnd(0, 200), px = x, py = y, way = sg(); const go = (nx: number, ny: number) => { out.push({ t, k: 'm', id, x: nx, y: ny }); };
  for (let k = 0, n = Math.round(rnd(Math.min(3, most), most)); k < n; k++, way = -way) {
    const d = rnd(45, 110) * way, up = rnd(-8, 28), ms = rnd(180, 480), rest = rnd(0, 1) < 0.5 ? 0 : rnd(80, 300);
    for (let e = 0; e < ms; e += rnd(8, 17)) { const u = e / ms, q = u * u * (3 - 2 * u); go(px + d * q + rnd(-1, 1), py - up * u * u + rnd(-1, 1)); t += rnd(8, 17); }
    px += d; py -= up * rnd(0.3, 1); for (const t1 = t + rest; t < t1; t += rnd(8, 17)) go(px + rnd(-1, 1), py + rnd(-1, 1));
  }
  out.push({ t: t + rnd(2, 120), k: 'u', id, x: out[out.length - 1].x, y: out[out.length - 1].y }); return out;
}
/** through these places, [ms, x, y] from the last, each stroke eased and trembling */
function path(id: number, x: number, y: number, legs: Array<[number, number, number]>, t = 0): TouchEv[] {
  const out: TouchEv[] = [{ t, k: 'd', id, x, y }]; let px = x, py = y;
  for (const [ms, dx, dy] of legs) { const t0 = t; for (t += rnd(8, 17); t < t0 + ms; t += rnd(8, 17)) { const u = (t - t0) / ms, e = u * u * (3 - 2 * u); out.push({ t, k: 'm', id, x: px + dx * e + rnd(-1, 1), y: py + dy * e + rnd(-1, 1) }); } t = t0 + ms; px += dx; py += dy; }
  out.push({ t: t + 4, k: 'u', id, x: px, y: py }); return out;
}
export const drifts = (w: number) => { const o = runs(w).slice(0, 5); let x = w * 0.2 + 44, y = 600; for (let t = 90; t < 2500; t += 16) { x += rnd(-1.6, 1.6); y += rnd(-1.7, 1.6); o.push({ t, k: 'm', id: 1, x, y }); } o.push({ t: 2501, k: 'u', id: 1, x, y }); return o; };
/** he sets out: the thumb lands, goes down a little and round to the side */
const hooks = (w: number) => { const d = sg(); return path(1, w * 0.35, 600, [[rnd(50, 120), d * rnd(8, 22), rnd(6, 20)], [rnd(80, 200), d * rnd(35, 70), rnd(-6, 14)], [rnd(300, 900), rnd(-6, 6), rnd(-4, 12)]]); };
/** to and fro, rolling down the glass as it turns */
export const rolls = (w: number) => { let d = sg(); const legs: Array<[number, number, number]> = [[rnd(80, 160), d * rnd(35, 60), rnd(0, 14)]]; for (let k = 0; k < 4; k++) { legs.push([rnd(150, 500), rnd(-5, 5), rnd(-3, 8)]); d = -d as 1 | -1; legs.push([rnd(100, 260), d * rnd(55, 110), rnd(-18, 30)]); } return path(1, w * 0.35, 560, legs); };
/** flicks up, one after the other, and home again each time, or a little below */
export const homes = (w: number) => { const legs: Array<[number, number, number]> = []; for (let k = 0; k < 4; k++) { const up = rnd(40, 85), side = rnd(-14, 14); legs.push([rnd(70, 150), side, -up], [rnd(20, 250), 0, 0], [rnd(90, 300), -side, up + rnd(-10, 10)], [rnd(100, 500), 0, 0]); } return path(1, w * 0.35, 640, legs); };
type At = 'floor' | 'foot' | 'beside' | 'vine' | 'liana' | 'rope';
interface Row { name: string; at: At; meant: boolean; evs(w: number): TouchEv[]; did(q: Seen): boolean; /** when his stroke itself begins (ms) */ off?: number }
interface Seen { x: number; ran: number; left: boolean; climbed: boolean; jumped: boolean; ducked: boolean; up: number }
const X = (w: number) => w * rnd(0.2, 0.42), R = (w: number) => w * rnd(0.6, 0.85), H = 600, quick = () => rnd(80, 160), sloppy = () => rnd(120, 350), slow = () => rnd(350, 600), REST = 600;
export const runs = (w: number): TouchEv[] => [{ t: 0, k: 'd', id: 1, x: w * 0.2, y: H }, ...[12, 24, 36, 44].map((d, i) => ({ t: 16 * (i + 1), k: 'm' as const, id: 1, x: w * 0.2 + d, y: H })), { t: 1600, k: 'u', id: 1, x: w * 0.2 + 44, y: H }];
const ROWS: Row[] = [
  { name: 'he runs: a swipe', at: 'floor', meant: true, evs: (w) => finger(1, X(w), H, { d: rnd(40, 80), lean: 90 * sg() + rnd(-15, 15), ms: quick(), hold: 60 }), did: (q) => q.ran > 6 },
  { name: 'he jumps: a sloppy flick up', at: 'floor', meant: true, evs: (w) => finger(1, X(w), H, { d: rnd(40, 90), lean: rnd(-35, 35), ms: sloppy(), hold: rnd(0, 80) }), did: (q) => q.jumped },
  { name: 'he jumps: a resting thumb pulls up', at: 'floor', meant: true, evs: (w) => finger(1, X(w), H, { rest: REST, d: rnd(45, 85), lean: rnd(-30, 30), ms: quick(), hold: 60 }), did: (q) => q.jumped, off: REST },
  { name: 'he takes the vine he stands at: a sloppy flick up', at: 'foot', meant: true, evs: (w) => finger(1, X(w), H, { d: rnd(40, 90), lean: rnd(-35, 35), ms: sloppy(), hold: rnd(0, 80) }), did: (q) => q.climbed },
  { name: 'he takes the vine he stands at: a slow swipe up', at: 'foot', meant: true, evs: (w) => finger(1, X(w), H, { d: rnd(40, 90), lean: rnd(-30, 30), ms: slow(), hold: 200 }), did: (q) => q.climbed },
  { name: 'he leaps away from a vine he stands at: a flick well over', at: 'foot', meant: true, evs: (w) => finger(1, X(w), H, { d: rnd(60, 100), lean: sg() * rnd(42, 52), ms: quick(), hold: 40 }), did: (q) => !q.climbed && (q.jumped || q.ran > 20) },
  { name: 'he runs from a vine he stands at: a slanted swipe', at: 'foot', meant: true, evs: (w) => finger(1, X(w), H, { d: rnd(40, 80), lean: sg() * (90 + rnd(-32, 20)), ms: rnd(80, 250), hold: 300 }), did: (q) => !q.climbed && q.ran > 6 },
  { name: 'he lets go: a quick flick up and over', at: 'vine', meant: true, evs: (w) => finger(1, X(w), H, { d: rnd(45, 100), lean: sg() * rnd(30, 65), ms: quick(), hold: 40 }), did: (q) => q.left },
  { name: 'he lets go: a resting thumb pulls up and over', at: 'vine', meant: true, evs: (w) => finger(1, X(w), H, { rest: REST, d: rnd(45, 90), lean: sg() * rnd(30, 65), ms: quick(), hold: 60 }), did: (q) => q.left, off: REST },
  { name: 'he lets go of a liana: a quick flick up and over', at: 'liana', meant: true, evs: (w) => finger(1, X(w), H, { d: rnd(45, 100), lean: sg() * rnd(30, 65), ms: quick(), hold: 40 }), did: (q) => q.left },
  { name: 'he lets go of a liana: a resting thumb pulls up and over', at: 'liana', meant: true, evs: (w) => finger(1, X(w), H, { rest: REST, d: rnd(45, 90), lean: sg() * rnd(30, 50), ms: quick(), hold: 60 }), did: (q) => q.left, off: REST },
  { name: 'he runs, the second thumb flicks up, sloppy', at: 'floor', meant: true, evs: (w) => [...runs(w), ...finger(2, R(w), H, { from: 500, d: rnd(40, 90), lean: rnd(-35, 35), ms: sloppy(), hold: 40 })], did: (q) => q.jumped, off: 500 },
  // ---- what he never asked for
  { name: 'NOT MEANT, a jump: a thumb runs him and drifts', at: 'floor', meant: false, evs: (w) => { const o = runs(w).slice(0, 5); let x = w * 0.2 + 44, y = H; for (let t = 90; t < 2500; t += 16) { x += rnd(-1.6, 1.6); y += rnd(-1.7, 1.6); o.push({ t, k: 'm', id: 1, x, y }); } o.push({ t: 2501, k: 'u', id: 1, x, y }); return o; }, did: (q) => q.jumped || q.ducked },
  { name: 'NOT MEANT, a jump: the second thumb rests and creeps up', at: 'floor', meant: false, evs: (w) => [...runs(w), ...finger(2, R(w), H, { from: 300, d: rnd(20, 60), lean: rnd(-30, 30), ms: rnd(900, 1200), hold: 30 })], did: (q) => q.jumped },
  { name: 'NOT MEANT, a jump: a tap that slides', at: 'floor', meant: false, evs: (w) => finger(1, X(w), H, { d: rnd(0, 16), lean: rnd(-180, 180), ms: quick(), hold: 0 }), did: (q) => q.jumped },
  { name: 'NOT MEANT, a grab: he runs by the vine', at: 'beside', meant: false, evs: (w) => finger(1, X(w), H, { d: rnd(40, 80), lean: 90 + rnd(-20, 20), ms: quick(), hold: 900 }), did: (q) => q.climbed },
  { name: 'NOT MEANT, a grab: he leaps away from beside the vine', at: 'beside', meant: false, evs: (w) => finger(1, X(w), H, { d: rnd(50, 90), lean: rnd(28, 45), ms: quick(), hold: 40 }), did: (q) => q.climbed },
  { name: 'NOT MEANT, letting go: he climbs, straight strokes', at: 'vine', meant: false, evs: (w) => finger(1, X(w), H, { d: rnd(50, 110), lean: rnd(-14, 14), ms: rnd(120, 600), hold: rnd(0, 300) }), did: (q) => q.left },
  // (REL-52 and the lead, 12-28: a child's way to climb; in the game of 0.10.29 it let go one time in ten)
  { name: 'NOT MEANT, letting go: he climbs, short quick strokes that lean', at: 'vine', meant: false, evs: (w) => finger(1, X(w), H, { d: rnd(20, 45), lean: sg() * rnd(20, 30), ms: rnd(80, 160), hold: rnd(0, 80) }), did: (q) => q.left },
  { name: 'NOT MEANT, letting go: he climbs so, stroke after stroke', at: 'vine', meant: false, evs: (w) => { const out: TouchEv[] = []; let t = 0; for (let k = 0; k < 5; k++) { const e = finger(1 + k, X(w), H, { from: t, rest: rnd(0, 40), d: rnd(20, 45), lean: sg() * rnd(5, 28), ms: rnd(80, 200), hold: rnd(0, 60) }); out.push(...e); t = e[e.length - 1].t + rnd(60, 200); } return out; }, did: (q) => q.left },
  { name: 'NOT MEANT, letting go: he climbs, slow leaning strokes', at: 'vine', meant: false, evs: (w) => finger(1, X(w), H, { d: rnd(40, 90), lean: sg() * rnd(15, 40), ms: rnd(400, 700), hold: rnd(0, 300) }), did: (q) => q.left },
  { name: 'NOT MEANT, letting go: he rests on the vine, then climbs on', at: 'vine', meant: false, evs: (w) => finger(1, X(w), H, { rest: REST, d: rnd(50, 100), lean: rnd(-14, 14), ms: rnd(120, 500), hold: 200 }), did: (q) => q.left },
  { name: 'NOT MEANT, letting go: a thumb lies on the glass and trembles', at: 'vine', meant: false, evs: (w) => finger(1, X(w), H, { rest: 1500, d: rnd(0, 8), lean: rnd(-180, 180), ms: 100, hold: 100 }), did: (q) => q.left },
  { name: 'NOT MEANT, letting go: he pumps the liana', at: 'liana', meant: false, evs: (w) => pumps(1, w * 0.35, H), did: (q) => q.left },
  { name: 'NOT MEANT, letting go: one sweep to the side on the liana', at: 'liana', meant: false, evs: (w) => pumps(1, w * 0.35, H, 1), did: (q) => q.left },
  { name: 'he ducks: a sloppy pull down', at: 'floor', meant: true, evs: (w) => finger(1, rnd(0, 1) < 0.5 ? X(w) : R(w), H, { d: rnd(38, 90), lean: 180 + rnd(-30, 30), ms: rnd(60, 220), hold: rnd(0, 200) }), did: (q) => q.ducked },
  { name: 'he ducks: a resting thumb pulls down', at: 'floor', meant: true, evs: (w) => finger(1, rnd(0, 1) < 0.5 ? X(w) : R(w), H, { rest: 400, d: rnd(38, 90), lean: 180 + rnd(-30, 30), ms: rnd(60, 220), hold: rnd(0, 200) }), did: (q) => q.ducked, off: 400 },
  { name: 'he runs, the second thumb pulls down', at: 'floor', meant: true, evs: (w) => [...runs(w), ...finger(2, R(w), H, { from: 500, d: rnd(38, 90), lean: 180 + rnd(-30, 30), ms: rnd(60, 220), hold: rnd(0, 200) })], did: (q) => q.ducked, off: 500 },
  { name: 'he lets go of a rope: a sloppy pull down', at: 'rope', meant: true, evs: (w) => finger(1, rnd(0, 1) < 0.5 ? X(w) : R(w), H, { d: rnd(38, 90), lean: 180 + rnd(-30, 30), ms: rnd(60, 220), hold: rnd(0, 200) }), did: (q) => q.left },
  { name: 'he lets go of a rope: the second thumb pulls down', at: 'rope', meant: true, evs: (w) => [...runs(w), ...finger(2, R(w), H, { from: 500, d: rnd(38, 90), lean: 180 + rnd(-30, 30), ms: rnd(60, 220), hold: rnd(0, 200) })], did: (q) => q.left, off: 500 },
  { name: 'NOT MEANT, letting go: he goes along the rope, sloppy strokes', at: 'rope', meant: false, evs: (w) => finger(1, X(w), H, { d: rnd(40, 110), lean: 90 * sg() + rnd(-35, 35), ms: rnd(100, 500), hold: rnd(0, 900) }), did: (q) => q.left },
  { name: 'NOT MEANT, letting go: a thumb takes him along the rope and drifts', at: 'rope', meant: false, evs: (w) => drifts(w), did: (q) => q.left },
  { name: 'NOT MEANT, letting go: a resting thumb creeps, on the rope', at: 'rope', meant: false, evs: (w) => finger(1, X(w), H, { rest: REST, d: rnd(12, 32), lean: rnd(-180, 180), ms: rnd(600, 1100), hold: rnd(0, 300) }), did: (q) => q.left },
  { name: 'NOT MEANT, letting go: a thumb slips as it lands, on the rope', at: 'rope', meant: false, evs: (w) => finger(1, X(w), H, { rest: 0, d: rnd(8, 15), lean: rnd(-180, 180), ms: rnd(30, 90), hold: rnd(20, 400) }), did: (q) => q.left },
  { name: 'NOT MEANT, a duck: he sets out with a stroke that hooks down', at: 'floor', meant: false, evs: (w) => hooks(w), did: (q) => q.ducked },
  { name: 'NOT MEANT, a duck: he runs, turns and runs, the thumb rolling', at: 'floor', meant: false, evs: (w) => rolls(w), did: (q) => q.ducked },
  { name: 'NOT MEANT, a duck: he hops and hops, the thumb going home each time', at: 'floor', meant: false, evs: (w) => homes(w), did: (q) => q.ducked },
  // (a creep and a slip, down: the lead, 12-28: they never duck him, and never let go)
  { name: 'NOT MEANT, a duck: a resting thumb sinks', at: 'floor', meant: false, evs: (w) => finger(1, X(w), H, { rest: REST, d: rnd(12, 32), lean: 180 + rnd(-30, 30), ms: rnd(600, 1100), hold: rnd(0, 300) }), did: (q) => q.ducked },
  { name: 'NOT MEANT, a duck: a thumb slips as it lands', at: 'floor', meant: false, evs: (w) => finger(1, X(w), H, { rest: 0, d: rnd(8, 15), lean: 180 + rnd(-60, 60), ms: rnd(30, 90), hold: rnd(20, 400) }), did: (q) => q.ducked || q.jumped },
  { name: 'NOT MEANT, a duck: the second thumb slips as it lands', at: 'floor', meant: false, evs: (w) => [...runs(w), ...finger(2, R(w), H, { from: 500, rest: 0, d: rnd(8, 15), lean: 180 + rnd(-60, 60), ms: rnd(30, 90), hold: rnd(20, 300) })], did: (q) => q.ducked || q.jumped },
  // (its way back up after a pull: DIRECT-62, 12-29; what lay there first and then flicks is a flick)
  { name: 'NOT MEANT, a hop: a thumb pulls down and comes straight back up', at: 'floor', meant: false, evs: (w) => { const d = rnd(40, 90); return path(1, R(w), 560, [[rnd(80, 160), rnd(-6, 6), d], [rnd(0, 50), 0, 0], [rnd(100, 250), rnd(-6, 6), -d * rnd(0.7, 1.05)]]); }, did: (q) => q.jumped },
  { name: 'NOT MEANT, a hop: the thumb that runs him pulls down and comes back up', at: 'floor', meant: false, evs: (w) => { const d = rnd(45, 80); return path(1, w * 0.25, 560, [[120, 44, 0], [rnd(400, 900), 0, 0], [rnd(80, 160), rnd(-6, 6), d], [rnd(0, 60), 0, 0], [rnd(100, 250), rnd(-6, 6), -d * rnd(0.7, 1.05)]]); }, did: (q) => q.jumped },
  { name: 'he hops out of a duck: a pull down, a rest, a flick up past where it began', at: 'floor', meant: true, evs: (w) => path(1, R(w), 560, [[rnd(80, 160), rnd(-6, 6), rnd(35, 50)], [rnd(150, 500), 0, 0], [rnd(80, 150), rnd(-8, 8), -rnd(90, 130)]]), did: (q) => q.jumped, off: 500 },
  { name: 'he hops out of a duck: a pull down, a rest, a quick flick up as far', at: 'floor', meant: true, evs: (w) => { const d = rnd(40, 90); return path(1, R(w), 560, [[rnd(80, 160), rnd(-6, 6), d], [rnd(200, 500), 0, 0], [rnd(80, 130), rnd(-6, 6), -d * rnd(0.85, 1.05)]]); }, did: (q) => q.jumped, off: 500 },
  { name: 'NOT MEANT, letting go: a resting thumb creeps, any way', at: 'vine', meant: false, evs: (w) => finger(1, X(w), H, { rest: REST, d: rnd(12, 32), lean: rnd(-180, 180), ms: rnd(600, 1100), hold: rnd(0, 300) }), did: (q) => q.left },
  { name: 'NOT MEANT, letting go: a thumb slips as it lands', at: 'vine', meant: false, evs: (w) => finger(1, X(w), H, { rest: 0, d: rnd(8, 15), lean: rnd(-180, 180), ms: rnd(30, 90), hold: rnd(20, 400) }), did: (q) => q.left },
  { name: 'NOT MEANT, letting go: a thumb slips as it lands, on the liana', at: 'liana', meant: false, evs: (w) => finger(1, X(w), H, { rest: 0, d: rnd(8, 15), lean: rnd(-180, 180), ms: rnd(30, 90), hold: rnd(20, 400) }), did: (q) => q.left },
  { name: 'NOT MEANT, a grab: a thumb rests and creeps up at the foot of a vine', at: 'foot', meant: false, evs: (w) => finger(1, X(w), H, { rest: REST, d: rnd(10, 30), lean: rnd(-30, 30), ms: rnd(900, 1500), hold: rnd(0, 300) }), did: (q) => q.climbed },
  { name: 'NOT MEANT, a grab: a tap that slides, at the foot of a vine', at: 'foot', meant: false, evs: (w) => finger(1, X(w), H, { d: rnd(0, 16), lean: rnd(-180, 180), ms: quick(), hold: 0 }), did: (q) => q.climbed },
];
/** `n` strokes of every row whose name `only` finds: how many were lost (meant) or wrong (not meant), and how soon he moved (ms, the median) */
export interface Told { name: string; meant: boolean; n: number; bad: number; median: number }
export function strokes(n: number, only?: string): Told[] {
  const out: Told[] = [];
  for (const row of ROWS) {
    if (only && !new RegExp(only).test(row.name)) continue;
    s = 7; let hit = 0, all = 0; const ms: number[] = [];
    for (const w of PHONES) {
      const rig = new TouchRig('3-5', 1, w); rig.r.bare([floor], [vine, liana], [rope]);
      for (let i = 0; i < n / 2; i++) {
        const p = rig.p, off = row.at === 'foot' ? rnd(-22, 22) : 0;
        rig.r.stand(row.at === 'floor' ? 600 : row.at === 'beside' ? VX + 30 : VX + off, Y); p.vx = p.vy = 0; p.climbing = false; p.facing = 1; rig.clear(); rig.run(400);
        const e = rig.r.e as unknown as { lastReleasedVineId: number | null; vineCooldownTimer: number }; e.lastReleasedVineId = null; e.vineCooldownTimer = 0;
        if (row.at === 'vine') { p.x = VX; p.y = Y - 350; p.climbing = true; p.grounded = false; p.vx = p.vy = 0; rig.run(100); if (!p.climbing) throw new Error('he does not hold the vine'); }
        if (row.at === 'liana') { rig.r.swing(liana, { angle: 0.1, omega: 0, len: 250 }); rig.run(400); if (!p.isVineSwinging) throw new Error('he does not hold the liana'); }
        if (row.at === 'rope') { rig.r.hang(rope, 3300, Y - 260); rig.run(500); if (!p.hanging) throw new Error('he does not hang on the rope'); }
      const x0 = p.x, y0 = p.y, q: Seen = { x: x0, ran: 0, left: false, climbed: false, jumped: false, ducked: false, up: 0 }, evs = i % 2 ? held(row.evs(w)) : row.evs(w), t0 = rig.now; let at = NaN;
        rig.push(evs);
        rig.run(evs[evs.length - 1].t + 450, () => { q.ran = Math.max(q.ran, Math.abs(p.x - x0)); if (row.at === 'liana') q.left ||= !p.isVineSwinging; else if (row.at === 'rope') q.left ||= !p.hanging; else if (row.at !== 'vine') { q.climbed ||= !!p.climbing; q.jumped ||= !p.grounded && !p.climbing && p.vy < 0; q.ducked ||= !!p.ducking; } else q.left ||= !p.climbing; if (Number.isNaN(at) && row.did(q)) at = rig.now - t0 - (row.off ?? 0); });
        all++; if (row.did(q)) { hit++; ms.push(at); } void y0;
      }
    }
    ms.sort((a, b) => a - b);
    out.push({ name: row.name, meant: row.meant, n: all, bad: row.meant ? all - hit : hit, median: Math.round(ms[ms.length >> 1] ?? NaN) });
  }
  return out;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const told = strokes(Number(arg('--n') ?? 200), arg('--only'));
  if (process.argv.includes('--json')) console.log(JSON.stringify(told));
  else for (const q of told) console.log(`${q.name.padEnd(66)} ${q.meant ? 'lost ' : 'wrong'} ${String(q.bad).padStart(3)} of ${q.n}${q.meant ? `   moves after ${q.median} ms (median)` : ''}`);
  process.exit(0);
}
