/**
 * THE WAY THROUGH A LEVEL WHOSE WATER MOVES (ENG-W6TIDE; tide.ts, wheels.ts): a bot plans its way once, at the start, and here the way changes with what
 * he does. So it is laid in legs: from the start to the first thing to do, with the water as it is then; from there to the next, with the water as THAT
 * leaves it; and last to the door. All of it from the stage's own rows. The same legs are the level check: a leg with no way is a dead end, in words.
 *   on foot     route.ts findRoute, on the stage as it then stands (tide.ts stageAt)
 *   in water    the shortest swim through its rooms (tide.ts swimRooms), under walls and through holes, to a bank or a float
 */
import { DRY, stageAt, swimRooms, wheelTurned, climbedName, isOpen, type TideLaid } from '../../src/game/tide.ts';
import { DECK, waysOut, type OpenWaterRow } from '../../src/game/openWater.ts';
import { depthAt, SWIM } from '../../src/game/swim.ts';
import type { GeneratedStage } from '../../src/game/stageGenerator.ts';
import type { Platform } from '../../src/game/types.ts';
import { WHEEL } from '../../src/game/wheels.ts';
import { sampleRoute } from './beats.ts';
import { findRoute } from './route.ts';

export interface TidePt { x: number; y: number; rope?: true; swim?: true }
export interface TideStop { name: string; x: number; y: number; /** the wheel he pushes there, by its id */ wheel?: string }
export interface TideWay { pts: TidePt[]; /** which points he must stand at: the wheels, in order */ pins: number[]; stops: TideStop[]; bad: string[] }

