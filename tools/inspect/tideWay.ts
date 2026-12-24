/**
 * THE WAY THROUGH A LEVEL WHOSE WATER MOVES (ENG-W6TIDE; tide.ts, wheels.ts): a bot plans its way once, at the start, and here the way changes with what
 * he does. So it is laid in legs: from the start to the first thing to do, with the water as it is then; from there to the next, with the water as THAT
 * leaves it; and last to the door. All of it from the stage's own rows. The same legs are the level check: a leg with no way is a dead end, in words.
 *   on foot     tideWalk.ts, on the stage as it then stands (tide.ts stageAt)
 *   in water    the shortest swim through its rooms (tide.ts swimRooms), under walls and through holes, to a bank or a float
 */
import { climbsOut, DRY, stageAt, swimRooms, wheelTurned, climbedName, isOpen, type TideLaid } from '../../src/game/tide.ts';
import { DECK, swimView, type OpenWaterRow } from '../../src/game/openWater.ts';
import { depthAt, SWIM } from '../../src/game/swim.ts';
import type { GeneratedStage } from '../../src/game/stageGenerator.ts';
import type { Platform } from '../../src/game/types.ts';
import { mudDug, mudLeft, mudOnWay } from '../../src/game/softMud.ts';
import { BUCKET, WHEEL } from '../../src/game/wheels.ts';
import { walker } from './tideWalk.ts';
import { findRoute, type Seg } from './route.ts';
import { sampleRoute } from './beats.ts';
import { asIfThere } from '../../src/game/comesAndGoes.ts';

