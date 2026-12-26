/**
 * swoopShadow — THE WAY OVER, worked out by his own rules (swoop.ts; 8-6, ENG-SWIM): where to let go and where to hold on every wave to the end, with room for a thumb that is a little early
 * or a little late. The second shadow flies it, always by HIS PLACE and never by a clock: where he is on the way, half a second further on. No engine, no stage.
 */
import { airOut, bedsOn, BREATH, onMast, crestsOf, dipOf, leapFrom, newFlight, petalsOf, SLEEPER, SWOOP, swoopStep, treetopsOf, type Crest, type Flight, type SwoopEvent, type SwoopRow, type Treetops } from './swoop.ts';

const DT = 1 / 30;
/** no way over a wave is looked for from more flights than this */
const STUCK = 8;
/** it is this far ahead of him on the way (s) */
export const AHEAD = 0.5;
export interface WayPoint { t: number; x: number; y: number; vy: number; held: boolean; mode: Flight['mode'] }
interface Got { f: Flight; path: WayPoint[]; ok: boolean; /** over the next crest, or off the middle of the bed (px) */ by: number }

/** from this flight, held till x `fold`, folded `drop` s, then held: over the next crest or down on its bed */
function tryWave(f0: Flight, fold: number, drop: number, to: Crest, row: SwoopRow, c: readonly Crest[], i: number, T: Treetops, bed: readonly [number, number] | null, leap: number, /** down on the next crown is over it too: he goes on from there */ stands = false): Got {
  const f = { ...f0 }, ev: SwoopEvent[] = [], path: WayPoint[] = [], dip = dipOf(row, c, i), nest = row.waves[i].nest ?? [];
  let foldT = -1, t = 0; T.air = airOut(row, c, i, Math.max(row.warm ?? 0, stands || row.waves[i].her === 'beside' ? row.waves[i].warm ?? 0 : 0)); // (on Easy the air rises under her too, or her way is not true. A valley's own little air she does not count on: her way is over it without; but where the two are thrown up together, swoopHer.ts, it bears her as it bears him)
  if (stands) breathes(T, [c[i], to]);
  const in_ = to.sleepers?.length ? 12 : -4; // (a crown with nobody on it: its very edge too)
  while (t < 9) {
    if (foldT < 0 && f.mode !== 'perch' && f.x >= fold) foldT = t;
    const held = foldT < 0 || t - foldT >= drop - 1e-6;
    ev.length = 0;
    swoopStep(f, held, T, DT, ev, leap); t += DT;
    path.push({ t, x: f.x, y: f.y, vy: f.vy, held, mode: f.mode });
    if (f.y > T.at(f.x) - 4 && nest.some((n) => Math.abs(f.x - dip.x - n) < SLEEPER.near)) return { f, path, ok: false, by: 0 };
    // (in air that rises out of every valley he seldom sails over the next crown: he is set down on it, or takes hold of its side and climbs up. That is a way too, the better the higher he
    //  comes to it, and he leaps on from there)
    if ((row.warm || stands) && !bed && f.mode === 'perch' && t > 0.1 && f.x > to.x - to.flat[0]) return { f, path, ok: true, by: to.y - path.find((q) => q.mode === 'climb' || q.x >= to.x - to.flat[0])!.y };
    if (f.mode === 'down' || (f.mode === 'perch' && t > 0.1)) { const at = bed ? Math.abs(f.x - to.x - (bed[0] + bed[1]) / 2) : 1e9; return { f, path, ok: f.mode === 'perch' && !!bed && f.x - to.x > bed[0] + in_ && f.x - to.x < bed[1] - in_, by: -at }; }
    if (!bed && f.x >= to.x) return { f, path, ok: f.y < to.y - 12, by: to.y - f.y };
    if (bed && f.x > to.x + to.flat[1]) return { f, path, ok: false, by: -1e9 };
  }
  return { f, path, ok: false, by: 0 };
}
/** the trees that breathe, for a way over them: they breathe out as he comes, and do so again for whoever waits (swoopBreath.ts Lungs) */
function breathes(T: Treetops, by: readonly Crest[]): void {
  const over = (x: number) => by.find((c) => c.breath && x > c.x - c.flat[0] && x < c.x + c.flat[1]);
  T.lift = (x, y) => { const c = over(x), top = c ? c.y - c.breath! : 0; return c && y > top - 40 ? BREATH.lift * Math.max(0.02, Math.min(1, (y - top) / BREATH.dies)) : 0; };
  T.drift = (x) => { const c = over(x); return c ? (c.flat[0] + c.flat[1] - 73) / BREATH.out : 0; };
}
/** the way from crest `from` to the last bed; null where there is none (a row nobody can fly) */
export function wayOver(row: SwoopRow, from = 0): WayPoint[] | null {
  const had = ways.get(row)?.get(from);
  if (had !== undefined) return had;
  const way = workOut(row, from);
  if (!ways.has(row)) ways.set(row, new Map());
  ways.get(row)!.set(from, way);
  return way;
}
/** THE FLIGHT AS THE LEVEL CHECK ASKS FOR IT: can it be flown from the first crown to the last bed, and every dead top come to from the last crown before it where he is set down? What cannot, in
 *  words. Worked out once for each row there is, by what it says */
