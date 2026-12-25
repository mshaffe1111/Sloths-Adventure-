/**
 * swoopShadow — THE WAY OVER, worked out by his own rules (swoop.ts; 8-6, ENG-SWIM): where to let go and where to hold on every wave to the end, with room for a thumb that is a little early
 * or a little late. The second shadow flies it, always by HIS PLACE and never by a clock: where he is on the way, half a second further on. No engine, no stage.
 */
import { airOut, bedsOn, crestsOf, dipOf, leapFrom, newFlight, SLEEPER, SWOOP, swoopStep, treetopsOf, type Crest, type Flight, type SwoopEvent, type SwoopRow, type Treetops } from './swoop.ts';

const DT = 1 / 30;
/** it is this far ahead of him on the way (s) */
export const AHEAD = 0.5;
export interface WayPoint { t: number; x: number; y: number; held: boolean; mode: Flight['mode'] }
interface Got { f: Flight; path: WayPoint[]; ok: boolean; /** over the next crest, or off the middle of the bed (px) */ by: number }

/** from this flight, held till x `fold`, folded `drop` s, then held: over the next crest or down on its bed */
function tryWave(f0: Flight, fold: number, drop: number, to: Crest, row: SwoopRow, c: readonly Crest[], i: number, T: Treetops, bed: readonly [number, number] | null, leap: number): Got {
  const f = { ...f0 }, ev: SwoopEvent[] = [], path: WayPoint[] = [], dip = dipOf(row, c, i), nest = row.waves[i].nest ?? [];
  let foldT = -1, t = 0; T.air = airOut(row, c, i, row.warm ?? 0); // (on Easy the air rises under her too, or her way is not true)
  const in_ = to.sleepers?.length ? 12 : -4; // (a crown with nobody on it: its very edge too)
  while (t < 9) {
    if (foldT < 0 && f.mode !== 'perch' && f.x >= fold) foldT = t;
    const held = foldT < 0 || t - foldT >= drop - 1e-6;
    ev.length = 0;
    swoopStep(f, held, T, DT, ev, leap); t += DT;
    path.push({ t, x: f.x, y: f.y, held, mode: f.mode });
    if (f.y > T.at(f.x) - 4 && nest.some((n) => Math.abs(f.x - dip.x - n) < SLEEPER.near)) return { f, path, ok: false, by: 0 };
    // (in air that rises out of every valley he seldom sails over the next crown: he is set down on it, or takes hold of its side and climbs up. That is a way too, the better the higher he
    //  comes to it, and he leaps on from there)
    if (row.warm && !bed && f.mode === 'perch' && t > 0.1 && f.x > to.x - to.flat[0]) return { f, path, ok: true, by: to.y - path.find((q) => q.mode === 'climb' || q.x >= to.x - to.flat[0])!.y };
    if (f.mode === 'down' || (f.mode === 'perch' && t > 0.1)) { const at = bed ? Math.abs(f.x - to.x - (bed[0] + bed[1]) / 2) : 1e9; return { f, path, ok: f.mode === 'perch' && !!bed && f.x - to.x > bed[0] + in_ && f.x - to.x < bed[1] - in_, by: -at }; }
    if (!bed && f.x >= to.x) return { f, path, ok: f.y < to.y - 12, by: to.y - f.y };
    if (bed && f.x > to.x + to.flat[1]) return { f, path, ok: false, by: -1e9 };
  }
  return { f, path, ok: false, by: 0 };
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
function workOut(row: SwoopRow, from: number): WayPoint[] | null {
  const c = crestsOf(row), T = treetopsOf(row);
  /** the best ways over wave i from this flight, the best first */
  const over = (i: number, f: Flight): Got[] => {
    const to = c[i + 1], lands = to.land || i === c.length - 2, bed = lands ? bedsOn(to).reduce((a, b) => (b[1] - b[0] > a[1] - a[0] ? b : a)) : null;
    const leap = f.mode === 'perch' ? leapFrom(c[i]) : SWOOP.leap, lip = c[i].x + c[i].flat[1], all: Array<{ g: Got; score: number }> = [];
    // (with a bed to come down on, two drops where one is not enough: over the gap first, then on to it)
    const folds: number[] = []; for (let x = bed ? Math.max(lip - 30, to.x - to.flat[0] - 200) : lip - 10; x < (bed ? to.x + bed[1] - 40 : lip + 130); x += bed ? 24 : 28) folds.push(x);
    const via: Array<{ f: Flight; path: WayPoint[] }> = [{ f, path: [] }];
    if (bed) for (let x = lip + 20; x < lip + 130; x += 50) for (let d = 0.4; d < 1.15; d += DT * 2) { const g = tryWave(f, x, d, { ...to, x: to.x - to.flat[0] }, row, c, i, T, null, leap); if (g.ok && g.by > 30 && (via.length < 2 || g.by > 60)) { via.push(g); if (via.length > 7) break; } }
    for (const v of via) for (const x of folds) {
      if (x < v.f.x - 1) continue;
      const line: Got[] = []; for (let d = (bed ? 2 : 8) * DT; d < 1.25; d += DT) line.push(tryWave(v.f, x, d, to, row, c, i, T, bed, leap));
      let best: { g: Got; score: number } | null = null;
      line.forEach((g, k) => {
        if (!g.ok) return;
        // (a tenth of a second late and a fifth early, still there; then the middle of the bed, or a good height over the crest)
        let room = 0; while (room < 6 && line[k - room - 1]?.ok) room++;
        let late = 0; while (late < (row.warm ? 9 : 3) && line[k + late + 1]?.ok) late++; // (Easy: the drop with the most room for a slow thumb)
        const score = Math.min(room, 6) * 3 + late * 8 + (bed ? g.by / 6 : -Math.abs(g.by - 110) / 10) - (v.path.length ? 4 : 0);
        if (!best || score > best.score) best = { g: { ...g, path: [...v.path, ...g.path.map((q) => ({ ...q, t: q.t + (v.path.at(-1)?.t ?? 0) }))] }, score };
      });
      if (best) all.push(best);
    }
    return all.sort((p, q) => q.score - p.score).slice(0, 4).map((q) => q.g);
  };
  // (the best way over each wave; stuck, back one and the next best there)
  const on = (i: number, f: Flight, t: number): WayPoint[] | null => {
    if (i === c.length - 1) return [];
    for (const g of over(i, f)) {
      const path = g.path.map((q) => ({ ...q, t: t + q.t })), rest = on(i + 1, { ...g.f, stale: false }, path[path.length - 1].t);
      if (rest) return [...path, ...rest];
    }
    return null;
  };
  return on(from, newFlight(c[from].x - 20, c[from].y), 0);
}
/** where the shadow is while he is at x: his place on the way, AHEAD s on */
export function shadowAt(way: readonly WayPoint[], x: number): WayPoint {
  let lo = 0, hi = way.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (way[m].x < x) lo = m + 1; else hi = m; }
  return way[Math.min(way.length - 1, lo + Math.round(AHEAD / DT))];
}