export interface TidePt { x: number; y: number; rope?: true; swim?: true; /** he hops here (tideWalk.ts) */ hop?: { x: number; y: number; two?: true; off?: true }; /** up in a bucket of this chain */ ride?: string; /** laid by the bots' own route-finder: they go it by themselves */ own?: true }
export interface TideStop { name: string; x: number; y: number; /** a floor he must stand on up there (a tide that moves once he has climbed so high) */ stand?: true; /** the wheel he pushes there, by its id */ wheel?: string; /** the mud he digs there, by its id: where it lies */ dig?: { id: string; x: number } }
export interface TideWay { pts: TidePt[]; /** which points he must stand at: the wheels and the mud that moves a water, in order */ pins: number[]; stops: TideStop[]; bad: string[]; /** the pieces of the legs the bots' own route-finder laid */ segs?: Seg[] }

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
    else if ('open' in w) { const d = stage.softMud?.find((q) => q.id === w.open); out.push({ name: isOpen(w.open), x: w.at.x, y: w.at.floor, ...(d ? { dig: { id: d.id, x: (d.x0 + d.x1) / 2 } } : {}) }); }
    else {
      // (he stands ON something up there: the lowest floor that is high enough, the middle of what the place holds of it. The bare line in the air led the route to the floor UNDER the
      //  branch, and on from there: 6-8's bots turned back a hop short of it. ENG-BOTS2)
      const f = stage.platforms.filter((q) => q.type === 'solid' && !q.bed && q.y <= w.above && q.y > w.above - 160 && Math.min(q.x + q.width, w.x1) - Math.max(q.x, w.x0) > 40).sort((p, q) => q.y - p.y)[0];
      out.push(f ? { name: climbedName(t.id, k), x: (Math.max(f.x, w.x0) + Math.min(f.x + f.width, w.x1)) / 2, y: f.y, stand: true } : { name: climbedName(t.id, k), x: (w.x0 + w.x1) / 2, y: w.above });
    }
  });
  return out;
}
const CELL = 20;
type Rooms = ReturnType<typeof swimRooms>;
const roomsAt = new WeakMap<readonly Platform[], Map<string, Rooms>>();
/** a water's rooms on a stage as it stands, worked out once */
function roomsOf(r: OpenWaterRow, platforms: readonly Platform[]): Rooms {
  let m = roomsAt.get(platforms);
  if (!m) roomsAt.set(platforms, (m = new Map()));
  const key = `${r.x0},${r.x1},${r.y},${r.bed}`;
  return m.get(key) ?? m.set(key, swimRooms(r, r.y, r.bed, platforms)).get(key)!;
}
/** the shortest swims from a to each of `to` in this water (points in it), as points for his feet; null: no way */
export function swimPaths(r: OpenWaterRow, platforms: readonly Platform[], a: { x: number; y: number }, to: ReadonlyArray<{ x: number; y: number }>): Array<TidePt[] | null> {
  const g = roomsOf(r, platforms), up = 24, reach = Math.ceil(120 / CELL) + 1;
  const near = (p: { x: number; y: number }): number => {
    let best = -1, bd = 120;
    const c0 = Math.floor((p.x - r.x0) / CELL), k0 = Math.floor((p.y - up - r.y) / CELL);
    for (let c = Math.max(0, c0 - reach); c <= Math.min(g.cols - 1, c0 + reach); c++) for (let k = Math.max(0, k0 - reach); k <= Math.min(g.rows - 1, k0 + reach); k++) if (g.room[c * g.rows + k] > 0) { const [x, y] = g.at(c, k), d = Math.hypot(x - p.x, y - (p.y - up)); if (d < bd) { bd = d; best = c * g.rows + k; } }
    return best;
  };
  const from = near(a), ends = to.map(near), left = new Set(ends.filter((e) => e >= 0 && from >= 0 && g.room[e] === g.room[from]));
  if (from < 0) return to.map(() => null);
  // (a little dearer close to wood, so it keeps off the corners; and deep down, for he floats)
  const cost = new Float64Array(g.room.length).fill(Infinity), back = new Int32Array(g.room.length).fill(-1), heap: Array<[number, number]> = [];
  const push = (d: number, i: number) => { let n = heap.push([d, i]) - 1; while (n > 0) { const u = (n - 1) >> 1; if (heap[u][0] <= heap[n][0]) break; [heap[u], heap[n]] = [heap[n], heap[u]]; n = u; } };
  const pop = (): [number, number] => {
    const top = heap[0], end = heap.pop()!;
    if (heap.length) { heap[0] = end; for (let n = 0; ; ) { let m = 2 * n + 1; if (m >= heap.length) break; if (m + 1 < heap.length && heap[m + 1][0] < heap[m][0]) m++; if (heap[n][0] <= heap[m][0]) break; [heap[m], heap[n]] = [heap[n], heap[m]]; n = m; } }
    return top;
  };
  cost[from] = 0;
  push(0, from);
  while (heap.length && left.size) {
    const [d, i] = pop();
    if (d > cost[i]) continue;
    left.delete(i);
    const c = Math.floor(i / g.rows), k = i % g.rows;
    for (const [dc, dk] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const x = c + dc, y = k + dk;
      if (x < 0 || x >= g.cols || y < 0 || y >= g.rows) continue;
      const j = x * g.rows + y;
      if (g.room[j] <= 0 || (dc && dk && (g.room[c * g.rows + y] <= 0 || g.room[x * g.rows + k] <= 0))) continue;
      let tight = 0;
      for (const [ex, ey] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (x + ex) * g.rows + y + ey; if (x + ex >= 0 && x + ex < g.cols && y + ey >= 0 && y + ey < g.rows && g.room[n] <= 0) tight = 0.6; }
      const e = d + Math.hypot(dc, dk) + tight + y * 0.004;
      if (e < cost[j]) { cost[j] = e; back[j] = i; push(e, j); }
    }
  }
  return ends.map((e) => {
    if (e < 0 || cost[e] === Infinity) return null;
    const out: TidePt[] = [];
    for (let i = e; i >= 0; i = back[i]) { const [x, y] = g.at(Math.floor(i / g.rows), i % g.rows); out.unshift({ x, y: Math.max(r.y + SWIM.float, y + up), swim: true }); }
    return out;
  });
}
type At = { x: number; y: number };
/** the water he is in at a point, on the stage as it stands: under its top, deep enough to swim */
const waterAt = (view: GeneratedStage, p: At): OpenWaterRow | undefined => (view.openWater ?? []).find((r) => r.kind === 'clear' && p.x >= r.x0 && p.x < r.x1 && p.y > r.y + SWIM.minDepth - 4 && p.y <= r.bed + 6);
const stumpOf = (v: GeneratedStage, p: Platform): boolean => !!(v as unknown as { clawRoots?: Array<{ x0: number; x1: number; y: number; stumps?: Array<{ x0: number; x1: number; up: number }> }> }).clawRoots?.some((r) => r.stumps?.some((q) => Math.abs(p.x - q.x0) < 6 && Math.abs(p.x + p.width - q.x1) < 6 && p.y < r.y - 20 && p.y >= r.y - q.up - 6));
const long = (pts: readonly TidePt[]): number => pts.reduce((a, q, i) => a + (i ? Math.hypot(q.x - pts[i - 1].x, q.y - pts[i - 1].y) : 0), 0);

