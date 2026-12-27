/**
 * sleeperView — WHAT THE LEVEL CHECK SEES of the rooms of the stones that sleep (ENG-W6HERD; levelCheck.ts validateStage). The check reads a stage standing still, with every wall up and
 * every stone where it lay first: it found no way out. Nothing is given here: a room is read back from what is LAID in the stage (its floors, ledges, vines, stones, the hollow) and
 * played on the map the hand plays (brinkMap.ts: he walks, hops, climbs and leans, a cell at a time). Only if the little one gets home from the door he comes in by is its wall down, and
 * the big ones lie where that way left them. A ledge, a vine or a stone short, and the wall stands, and the check says so.
 * The slope has no riddle: its wall is down if the stone lies over it, it goes down without a gap, and the hollow is in the floor at its foot; the arms if their way does, too.
 * A room of big ones only has no wall: one stone there is a step beside a ledge it is needed for, if he can lean it there. One step a ledge: at all its places at once it was a slab over
 * the whole floor.
 */
import { pushed, roomMap, route, through, type Lain } from './brinkMap.ts';
import { DOUBLE_RISE } from './physics.ts';
import type { BrinkRoom } from './direct/brinkLay.ts';
import type { RollerLaid, Slope } from './roller.ts';
import type { Platform, Vine } from './types.ts';

interface Stage { rollers?: readonly RollerLaid[]; platforms: Platform[]; vines?: readonly Vine[] }
const solid = (p: Platform) => p.type === 'solid' && !p.broken;
/** is there floor at this height under x */
const floorAt = (P: readonly Platform[], x: number, y: number, off = 3): boolean => P.some((p) => solid(p) && x >= p.x - 1 && x <= p.x + p.width + 1 && Math.abs(p.y - y) <= off);
/** does it go down from end to end with a floor under every step of the way */
const runsDown = (P: readonly Platform[], s: Slope): boolean => { for (let x = s.x0 + 4; x < s.x1; x += 8) if (!floorAt(P, x, s.y0 + ((s.y1 - s.y0) * (x - s.x0)) / (s.x1 - s.x0), 10)) return false; return s.y1 > s.y0; };

/** the room as the map knows one, from what stands in the stage; undefined: something its row names is not there */
export function roomLaid(stage: Stage, l: RollerLaid): BrinkRoom | undefined {
  const E = l.edges; if (!E) return undefined;
  const [X, end] = E.bounds, F = E.base, own = new Set([...Object.values(l.ids), l.gateId, ...(l.armIds ? [l.armIds.right, l.armIds.fist, l.armIds.gate, ...l.armIds.palm] : [])]), rest = stage.platforms.filter((p) => solid(p) && !own.has(p.id));
  const stones = l.stones.map((s) => ({ s, p: stage.platforms.find((p) => p.id === l.ids[s.id]) }));
  if (stones.some((q) => !q.p) || (l.gate && !stage.platforms.some((p) => p.id === l.gateId))) return undefined;
  // (the floor he comes in on, and the one behind the wall)
  const door = rest.filter((p) => p.x < X - 20 && p.x + p.width > X - 60 || p.x <= X && p.x + p.width > X + 20).filter((p) => p.y >= F - 400).sort((a, b) => Math.abs(a.x + a.width - X) - Math.abs(b.x + b.width - X)), enter = door.find((p) => p.x < X - 20) ?? door[0];
  const floors = rest.filter((p) => p.x < end - 1 && p.x + p.width > X + 1).map((p) => [Math.max(0, p.x - X), Math.min(end - X, p.x + p.width - X), F - p.y, p.height] as const);
  const vines = (E.vines ?? []).filter((v) => stage.vines?.some((q) => q.vineType === 'tree_climb' && Math.abs(q.x - v.x) < 1 && Math.abs(q.topY - v.top) < 1 && Math.abs(q.bottomY - v.bottom) < 40)).map((v) => [v.x - X, F - v.top, F - v.bottom] as const);
  return {
    n: 'laid', w: end - X, floors, vines, enter: enter ? F - enter.y : 0, out: F - (l.gate?.floor ?? F), hollow: l.hollow ? [l.hollow.x - X, F - (l.hollow.floor ?? F)] : [NaN, NaN],
    stones: stones.map(({ s, p }) => ({ id: s.id, mid: p!.x + s.size / 2 - X, up: F - p!.y - s.size, size: s.size, ...(s.little ? { little: true as const } : {}) })),
    ...(E.keeps ? { keeps: E.keeps } : {}), ...(E.runs ? { runs: true as const } : {}),
  };
}
/** how the big ones lie once the room is done (the little one is no wall any more); undefined: it can't be done */
function done(stage: Stage, l: RollerLaid): Lain[] | undefined {
  const E = l.edges!, room = roomLaid(stage, l), H = l.hollow;
  if (!room || !H) return undefined;
  if (!E.slope) return through(room)?.at(-1)!.filter((_, i) => !room.stones[i].little);
  const q = room.stones.find((s) => s.little), P = stage.platforms;
  return q && q.mid + E.bounds[0] < E.slope.x0 && floorAt(P, q.mid + E.bounds[0], E.base - q.up) && runsDown(P, E.slope) && H.x > E.slope.x1 && floorAt(P, H.x, H.floor ?? E.base) ? [] : undefined;
}
/** every place one big stone alone can be leaned to, he himself getting round it */
function places(room: BrinkRoom): Lain[] {
  const first = room.stones.map(({ mid, up, size }) => ({ mid, up, size })), door = { x: -40, up: room.enter }, seen = new Map([[`${first[0].mid},${first[0].up}`, first[0]]]), q = [{ at: first[0], him: door }];
  for (let s = q.shift(); s; s = q.shift()) {
    const m = roomMap(room, [s.at]), him = m.spots.find((z) => z.x === s!.him.x && z.up === s!.him.up);
    for (const d of [1, -1]) {
      const from = m.spots.find((z) => z.x === s!.at.mid - d * 80 && z.up === s!.at.up), to = him && from && route(m, him, from) ? pushed(room, [s.at], 0, d)?.stones[0] : undefined;
      if (to && !seen.has(`${to.mid},${to.up}`)) { seen.set(`${to.mid},${to.up}`, to); q.push({ at: to, him: { x: s.at.mid, up: s.at.up } }); }
    }
  }
  return [...seen.values()];
}