/** what there is to do, in the level's order; `order`: the wheels in another one */
export function tideStops(stage: GeneratedStage, order?: readonly string[]): TideStop[] {
  const out: TideStop[] = [], wheels = stage.wheels ?? [];
  const wheel = (id: string) => { const w = wheels.find((q) => q.id === id)!; if (!out.some((s) => s.wheel === id)) out.push({ name: wheelTurned(id), x: w.x, y: w.floor, wheel: id }); };
  for (const id of order ?? []) wheel(id);
  // (the level's own order: a beat's tides as they are laid, and a wheel only a bucket waits on where it stands among them)
  if (!order) for (const w of [...wheels].sort((a, b) => a.x - b.x)) if (!(stage.tides ?? []).some((t) => t.moves.some((m) => ('wheel' in m.when && m.when.wheel === w.id) || ('wheels' in m.when && m.when.wheels.includes(w.id))))) wheel(w.id);
  for (const t of stage.tides ?? []) t.moves.forEach((m, k) => {
    const w = m.when;
    if ('wheel' in w) wheel(w.wheel);
    else if ('wheels' in w) w.wheels.forEach(wheel);
    else if ('open' in w) out.push({ name: isOpen(w.open), x: w.at.x, y: w.at.floor });
    else out.push({ name: climbedName(t.id, k), x: (w.x0 + w.x1) / 2, y: w.above });
  });
  return out;
}
const CELL = 20;
/** the shortest swim from a to b in this water (b a point in it), as points for his feet; null: no way */
export function swimPath(r: OpenWaterRow, platforms: readonly Platform[], a: { x: number; y: number }, b: { x: number; y: number }): TidePt[] | null {
  const g = swimRooms(r, r.y, r.bed, platforms), up = 24;
  const near = (p: { x: number; y: number }): number => {
    let best = -1, bd = Infinity;
    for (let i = 0; i < g.room.length; i++) if (g.room[i] > 0) { const [x, y] = g.at(Math.floor(i / g.rows), i % g.rows), d = Math.hypot(x - p.x, y - (p.y - up)); if (d < bd) { bd = d; best = i; } }
    return bd < 120 ? best : -1;
  };
  const from = near(a), to = near(b);
  if (from < 0 || to < 0 || g.room[from] !== g.room[to]) return null;
  // (a little dearer close to wood, so it keeps off the corners; and deep down, for he floats)
  const cost = new Float64Array(g.room.length).fill(Infinity), back = new Int32Array(g.room.length).fill(-1), todo: Array<[number, number]> = [[0, from]];
  cost[from] = 0;
  while (todo.length) {
    let m = 0;
    for (let i = 1; i < todo.length; i++) if (todo[i][0] < todo[m][0]) m = i;
    const [d, i] = todo.splice(m, 1)[0];
    if (i === to) break;
    if (d > cost[i]) continue;
    const c = Math.floor(i / g.rows), k = i % g.rows;
    for (const [dc, dk] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const x = c + dc, y = k + dk;
      if (x < 0 || x >= g.cols || y < 0 || y >= g.rows) continue;
      const j = x * g.rows + y;
      if (g.room[j] <= 0 || (dc && dk && (g.room[c * g.rows + y] <= 0 || g.room[x * g.rows + k] <= 0))) continue;
      let tight = 0;
      for (const [ex, ey] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (x + ex) * g.rows + y + ey; if (x + ex >= 0 && x + ex < g.cols && y + ey >= 0 && y + ey < g.rows && g.room[n] <= 0) tight = 0.6; }
      const e = d + Math.hypot(dc, dk) + tight + y * 0.004;
      if (e < cost[j]) { cost[j] = e; back[j] = i; todo.push([e, j]); }
    }
  }
  if (back[to] < 0 && to !== from) return null;
  const out: TidePt[] = [];
  for (let i = to; i >= 0; i = back[i]) { const [x, y] = g.at(Math.floor(i / g.rows), i % g.rows); out.unshift({ x, y: Math.max(r.y + SWIM.float, y + up), swim: true }); }
  return out;
}
const walk = (view: GeneratedStage, a: { x: number; y: number }, b: { x: number; y: number }): TidePt[] | null => {
  const on = view.platforms.find((p) => !p.broken && a.x >= p.x && a.x <= p.x + p.width && Math.abs(p.y - a.y) < 3), to = view.platforms.find((p) => !p.broken && b.x >= p.x && b.x <= p.x + p.width && Math.abs(p.y - b.y) < 3);
  if (on && on === to) { const n = Math.max(1, Math.ceil(Math.abs(b.x - a.x) / 24)); return Array.from({ length: n + 1 }, (_, i) => ({ x: a.x + ((b.x - a.x) * i) / n, y: a.y })); }
  const route = findRoute({ ...view, spawnX: a.x, spawnY: a.y, exitTotemX: b.x, exitTotemY: b.y } as never, []);
  if (route.traced === 'failed' || route.traced === 'presumed') return null;
  return sampleRoute(route).map((s) => ({ x: s.x, y: s.y, ...(s.seg.kind === 'rope' ? { rope: true as const } : {}) }));
};
/** the water he is in at a point, on the stage as it stands: under its top, deep enough to swim */
const waterAt = (view: GeneratedStage, p: { x: number; y: number }): OpenWaterRow | undefined => (view.openWater ?? []).find((r) => r.kind === 'clear' && p.x >= r.x0 && p.x < r.x1 && p.y > r.y + SWIM.minDepth - 4);
const long = (pts: readonly TidePt[]): number => pts.reduce((a, q, i) => a + (i ? Math.hypot(q.x - pts[i - 1].x, q.y - pts[i - 1].y) : 0), 0);

/** one leg, a to b, on the stage as it stands: on foot, in the water, or out of it and on */
export function tideLeg(view: GeneratedStage, a: { x: number; y: number }, b: { x: number; y: number }): TidePt[] | null {
  const wa = waterAt(view, a), wb = waterAt(view, b);
  if (wa && wa === wb) { const p = swimPath(wa, view.platforms, a, b); if (p) return p; }
  if (!wa && !wb) { const p = walk(view, a, b); if (p) return p; }
  const ways = (r: OpenWaterRow, side: 'in' | 'out'): Array<{ p: Platform; x: number; at: { x: number; y: number }; swim: { x: number; y: number } }> => waysOut(r, view.platforms).flatMap((p) => [[p.x - SWIM.half - 6, p.x + 26], [p.x + p.width + SWIM.half + 6, p.x + p.width - 26]].filter(([w]) => w > r.x0 + 4 && w < r.x1 - 4).map(([w, x]) => ({ p, x, at: { x, y: p.y }, swim: { x: w, y: r.y + SWIM.float } }))).slice(0, side === 'in' ? 12 : 12);
  let best: TidePt[] | null = null;
  const keep = (p: TidePt[]) => { if (!best || long(p) < long(best)) best = p; };
  if (wa) {
    // (out by the nearest banks first; the first two that lead on are enough to choose from)
    const outs = ways(wa, 'out').map((o) => ({ o, s: swimPath(wa, view.platforms, a, o.swim) })).filter((q) => q.s).sort((q, w) => long(q.s!) + Math.hypot(q.o.x - b.x, q.o.at.y - b.y) - long(w.s!) - Math.hypot(w.o.x - b.x, w.o.at.y - b.y));
    let n = 0;
    for (const { o, s } of outs) { const w = tideLegDry(view, o.at, b); if (w) { keep([...s!, ...w]); if (++n > 1) break; } }
  } else if (wb) {
    for (const o of ways(wb, 'in')) { const s = swimPath(wb, view.platforms, o.swim, b), w = s && tideLegDry(view, a, o.at); if (w) keep([...w, ...s!]); }
  } else {
    // (dry both ends and no way over the top: down into a water, through it, and out)
    for (const r of (view.openWater ?? []).filter((q) => q.kind === 'clear')) for (const i of ways(r, 'in')) {
      const w0 = Math.abs(i.x - a.x) < 2600 ? tideLegDry(view, a, i.at) : null;
      if (!w0) continue;
      for (const o of ways(r, 'out')) if (o.p !== i.p) { const s = swimPath(r, view.platforms, i.swim, o.swim), w1 = s && tideLegDry(view, o.at, b); if (w1) keep([...w0, ...s!, ...w1]); }
      if (best) break;
    }
  }
  return best;
}
const tideLegDry = (view: GeneratedStage, a: { x: number; y: number }, b: { x: number; y: number }): TidePt[] | null => (Math.hypot(a.x - b.x, a.y - b.y) < 30 ? [{ ...b }] : walk(view, a, b));