/** the ways on foot on the stage as it stands: clear water a floor at its top (openWater.ts swimView), the buckets that run a ride */
function footOf(view: GeneratedStage): ReturnType<typeof walker> {
  const seats = new Set([...(view.buckets ?? []).flatMap((c) => c.ids), ...(view.tanks ?? []).flatMap((t) => [t.raft, t.gate])]), runs = (view as { runs?: ReadonlySet<string> }).runs;
  const chains = (view.buckets ?? []).filter((c) => runs?.has(c.id)).map((c) => ({ id: c.id, x: c.x, w: c.w ?? BUCKET.w, bottom: c.bottom, top: c.top }));
  const lifts = (view.tanks ?? []).filter((t) => t.wheel === undefined || runs?.has(t.id)).map((t) => ({ id: t.id, x: (t.x0 + t.x1) / 2, w: t.x1 - t.x0, low: t.low, high: t.high, door: t.door }));
  // (a wheel is a thing he pushes, never a step up: off 6-7's he was sent through the earth over the window, where a board to climb by hangs beside it. DIRECT-56)
  const post = (p: Platform) => (view.wheels ?? []).some((w) => Math.abs(p.x + p.width / 2 - w.x) < 1 && p.width === WHEEL.w && Math.abs(p.y - (w.floor - WHEEL.h)) < 1);
  return walker(swimView(view as never as { openWater?: OpenWaterRow[]; platforms: Platform[]; collectibles: Array<{ x: number; y: number }> }).platforms.filter((p) => !seats.has(p.id) && !stumpOf(view, p) && !post(p)), chains, lifts);
}
/** the stage once these moments have come, and which bucket chains run then */
const viewOf = (stage: GeneratedStage, done: ReadonlySet<string>): GeneratedStage => ({ ...(stageAt(stage as never, (n) => done.has(n)) as GeneratedStage), runs: new Set([...(stage.buckets ?? []), ...(stage.tanks ?? [])].filter((c) => c.wheel === undefined || done.has(wheelTurned(c.wheel))).map((c) => c.id)) } as GeneratedStage);

/**
 * WHERE HE COULD BE STUCK (a level check, in words): in every state the wheels and the rest can bring, in any order, every dry floor inside a tide's basin,
 * every 20 px, and every float lying on it, has a way on foot to something still to do, or to the door, or out of the basin
 */
export function tideStuck(stage: GeneratedStage): string[] {
  const stops = tideStops(stage), bad = new Set<string>(), n = stops.length;
  for (let m = 0; m < 1 << n; m++) {
    const done = new Set(stops.filter((_, i) => m & (1 << i)).map((q) => q.name));
    // (what a climb or a dig does comes in the level's own order; wheels in any)
    if (stops.some((q, i) => !q.wheel && !(m & (1 << i)) && stops.slice(i + 1).some((w) => done.has(w.name)))) continue;
    const view = mudDug(viewOf(stage, done)), foot = footOf(view);
    for (const t of stage.tides ?? []) {
      if (view.openWater?.some((r) => r.x0 === t.x0 && r.x1 === t.x1)) continue;
      const out: At[] = [{ x: stage.exitTotemX, y: stage.exitTotemY ?? 0 }];
      for (const q of stops) if (!done.has(q.name)) { const w = q.wheel ? stage.wheels!.find((x) => x.id === q.wheel)! : null; if (w) out.push({ x: w.x - WHEEL.w / 2 - 22, y: w.floor }, { x: w.x + WHEEL.w / 2 + 22, y: w.floor }); else out.push({ x: q.x, y: q.y }); }
      for (const p of view.platforms) if (p.type === 'solid' && (p.x + p.width <= t.x0 + 1 || p.x >= t.x1 - 1) && p.x + p.width > t.x0 - 400 && p.x < t.x1 + 400 && p.y < t.bed && p.width > 90) out.push({ x: p.x + p.width <= t.x0 + 1 ? p.x + p.width - 30 : p.x + 30, y: p.y });
      for (const p of view.platforms) if (p.type === 'solid' && p.x >= t.x0 - 1 && p.x + p.width <= t.x1 + 1 && p.y > t.bed - 1200) for (let x = p.x + 30; x < p.x + p.width - 20; x += 20) {
        // (a place he can stand in: room for him over it)
        if (view.platforms.some((q) => q !== p && q.type === 'solid' && q.x < x + 18 && q.x + q.width > x - 18 && q.y < p.y - 2 && q.y + q.height > p.y - 84)) continue;
        if (!foot({ x, y: p.y }, out).some(Boolean)) { bad.add(`stuck on the floor at x ${Math.round(x)}, y ${Math.round(p.y)}, in the basin of tide '${t.id}'${done.size ? `, with ${[...done].join(', ')} done` : ', before anything is done'}`); break; }
      }
    }
  }
  return [...bad];
}