export function flownFaults(row: SwoopRow): string[] {
  const key = JSON.stringify(row), had = flown.get(key); if (had) return had;
  const c = crestsOf(row), bad = workOut(row, 0, {}) ? [] : ['there is no way over its waves from the first crown to the last bed'];
  c.forEach((q, i) => { if (!q.mast) return; let from = i - 1; while (from > 0 && !c[from].land) from--; if (!workOut(row, from, { top: i })) bad.push(`nobody comes to the dead top over crown ${i}`); });
  flown.set(key, bad); return bad;
}
const flown = new Map<string, string[]>();
/** THE PETALS HE CAN COME TO (swoop.ts petalsOf, in its order): for each, is there a flight over its valley, from a stand on the crown before it, that passes by it, near enough, and gets on */
export function petalsFlown(row: SwoopRow, /** how near is near enough, and how far over his feet that is measured (px) */ reach: number, over: number): boolean[] {
  const key = `${reach} ${over} ${JSON.stringify(row)}`, had = caught.get(key); if (had) return had;
  const c = crestsOf(row), T = treetopsOf(row), all = petalsOf(row), out = all.map(() => false);
  row.waves.forEach((w, i) => {
    const mine = all.flatMap((p, k) => (p.wave === i ? [k] : [])); if (!mine.length) return;
    const to = c[i + 1], bed = to.land ? bedsOn(to).reduce((a, b) => (b[1] - b[0] > a[1] - a[0] ? b : a)) : null, lip = c[i].x + c[i].flat[1], from: Flight = { ...newFlight(c[i].breath ? c[i].x - c[i].flat[0] + 36 : lip - 20, c[i].y), rested: true }; // (on a tree that breathes from its rim, or he has not the whole breath)
    for (let x = lip; x < lip + 240 && mine.some((k) => !out[k]); x += 28) for (let d = 0.3; d < 1.6; d += DT * 2) {
      const { path, ok } = tryWave(from, x, d, to, row, c, i, T, bed, leapFrom(c[i]), true); if (!ok && !(bed && path.some((q) => q.x > to.x - to.flat[0] && q.y < to.y))) continue;
      for (const k of mine) out[k] ||= path.some((q) => Math.hypot(q.x - all[k].x, q.y - over - all[k].y) < reach);
    }
  });
  caught.set(key, out); return out;
}
const caught = new Map<string, boolean[]>();
/** THE SECOND SHADOW'S OWN WAY: from the crest it comes in over to the last crest, never on over the last bed. Worked out once a row, however often he starts again */
export function shadowWay(row: SwoopRow): WayPoint[] | null {
  if (row.shadow === undefined) return null;
  if (!short.has(row)) {
    // (each start lays a row of its own: the same one as last time has the same way)
    const key = JSON.stringify(row); if (last?.key !== key) last = { key, row: { ...row, waves: row.waves.slice(0, -1) } };
    short.set(row, last.row);
  }
  return wayOver(short.get(row)!, row.shadow);
}
const short = new WeakMap<SwoopRow, SwoopRow>();
let last: { key: string; row: SwoopRow } | null = null;
/** worked out once a row */
const ways = new WeakMap<SwoopRow, Map<number, WayPoint[] | null>>();
function workOut(row: SwoopRow, from: number, /** what the level check asks: any way at all, and `top`: not to the last bed but up on the dead top of this crest */ any?: { top?: number }): WayPoint[] | null {
  const top = any?.top, stands = !!any;
  const c = crestsOf(row), T = treetopsOf(row), stuck: number[] = [];
  /** the best ways over wave i from this flight, the best first */
  const over = (i: number, f: Flight): Got[] => {
    const to = c[i + 1], lands = to.land || i === c.length - 2, bed = lands ? bedsOn(to).reduce((a, b) => (b[1] - b[0] > a[1] - a[0] ? b : a)) : null;
    const leap = f.mode === 'perch' ? leapFrom(c[i]) : SWOOP.leap, lip = c[i].x + c[i].flat[1], all: Array<{ g: Got; score: number }> = [];
    // (with a bed to come down on, two drops where one is not enough: over the gap first, then on to it)
    // (over a long crown he has to come so much higher as he sinks on his way along it)
    const along = Math.max(0, to.flat[1] - 100) * (SWOOP.sink / SWOOP.cruise);
    const folds: number[] = []; for (let x = bed ? Math.max(lip - 30, to.x - to.flat[0] - 200) : lip - 10; x < (bed ? to.x + bed[1] - 40 : lip + 130); x += bed ? 24 : 28) folds.push(x);
    const via: Array<{ f: Flight; path: WayPoint[] }> = [{ f, path: [] }];
    if (bed) for (let x = lip + 20; x < lip + 130; x += 50) for (let d = 0.4; d < 1.15; d += DT * 2) { const g = tryWave(f, x, d, { ...to, x: to.x - to.flat[0] }, row, c, i, T, null, leap, stands); if (g.ok && g.by > 30 && (via.length < 2 || g.by > 60)) { via.push(g); if (via.length > 7) break; } }
    for (const v of via) for (const x of folds) {
      if (x < v.f.x - 1) continue;
      const line: Got[] = []; for (let d = (bed ? 2 : 8) * DT; d < 1.25; d += DT) line.push(tryWave(v.f, x, d, to, row, c, i, T, bed, leap, stands));
      let best: { g: Got; score: number } | null = null;
      line.forEach((g, k) => {
        if (!g.ok) return;
        // (a tenth of a second late and a fifth early, still there; then the middle of the bed, or a good height over the crest)
        let room = 0; while (room < 6 && line[k - room - 1]?.ok) room++;
        let late = 0; while (late < (row.warm ? 9 : 3) && line[k + late + 1]?.ok) late++; // (Easy: the drop with the most room for a slow thumb)
        const score = Math.min(room, 6) * 3 + late * 8 + (bed ? g.by / 6 : -Math.abs(g.by - 110 - along) / 10) - (v.path.length ? 4 : 0);
        if (!best || score > best.score) best = { g: { ...g, path: [...v.path, ...g.path.map((q) => ({ ...q, t: q.t + (v.path.at(-1)?.t ?? 0) }))] }, score };
      });
      if (best) all.push(best);
    }
    return all.sort((p, q) => q.score - p.score).slice(0, 4).map((q) => q.g);
  };
  /** on a long crown, set down far from its edge: a leap and a glide along it, down again nearer the edge; null: he does not come down on it again */
  const hop = (i: number, f0: Flight): { f: Flight; path: WayPoint[] } | null => {
    const f = { ...f0 }, path: WayPoint[] = [], ev: SwoopEvent[] = []; T.air = undefined; breathes(T, []);
    for (let t = DT; t < 5; t += DT) { ev.length = 0; swoopStep(f, true, T, DT, ev, leapFrom(c[i])); path.push({ t, x: f.x, y: f.y, vy: f.vy, held: true, mode: f.mode }); if (f.x > c[i].x + c[i].flat[1]) return null; if (f.mode === 'perch' && f.x > f0.x + 60) return { f, path }; }
    return null;
  };
  /** ... from this flight over crest i, up on the dead top of the next: any one fall that brings him by it as he may land on it (swoop.ts onMast) */
  const upTo = (i: number, f: Flight, t: number): WayPoint[] | null => {
    const to = c[i + 1], m = { x: to.x + to.mast![0], y: to.y - to.mast![1] }, lip = c[i].x + c[i].flat[1];
    for (let x = lip - 40; x < lip + 130; x += 14) for (let d = 0.3; d < 1.8; d += DT) {
      const { path } = tryWave(f, x, d, to, row, c, i, T, null, f.mode === 'perch' ? leapFrom(c[i]) : SWOOP.leap), k = path.findIndex((q, j) => j > 0 && onMast(q, path[j - 1].y, m));
      if (k > 0) return path.slice(0, k + 1).map((q) => ({ ...q, t: t + q.t }));
    }
    return null;
  };
  // (the best way over each wave; stuck, back one and the next best there)
  const on = (i: number, f: Flight, t: number): WayPoint[] | null => {
    if (i === c.length - 1) return [];
    if (top === i + 1) return upTo(i, f, t);
    // (stood before the same wave so often, each time by another way, and never over it: there is no way)
    if (any && (stuck[i] = (stuck[i] ?? 0) + 1) > STUCK) return null;
    const ways = over(i, f);
    // (a crown as long as three of his hops: down on it, if he came gliding, and one after the other, till a way goes on from there)
    if (any && !ways.length) { let at = f; const been: WayPoint[] = []; for (let n = 0; n < 4 && !ways.length; n++) { const g = hop(i, at), t0 = been.at(-1)?.t ?? 0; if (!g) break; been.push(...g.path.map((p) => ({ ...p, t: p.t + t0 }))); at = { ...g.f, stale: false }; const on = been.at(-1)!.t; for (const q of over(i, at)) ways.push({ ...q, path: [...been, ...q.path.map((p) => ({ ...p, t: p.t + on }))] }); } }
    for (const g of ways) {
      const path = g.path.map((q) => ({ ...q, t: t + q.t })), rest = on(i + 1, { ...g.f, stale: false }, path[path.length - 1].t);
      if (rest) return [...path, ...rest];
    }
    return null;
  };
  return on(from, { ...newFlight(c[from].x - 20, c[from].y), ...(any ? { rested: true } : {}) }, 0);
}
/** where the shadow is while he is at x: his place on the way, AHEAD s on */
export function shadowAt(way: readonly WayPoint[], x: number): WayPoint {
  let lo = 0, hi = way.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (way[m].x < x) lo = m + 1; else hi = m; }
  return way[Math.min(way.length - 1, lo + Math.round(AHEAD / DT))];
}
