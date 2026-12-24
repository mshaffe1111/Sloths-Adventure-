/**
 * tank — A RAFT THAT RISES IN A TANK (World 6's mill, 6-7; ENG-W6TIDE): four walls of its own, a raft as wide as they are, water under it. He steps on at
 * its foot; a gate goes up behind him; water runs in and lifts him to the rim, and he walks off. Once he is off it the water runs out and it comes down,
 * and the gate with it. Nothing in it runs by itself: it goes because he is on it. It is no open water (the raft lies on all of it: nobody swims in it), so
 * it may stand under a channel or over a cellar. pieces/tankPiece.ts runs and draws it. No stage id, world number or x of its own.
 */
import type { Platform } from './types.ts';

export interface TankRow {
  id: string;
  /** it waits for this wheel (wheels.ts), or runs from the start */
  wheel?: string;
  /** inside its walls */
  x0: number;
  x1: number;
  /** the raft's deck at its foot: the landing he comes from; and at its rim: the floor he steps off onto */
  low: number;
  high: number;
  /** the side he comes in by, at its foot */
  door: -1 | 1;
}
/** laid: its raft's and its gate's platforms */
export interface TankLaid extends TankRow { raft: number; gate: number }
export const TANK = {
  /** its walls, its gate's height, the water under the raft at its foot, its floor (px) */
  wall: 26, gate: 128, pit: 70, floor: 30, raft: 40,
  /** how fast it goes (px/s): up, down, the most; nothing of it lasts longer than this (s); it sets off and stops over this long (s) */
  up: 120, down: 190, most: 260, longest: 4.6, ease: 0.35,
  /** he stands on it this long before it goes; he is off it this long before it sinks (s) */
  on: 0.25, off: 0.6,
  wide: [150, 280], rise: [180, 900],
} as const;
type Box = Pick<Platform, 'x' | 'y' | 'width' | 'height'>;
/** what it is laid as: raft and gate first, then its walls and its floor */
export function tankBoxes(t: TankRow): { raft: Box; gate: Box; walls: Box[] } {
  const L = t.x0 - TANK.wall, R = t.x1, d = t.door < 0 ? L : R, o = t.door < 0 ? R : L, foot = t.low + TANK.pit;
  return {
    raft: { x: t.x0 + 3, y: t.low, width: t.x1 - t.x0 - 6, height: TANK.raft },
    gate: { x: d, y: t.low - TANK.gate, width: TANK.wall, height: TANK.gate },
    walls: [
      { x: d, y: t.high, width: TANK.wall, height: t.low - TANK.gate - t.high },
      { x: d, y: t.low, width: TANK.wall, height: TANK.pit },
      { x: o, y: t.high, width: TANK.wall, height: foot - t.high },
      { x: L, y: foot, width: R + TANK.wall - L, height: TANK.floor },
    ],
  };
}
/** how fast it goes one way (px/s) */
export const tankSpeed = (t: TankRow, up: boolean): number => Math.min(TANK.most, Math.max(up ? TANK.up : TANK.down, (t.low - t.high) / (TANK.longest - TANK.ease)));

/** what is wrong with a level's tanks, in words (direct/lay.ts throws them); [] when they are right */
export function tankFaults(rows: readonly TankLaid[], platforms: readonly Platform[], own: ReadonlySet<number>, wheels: readonly string[]): string[] {
  const bad: string[] = [], solid = platforms.filter((p) => p.type === 'solid' && !p.broken && !own.has(p.id));
  rows.forEach((t, i) => {
    const name = `tank '${t.id}'`, w = t.x1 - t.x0, up = t.low - t.high, x0 = t.x0 - TANK.wall, x1 = t.x1 + TANK.wall;
    if (rows.findIndex((q) => q.id === t.id) !== i) bad.push(`${name}: its id is used twice`);
    if (t.wheel !== undefined && !wheels.includes(t.wheel)) bad.push(`${name} waits on wheel '${t.wheel}', which this level does not lay`);
    if (!(w >= TANK.wide[0] && w <= TANK.wide[1])) bad.push(`${name} is ${w} px wide inside: ${TANK.wide[0]} to ${TANK.wide[1]}`);
    if (!(up >= TANK.rise[0] && up <= TANK.rise[1])) bad.push(`${name} rises ${up} px: ${TANK.rise[0]} to ${TANK.rise[1]}`);
    const beside = (side: -1 | 1, y: number, off: number) => solid.some((p) => Math.abs(p.y - y) <= off && (side < 0 ? p.x + p.width >= x0 - 2 && p.x < x0 - 80 : p.x <= x1 + 2 && p.x + p.width > x1 + 80));
    if (!beside(t.door, t.low, 2)) bad.push(`${name} has no landing at y ${t.low} at its door, on its ${t.door < 0 ? 'left' : 'right'}, 80 px or more of it`);
    if (!beside(-1, t.high, 2) && !beside(1, t.high, 2)) bad.push(`${name} has no floor level with its rim (y ${t.high}) on either side to walk off onto`);
    const hit = solid.find((p) => p.x < x1 - 2 && p.x + p.width > x0 + 2 && p.y < t.low + TANK.pit + TANK.floor && p.y + p.height > t.high - 110);
    if (hit) bad.push(`${name} has something in it, or under 110 px over its rim: at x ${Math.round(hit.x)}, y ${Math.round(hit.y)}`);
  });
  return bad;
}