/** one leg, a to b, on the stage as it stands: on foot (clear water a floor at its top, openWater.ts swimView; the buckets that run a ride), in the water, and
 *  in and out of as many waters as it takes. The places it may change from one to the other: beside each bank and float he can climb onto */
export function tideLeg(view: GeneratedStage, a: At, b: At, /** the mud he has dug so far: on foot he digs any that stands in his way; in the water he goes only through what he has dug (softMud.ts mudLeft) */ dug: ReadonlySet<string> = new Set()): TidePt[] | null {
  const wet = mudLeft(view, dug).platforms;
  view = mudDug(view);
  const foot = footOf(view);
  interface Stop { dry?: At; wet?: At; r?: OpenWaterRow }
  const wa = waterAt(view, a), wb = waterAt(view, b), S: Stop[] = [wa ? { wet: a, r: wa } : { dry: a }, wb ? { wet: b, r: wb } : { dry: b }];
  for (const r of view.openWater ?? []) if (r.kind === 'clear') for (const p of climbsOut(r, view.platforms)) for (const [w, x] of [[p.x - SWIM.half - 6, p.x + 26], [p.x + p.width + SWIM.half + 6, p.x + p.width - 26]]) if (w > r.x0 + 4 && w < r.x1 - 4) S.push({ dry: { x, y: p.y }, wet: { x: w, y: r.y + SWIM.float }, r });
  const cost = S.map(() => Infinity), back: Array<[number, TidePt[]] | null> = S.map(() => null), done = S.map(() => false);
  cost[0] = 0;
  for (;;) {
    let i = -1;
    for (let k = 0; k < S.length; k++) if (!done[k] && cost[k] < Infinity && (i < 0 || cost[k] < cost[i])) i = k;
    if (i < 0) return null;
    if (i === 1) break;
    done[i] = true;
    const s = S[i], take = (j: number, pts: TidePt[], c: number) => { if (cost[i] + c < cost[j]) { cost[j] = cost[i] + c; back[j] = [i, pts]; } };
    if (s.dry) {
      const left = S.map((_, j) => j).filter((j) => !done[j] && S[j].dry), ways = foot(s.dry, left.map((j) => S[j].dry!));
      left.forEach((j, n) => { const w = ways[n]; if (w) take(j, w.pts, w.cost + 1); });
    }
    // (a swim costs what it is long, and a little for getting in and out: a hop from raft to raft is the way where both go)
    if (s.wet) {
      const left = S.map((_, j) => j).filter((j) => j > 0 && !done[j] && S[j].wet && S[j].r === s.r), ways = swimPaths(s.r!, wet, s.wet, left.map((j) => S[j].wet!));
      left.forEach((j, n) => { const w = ways[n]; if (w) take(j, w, long(w) + 90); });
    }
  }
  const legs: TidePt[][] = [];
  for (let i = 1; back[i]; i = back[i]![0]) legs.unshift(back[i]![1]);
  return legs.flat();
}

/** a leg this planner knows no way for, by the bots' own (route.ts: lianas, climbs, marked roots, whatever the level check allows), on the stage as the water stands then */
function routeLeg(view: GeneratedStage, a: At, b: At, segs: Seg[], opts: RouteOpts): TidePt[] | null {
  const r = findRoute(asIfThere({ ...view, tides: undefined, spawnX: a.x, spawnY: a.y, exitTotemX: b.x, exitTotemY: b.y } as GeneratedStage) as never, [], opts);
  if (r.traced === 'failed') return null;
  segs.push(...r.segs);
  return sampleRoute(r).map((s) => ({ x: s.x, y: s.y, own: true as const, ...(s.seg.kind === 'rope' ? { rope: true as const } : {}) }));
}