/** the walls of these rooms that still stand in the view: the check is told of each (CheckOptions `whole`). It knows a wall only where a jump would have to go over one: two floors that meet at
 *  a wall's foot it walked along from one to the other, right through it */
export const sleeperWalls = (seen: Stage): Array<{ x: number; width: number; top: number; bottom: number }> =>
  (seen.rollers ?? []).filter((l) => l.edges).flatMap((l) => [l.gateId, l.armIds?.gate]).flatMap((id) => { const p = id === undefined ? undefined : seen.platforms.find((q) => q.id === id && solid(q)); return p ? [{ x: p.x, width: p.width, top: p.y, bottom: p.y + p.height }] : []; });

export function sleeperView<S extends Stage>(stage: S): S {
  const rows = (stage.rollers ?? []).filter((l) => l.edges);
  if (!rows.length) return stage;
  const gone = new Set<number>(), put = new Map<number, Partial<Platform>>(), more: Platform[] = [];
  let id = 1 + Math.max(0, ...stage.platforms.map((p) => p.id));
  for (const l of rows) {
    const [X] = l.edges!.bounds, F = l.edges!.base, big = l.stones.filter((s) => !s.little), at = (q: Lain) => ({ x: X + q.mid - q.size / 2, y: F - q.up - q.size });
    if (!l.hollow) {
      const room = l.stones.length === 1 ? roomLaid(stage, l) : undefined, own = stage.platforms.find((p) => p.id === l.ids[l.stones[0]?.id]);
      if (!room || !own) continue;
      const all = places({ ...room, hollow: [NaN, NaN] });
      for (const f of room.floors) {
        // (a ledge no two jumps from the floor get him on to: the place nearest beside it, not under it)
        const beside = (q: Lain) => Math.max(f[0] - q.mid - q.size / 2, q.mid - q.size / 2 - f[1]), step = all.filter((q) => f[2] - q.up > DOUBLE_RISE && beside(q) >= -1).sort((a, b) => beside(a) - beside(b))[0];
        if (step && Math.abs(at(step).x - own.x) > 1) more.push({ ...own, ...at(step), id: id++, lean: undefined });
      }
      continue;
    }
    const end = done(stage, l); if (!end) continue;
    gone.add(l.gateId!); for (const s of l.stones) if (s.little) gone.add(l.ids[s.id]);
    big.forEach((s, i) => put.set(l.ids[s.id], at(end[i])));
    const a = l.edges!.arms;
    if (a && l.armIds && runsDown(stage.platforms, a.way) && floorAt(stage.platforms.filter((p) => !l.armIds!.palm.includes(p.id)), a.x, a.floor)) { gone.add(l.armIds.gate); put.set(l.armIds.fist, { broken: false }); }
  }
  return { ...stage, platforms: [...stage.platforms.filter((p) => !gone.has(p.id)).map((p) => (put.has(p.id) ? { ...p, ...put.get(p.id) } : p)), ...more] };
}
