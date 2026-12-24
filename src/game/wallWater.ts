/**
 * wallWater — GREEN WATER RUNNING DOWN INSIDE AN OLD WALL (ENG-W6LEAF; World 7's 7-2). A tall, narrow channel in old stone, thin quiet water in it, a green
 * light of its own. LOOK ONLY: it pushes nothing, carries nothing, wets nobody. Where a ledge stands across it the water breaks: a splash on the ledge, shade
 * under it, a thread off each end that stands in the water. A ledge that goes lets it run again. Pure; run by pieces/wallWaterPiece.ts, drawn by wallWaterArt.ts.
 */
import type { Platform } from './types.ts';
import type { WallThing } from './w7FaceArt.ts';

/** ONE ROW: the channel (x0..x1, top down to its foot; `foot` 'pool': it lands with a splash, 'off': it runs on out of the picture), and how far the old
 *  stone reaches either side of it (px; unset 0: the level has its own wall there and the channel only its own worn edge) */
export interface WallWaterRow { x0: number; x1: number; top: number; bottom: number; foot?: 'pool' | 'off'; stone?: readonly [number, number]; /** things set into that stone, behind everything (w7FaceArt.ts): its middle x, its foot y (roots and a column: the middle), how wide */ set?: readonly WallSet[]; /** the old stone stands on over its top from x0 to x1, a broken wall: so high at its two sides, lower between (px). No water in it. `fall`: over so many px at its left end it comes down to nothing, where no post hides its side */ crown?: { x0: number; x1: number; h: number; fall?: number } }
export interface WallSet { n: WallThing; look: 0 | 1; x: number; y: number; w: number; flip?: true }

export const WALL_WATER = {
  /** a channel is this narrow and this wide at most (px; about 100 is the usual, 300 the one great fall), and at least this tall for its width */
  min: 50, max: 330, tall: 3,
  /** how fast its water runs (px/s): World 4's falls run 300 */
  speed: 130,
  /** a floor counts as a ledge across it with this much of it in the water (px), and when it is no deeper than this (px) */
  into: 14, deep: 90,
  /** the worn edge of old stone drawn with the channel itself, either side (px) */
  edge: 220,
} as const;

/** the floors that may stand across this water: the piece looks at these alone, every frame */
export const across = (w: WallWaterRow, floors: readonly Platform[]): Platform[] =>
  floors.filter((q) => q.height <= WALL_WATER.deep && Math.min(q.x + q.width, w.x1) - Math.max(q.x, w.x0) >= WALL_WATER.into && q.y > w.top + 30 && q.y < w.bottom - 10);
/** the part of the water a ledge breaks */
export const broken = (w: WallWaterRow, q: Pick<Platform, 'x' | 'width'>): { a: number; b: number } => ({ a: Math.max(w.x0, q.x), b: Math.min(w.x1, q.x + q.width) });

/** how far off it is heard (px): all of it this near to its side, none of it this far; and past its top or foot, none this far */
export const WATER_HEARD = { all: 160, none: 900, over: 420 } as const;
/** the water he hears, standing here: the one that is loudest to him, how wide, how near (0..1) and on which side (-1..1). Null: none is near enough */
export function loudest(rows: readonly WallWaterRow[], x: number, y: number): { wide: number; near: number; side: number } | null {
  let best: { wide: number; near: number; side: number } | null = null;
  for (const w of rows) {
    const dx = Math.max(w.x0 - x, x - w.x1, 0), dy = Math.max(w.top - y, y - w.bottom, 0);
    const near = Math.min(1, Math.max(0, 1 - (dx - WATER_HEARD.all) / (WATER_HEARD.none - WATER_HEARD.all))) * Math.max(0, 1 - dy / WATER_HEARD.over), wide = w.x1 - w.x0;
    if (near > 0 && (!best || near * wide > best.near * best.wide)) best = { wide, near, side: Math.max(-1, Math.min(1, ((w.x0 + w.x1) / 2 - x) / 600)) };
  }
  return best;
}

/** what is wrong with a row, in words (none: it may be laid) */
export function wallWaterFaults(w: WallWaterRow, world: { width: number; height: number }): string[] {
  const at = `the wall's water at x ${w.x0}..${w.x1}`, wide = w.x1 - w.x0, out: string[] = [];
  if (!(wide >= WALL_WATER.min && wide <= WALL_WATER.max)) out.push(`${at}: ${wide} px wide, not ${WALL_WATER.min} to ${WALL_WATER.max}`);
  if (!(w.bottom - w.top >= wide * WALL_WATER.tall)) out.push(`${at}: ${w.bottom - w.top} px tall: it is a tall and narrow thing`);
  if (w.x0 < 0 || w.x1 > world.width || w.top < 0 || w.bottom > world.height) out.push(`${at}: outside the world`);
  for (const q of w.set ?? []) if (q.x - q.w / 2 < w.x0 - (w.stone?.[0] ?? 0) || q.x + q.w / 2 > w.x1 + (w.stone?.[1] ?? 0) || q.y > w.bottom || q.y < w.top) out.push(`${at}: the ${q.n} at x ${q.x}, y ${q.y} is not in its stone`);
  if (w.crown && !(w.crown.x1 - w.crown.x0 >= 200 && w.crown.x1 - w.crown.x0 <= 700 && w.crown.h >= 60 && w.crown.h <= 260 && w.top - w.crown.h > 0)) out.push(`${at}: a crown ${w.crown.x1 - w.crown.x0} wide and ${w.crown.h} high`);
  if (w.stone?.some((s) => s < 0)) out.push(`${at}: stone of ${w.stone.join(' and ')} px`);
  return out;
}