/** (DIRECT-56: a leg with a dive AND a swing in it: this planner's own way to the furthest rest it can come to, and only from there the bots' own.
 *  The bots' own knows no dive: it went straight through a wall that stands in the water) */
function viaRest(stage: GeneratedStage, view: GeneratedStage, a: At, b: At, dug: ReadonlySet<string>, segs: Seg[], opts: RouteOpts): TidePt[] | null {
  const rests = (stage.checkpoints ?? []).filter((c) => (c.x - a.x) * (b.x - a.x) > 0 && Math.abs(c.x - a.x) < Math.abs(b.x - a.x)).sort((p, q) => (p.x - q.x) * Math.sign(b.x - a.x));
  let at = a, k = 0;
  const pts: TidePt[] = [], own: Seg[] = [], ends: At[] = [...rests.map((c) => ({ x: c.x, y: c.y })), b];
  while (k < ends.length) {
    // (as far as this planner goes by itself; from there one rest on by the bots' own)
    let n = -1, w: TidePt[] | null = null;
    for (let i = ends.length - 1; i >= k && !w; i--) { w = tideLeg(view, at, ends[i], dug); if (w) n = i; }
    if (!w) { w = routeLeg(view, at, ends[k], own, opts); n = k; }
    if (!w) return null;
    pts.push(...w); at = ends[n]; k = n + 1;
  }
  segs.push(...own);
  return pts;
}
type RouteOpts = NonNullable<Parameters<typeof findRoute>[2]>;
const cache = new Map<string, TideWay>();
/** the whole way, and every leg that has none, in words */
export function tideWay(stage: GeneratedStage, order?: readonly string[], opts: RouteOpts = {}): TideWay {
  const key = JSON.stringify([stage.config.id, stage.tides, stage.wheels, stage.buckets, stage.tanks, stage.spawnX, stage.exitTotemX, stage.platforms.map((p) => [p.x, p.y, p.width]), order, opts]);
  const had = cache.get(key);
  if (had) return had;
  const stops = tideStops(stage, order), done = new Set<string>(), dug = new Set<string>(), out: TideWay = { pts: [], pins: [], stops, bad: [] };
  let at = { x: stage.spawnX, y: stage.spawnY };
  const legs: Array<{ x: number; y: number; name: string; wheel?: string; dig?: { id: string }; stand?: true }> = [...stops, { name: 'the door', x: stage.exitTotemX, y: stage.exitTotemY ?? 0 }];
  for (const s of legs) {
    const view = viewOf(stage, done);
    // (a wheel is pushed from the side he comes from: he stands beside its post)
    const w = s.wheel ? stage.wheels!.find((q) => q.id === s.wheel)! : null, side = w ? (at.x <= w.x ? -1 : 1) : 0, to = w ? { x: w.x + side * (WHEEL.w / 2 + 22), y: s.y } : { x: s.x, y: s.y };
    // (DIRECT-56: and where his way comes up to the wheel on its other side, he pushes it from there: he never walks through its post)
    let own = tideLeg(view, at, to, dug);
    if (own && w && own.slice(-12).some((q) => Math.abs(q.y - s.y) < 4 && (q.x - w.x) * side < -WHEEL.w / 2)) own = tideLeg(view, at, { x: w.x - side * (WHEEL.w / 2 + 22), y: s.y }, dug) ?? own;
    const p = own ?? (w ? tideLeg(view, at, { x: w.x - side * (WHEEL.w / 2 + 22), y: s.y }, dug) : null) ?? viaRest(stage, view, at, to, dug, (out.segs ??= []), opts) ?? routeLeg(view, at, to, (out.segs ??= []), opts);
    if (!p) out.bad.push(`no way from x ${Math.round(at.x)}, y ${Math.round(at.y)} to ${s.name} (x ${Math.round(to.x)}, y ${Math.round(to.y)})${done.size ? `, with ${[...done].join(', ')} done` : ''}`);
    else {
      out.pts.push(...p);
      for (const id of mudOnWay(stage.softMud ?? [], p)) dug.add(id);
      if (s.dig) dug.add(s.dig.id);
      if (w || s.dig || s.stand) out.pins.push(out.pts.length - 1);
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
