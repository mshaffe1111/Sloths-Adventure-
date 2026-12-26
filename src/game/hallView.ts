/**
 * hallView — WHAT THE LEVEL CHECK SEES of the golem's halls (7-9; levelCheck.ts validateStage, tools/inspect/route.ts). The check reads a stage standing still, and here the floors are hands that
 * go when all four are on them, every door opens only to all four, and a door leads into the next hall far off. So the halls are played out first, by their own rule (hall.ts would, walkRun), in every
 * order there is, and the check is handed what that finds:
 *   a floor   wherever a hand can come to lie, and nowhere else
 *   a link    for each ride, from where he steps on to where it sets him down; and for the stair behind the wall of a hall whose floors shut
 *   a wall    in every door out: he can fall through a hole and stand before it by himself, and it is shut (the check used to walk him out there)
 *   a link    through that door into the next hall, ONLY where the rule gets all four to it from EVERY way the hall can come to lie. One order that locks them in, and the door stays shut
 * What it does not say: which order. A floor stands in every place it can come to at once, so a way read off the check's graph may use two that never lie there together.
 */
import { comesInAt, HALL, left, STAIR, walkRun, wide, would, type HallLaid, type HallRow, type Piece } from './hall.ts';
import { COMES_IN, type BrowLaid } from './brow.ts';
import type { KitWall } from './puzzleCheck.ts';
import type { Platform } from './types.ts';

/** a place in a hall, `column,floor` */
type Place = string;
export interface HallWays { /** wherever a hand can lie */ places: Set<Place>; /** from, to */ rides: Map<Place, Set<Place>>; /** the stair is of use */ stair: boolean; /** how many ways it can come to lie; and in how many of them all four can never get out again */ states: number; lost: number }

/** a hall played out: every ride he can take with the three, from every way it can come to lie */
export function hallWays(r: HallRow): HallWays {
  interface At { ps: readonly Piece[]; shut: Array<readonly [number, number]>; g: number; x: number }
  const ways: HallWays = { places: new Set(), rides: new Map(), stair: false, states: 0, lost: 0 };
  const put = (c: number, g: number): Piece => ({ id: 0, c, g, y: 0, n: 0, t: 0, need: 0, armed: true, hold: null, glow: 9, reach: 0, grab: [0, 0], up: [0, 0, 0, 0], legs: [0, 0, 0, 0], stir: 0 });
  const todo: At[] = [{ ps: r.cols.flatMap((a, c) => a.map((g) => put(c, g))), shut: [], g: r.in[1], x: r.in[0] < 0 ? 0 : wide(r) }];
  const index = new Map<string, number>(), from: number[][] = [], open: number[] = [];
  const place = (c: number, g: number): Place => `${c},${g}`;
  const meet = (at: At, by: number) => {
    const hall: HallRow = { ...r, solid: [...r.solid, ...at.shut] }, [a, b] = walkRun(hall, at.ps, at.g, at.x);
    const key = `${at.ps.map((q) => place(q.c, q.g)).sort().join(' ')}|${at.shut.map((q) => place(q[0], q[1])).sort().join(' ')}|${at.g}|${a}`;
    let i = index.get(key);
    if (i === undefined) { i = index.size; index.set(key, i); from.push([]); next(at, hall, a, b, i); }
    if (by >= 0) from[i].push(by);
  };
  const later: Array<() => void> = [];
  const next = (at: At, hall: HallRow, a: number, b: number, i: number) => {
    for (const q of at.ps) ways.places.add(place(q.c, q.g));
    const side = (d: -1 | 1) => (d < 0 ? a === 0 : b === r.cols.length);
    if (at.g === r.out[1] && side(r.out[0])) open.push(i);
    if (r.stair && at.g === r.floors - 1 && side(r.stair) && at.ps.some((q) => q.g === 0)) { ways.stair = true; later.push(() => meet({ ...at, g: 0, x: r.stair! < 0 ? 0 : wide(r) }, i)); }
    for (const q of at.ps) if (q.g === at.g && q.c >= a && q.c < b) {
      const w = would(hall, at.ps, q), by = w.kind === 'down' ? 1 : w.kind === 'up' ? -1 : 0;
      if (!by) continue;
      const f = place(q.c, q.g), to = place(q.c, q.g + by);
      if (!ways.rides.has(f)) ways.rides.set(f, new Set());
      ways.rides.get(f)!.add(to);
      later.push(() => meet({ ps: at.ps.map((o) => (w.ps.includes(o) ? { ...o, g: o.g + by } : o)), shut: r.lid && by > 0 ? [...at.shut, ...w.ps.map((o) => [o.c, o.g] as const)] : at.shut, g: at.g + by, x: left(q.c) + HALL.piece / 2 }, i));
    }
  };
  meet(todo[0], -1);
  while (later.length) later.pop()!();
  // (back from every open door: whoever is not met on the way is locked in)
  const out = new Set(open), back = [...open];
  while (back.length) for (const j of from[back.pop()!]) if (!out.has(j)) { out.add(j); back.push(j); }
  ways.states = index.size; ways.lost = index.size - out.size;
  return ways;
}