const cache = new Map<string, TideWay>();
/** the whole way, and every leg that has none, in words */
export function tideWay(stage: GeneratedStage, order?: readonly string[]): TideWay {
  const key = JSON.stringify([stage.config.id, stage.tides, stage.wheels, stage.buckets, stage.spawnX, stage.exitTotemX, stage.platforms.length, order]);
  const had = cache.get(key);
  if (had) return had;
  const stops = tideStops(stage, order), done = new Set<string>(), out: TideWay = { pts: [], pins: [], stops, bad: [] };
  let at = { x: stage.spawnX, y: stage.spawnY };
  const legs: Array<{ x: number; y: number; name: string; wheel?: string }> = [...stops, { name: 'the door', x: stage.exitTotemX, y: stage.exitTotemY ?? 0 }];
  for (const s of legs) {
    const view = stageAt(stage as never, (n) => done.has(n)) as GeneratedStage;
    // (a wheel is pushed from the side he comes from: he stands beside its post)
    const w = s.wheel ? stage.wheels!.find((q) => q.id === s.wheel)! : null, side = w ? (at.x <= w.x ? -1 : 1) : 0, to = w ? { x: w.x + side * (WHEEL.w / 2 + 22), y: s.y } : { x: s.x, y: s.y };
    const p = tideLeg(view, at, to) ?? (w ? tideLeg(view, at, { x: w.x - side * (WHEEL.w / 2 + 22), y: s.y }) : null);
    if (!p) out.bad.push(`no way from x ${Math.round(at.x)}, y ${Math.round(at.y)} to ${s.name} (x ${Math.round(to.x)}, y ${Math.round(to.y)})${done.size ? `, with ${[...done].join(', ')} done` : ''}`);
    else {
      out.pts.push(...p);
      if (w) out.pins.push(out.pts.length - 1);
      const e = p[p.length - 1];
      at = { x: e.x, y: e.y };
    }
    if (!p) at = to;
    done.add(s.name);
  }
  cache.set(key, out);
  return out;
}
/** a tide's clear top now as a floor within a bot's reach (as swimSkill.ts waterDeck, for a water that moves); null where it is none */
export function tideDeck(stage: GeneratedStage, platforms: readonly Platform[], x: number, y: number, down: number): Platform | null {
  for (const t of (stage.tides ?? []) as TideLaid[]) {
    const r = stage.openWater![t.water];
    if (r.kind !== 'clear' || r.y >= DRY || x <= r.x0 || x >= r.x1 || r.y + DECK < y - 6 || r.y + DECK > y + Math.max(down, DECK + 40)) continue;
    if (depthAt({ x0: r.x0, x1: r.x1, surfaceY: r.y, bottomY: r.bed }, x, platforms) >= SWIM.minDepth) return { id: -7000 - t.water, x: r.x0, y: r.y + DECK, width: r.x1 - r.x0, height: 14, type: 'solid', style: 'log' };
  }
  return null;
}
