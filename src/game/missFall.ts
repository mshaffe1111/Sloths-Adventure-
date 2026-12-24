/**
 * A MISS THAT COSTS A HEART, BY HEIGHT (ENG-W6LEAF, for 7-2; Matt's pick of 12-23; the ruling: "from storey 7's floor upward a miss costs one heart, below it nothing"):
 * a floor laid with this row takes one heart from whoever comes down on it from a hold more than `from` px over it, and he stays where he fell: no way back, no life lost by the
 * fall itself. A drop off the world's bottom has its own price (fallPrice.ts); this is for a shaft, whose storeys stand over one another at one x.
 *   WHAT COUNTS is the height of the last thing that held him (ground, a stone, a rope), not of his jump's top: his own hop from the floor and back costs nothing, however high.
 *   NEVER on Easy; never out of a sneeze (the nose threw him; till something else has held him); never twice for one fall.
 */
export interface MissFloorRow { x0: number; x1: number; y: number; /** more than this over it (px). Unset: MISS.from */ from?: number;
  /** [ENG-W78] THE HEART THAT LIES HERE COMES AGAIN (a beat's `hearts`, on this floor at x): after every so-manyth miss that cost him one, as soon as he has had the last. For one hard place: whoever learns slowly does not die of it */ heart?: { x: number; every: number } }
export const MISS = { /** a storey's two lowest stones cost nothing (82 and 165 px) */ from: 200, /** the least a row may ask: under it he would pay for his own hop off a step */ least: 90, /** his feet this near its top: he is on it */ near: 3, /** further than this in one step is no fall: he has been set down somewhere (a flag, a ledge he is put back on) */ set: 90 } as const;

/** what held him last: how high his feet were then; null: nothing since he was set down. `thrown`: a nose has him in the air. `at`: his feet a step ago */
export interface MissRun { from: number | null; thrown: boolean; at: number }
export const newMissRun = (): MissRun => ({ from: null, thrown: false, at: NaN });
/** him this step: his feet, whether anything holds him, and whether it is a nose */
export interface MissHim { x: number; y: number; grounded: boolean; held: boolean; nose: boolean }

/** one step; true: he has just come down on one of these floors from too high */
export function stepMiss(r: MissRun, rows: readonly MissFloorRow[], him: MissHim, easy: boolean): boolean {
  if (Math.abs(him.y - r.at) > MISS.set) { r.from = null; r.thrown = false; }
  r.at = him.y;
  if (!him.grounded && !him.held) return false;
  const from = r.from, free = r.thrown || easy;
  r.from = him.y; r.thrown = him.nose;
  if (!him.grounded || from === null || free) return false;
  return rows.some((q) => him.x >= q.x0 && him.x <= q.x1 && Math.abs(him.y - q.y) <= MISS.near && q.y - from > (q.from ?? MISS.from));
}

/** what is wrong with a row, in words */
export function missFaults(q: MissFloorRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>): string[] {
  const out: string[] = [], at = `the floor that costs a heart at y ${q.y}`;
  if (!(q.x1 > q.x0)) out.push(`${at}: it has no width`);
  if (q.from !== undefined && !(q.from >= MISS.least)) out.push(`${at}: from ${q.from} px he would pay for a hop off a step (${MISS.least} at least)`);
  if (q.heart && !(q.heart.every >= 1 && Number.isInteger(q.heart.every))) out.push(`${at}: its heart comes again after every ${q.heart.every} misses: 1 or more`);
  if (q.heart && !(q.heart.x >= q.x0 && q.heart.x <= q.x1)) out.push(`${at}: its heart at x ${q.heart.x} does not lie on it`);
  if (!floors.some((f) => Math.abs(f.y - q.y) < 1 && f.x0 < q.x1 && f.x1 > q.x0)) out.push(`${at}: no floor of the level lies there`);
  return out;
}