const DOOR = { out: 20, thick: 40, body: 16 } as const;
interface Seen { platforms: Platform[]; golemHalls?: HallLaid[]; golemBrow?: BrowLaid; links?: Array<{ from: number; to: number }>; hallDoors?: KitWall[] }
export function hallView<S extends Seen>(stage: S): S {
  const halls = stage.golemHalls;
  if (!halls?.length || stage.hallDoors) return stage;
  let id = 1 + Math.max(0, ...stage.platforms.map((p) => p.id));
  let platforms = [...stage.platforms];
  const links = [...(stage.links ?? [])], doors: KitWall[] = [];
  const floorAt = (x: number, y: number) => platforms.find((p) => !p.broken && Math.abs(p.y - y) < 2 && x >= p.x && x <= p.x + p.width);
  const fault = (h: HallLaid, what: string) => new Error(`hallView: the hall at x ${h.x}: ${what}`);
  const outside: number[] = [];
  for (const h of halls) {
    const ways = hallWays(h), W = wide(h), own = new Map<Place, number>(), start = h.cols.flatMap((a, c) => a.map((g): Place => `${c},${g}`));
    start.forEach((q, i) => own.set(q, h.plats[i]));
    const like = platforms.find((p) => p.id === h.plats[0]);
    for (const q of ways.places) if (!own.has(q)) { const [c, g] = q.split(',').map(Number); own.set(q, id); platforms.push({ ...like!, id: id++, x: h.x + left(c), y: h.y + g * HALL.floor, width: HALL.piece }); }
    for (const [a, tos] of ways.rides) for (const b of tos) links.push({ from: own.get(a)!, to: own.get(b)! });
    if (h.stair) {
      const x = h.stair < 0 ? h.x - STAIR / 2 : h.x + W + STAIR / 2, low = floorAt(x, h.y + (h.floors - 1) * HALL.floor), top = floorAt(x, h.y);
      if (!low || !top) throw fault(h, 'its stair has no floor');
      if (ways.stair) links.push({ from: low.id, to: top.id });
    }
    // the door out: its floor in two, a wall between them
    const d = h.out[0], y = h.y + h.out[1] * HALL.floor, sill = h.x + (d < 0 ? 0 : W), run = floorAt(sill, y);
    if (!run) throw fault(h, 'its door out has no floor');
    const face = sill + d * DOOR.out, back = face + d * DOOR.thick, past = back + d * DOOR.body, end = d < 0 ? run.x : run.x + run.width;
    if (d * (end - past) < 60) throw fault(h, 'its passage out is too short to stand in');
    const inner = { ...run, x: d < 0 ? face + DOOR.body : run.x, width: d < 0 ? run.x + run.width - face - DOOR.body : face - DOOR.body - run.x }, outer = { ...run, id: id++, x: Math.min(past, end), width: Math.abs(end - past) };
    platforms = platforms.flatMap((p) => (p === run ? [inner, outer] : [p]));
    doors.push({ x: Math.min(face, back), width: DOOR.thick, top: y - HALL.floor + HALL.thick, bottom: y });
    if (!ways.lost) links.push({ from: inner.id, to: outer.id });
    outside.push(outer.id);
  }
  halls.forEach((_, i) => {
    const n = halls[i + 1], b = stage.golemBrow, to = n ? floorAt(n.x + comesInAt(n), n.y + n.in[1] * HALL.floor)?.id : b?.ledge;
    if (n && to === undefined) throw fault(n, 'nothing to stand on where he comes in');
    if (to !== undefined) links.push({ from: outside[i], to });
  });
  return { ...stage, platforms, links, hallDoors: doors };
}

/**
 * THIS LEVEL PUTS HIM BACK BY ITS OWN HALLS: it has no flags, and a lost life brings him to where he came into the hall he was in, the hall as it was at its start (pieces/hallPiece.ts `rest`,
 * `respawn`; proven in the real engine hall by hall, Continue too: hall.test.ts "a life lost"). Those places in the order he meets them, the first of them where the level begins, the last on the ledge
 * before the great face. null: a stage without halls
 */
export function hallRests(stage: { golemHalls?: HallLaid[]; golemBrow?: BrowLaid; spawnX: number; spawnY: number }): Array<{ x: number; y: number }> | null {
  const halls = stage.golemHalls, b = stage.golemBrow;
  if (!halls?.length) return null;
  return [{ x: stage.spawnX, y: stage.spawnY }, ...halls.slice(1).map((n) => ({ x: n.x + comesInAt(n), y: n.y + n.in[1] * HALL.floor })), ...(b ? [{ x: b.x + COMES_IN, y: b.y }] : [])];
}

/**
 * THE DOORS HE GOES THROUGH: from the door out of each hall to where he stands in the next one (px in the level), the last to the ledge before the great face. What lies between is wall: he never runs it,
 * and whoever measures his way in px (petals, flags) leaves it out. Empty: a stage without halls
 */
export function hallDoorsThrough(stage: { golemHalls?: HallLaid[]; golemBrow?: BrowLaid }): Array<{ from: number; to: number }> {
  const halls = stage.golemHalls ?? [], b = stage.golemBrow;
  return halls.flatMap((h, i) => { const n = halls[i + 1], from = h.x + (h.out[0] < 0 ? 0 : wide(h)); return n ? [{ from, to: n.x + comesInAt(n) }] : b ? [{ from, to: b.x + COMES_IN }] : []; });
}
