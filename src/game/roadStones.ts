/**
 * roadStones: THE STONES HE HOPS ON 9-4'S ROAD, in World 9's own black rock (ENG-W9FIRE, 12-27; cut by reference/art/w9-ember/stones.py as ART-W6 cut the doorstep). The lead: a hop he cannot see before the red is a fault. The
 * engine's own small block was a flat pale one, and the lamps' light took what outline it had. One sheet, three dots to a px of the world; each stone its own width, never stretched.
 */
import { trackAtlas } from './atlasLoader.ts';

/** where each lies in the sheet; in each the top he stands on is 8 px down, its sides 6 px in, and it goes 3 px into the road */
const AT: Readonly<Record<string, readonly [number, number, number, number]>> = {
  'block-110': [0, 0, 366, 228],
  'table-64': [372, 0, 228, 228],
  'table-80': [606, 0, 276, 228],
  'table-110': [0, 234, 366, 228],
  'table-140': [372, 234, 456, 228],
};
/** the outline of a table's two near legs, ink and all, as stones.py cut them: px from its left side, and up from the road. A coal under it is not drawn where one stands (`behindLegs`) */
const LEGS: Readonly<Record<number, ReadonlyArray<ReadonlyArray<readonly [number, number]>>>> = {
  64: [[[1.5, 43.9], [12.5, 43.9], [11.0, 27.9], [15.0, 1.0], [11.5, -3.0], [2.5, -3.0], [-1.0, 2.0], [1.8, 25.9]], [[51.5, 43.9], [62.5, 43.9], [62.1, 27.9], [65.0, 1.0], [61.5, -3.0], [52.5, -3.0], [49.0, 2.0], [51.3, 25.9]]],
  80: [[[1.5, 43.9], [14.5, 43.9], [14.8, 27.9], [17.0, 1.0], [13.5, -3.0], [2.5, -3.0], [-1.0, 2.0], [1.6, 25.9]], [[65.5, 43.9], [78.5, 43.9], [77.2, 27.9], [81.0, 1.0], [77.5, -3.0], [66.5, -3.0], [63.0, 2.0], [66.1, 25.9]]],
  110: [[[1.5, 43.9], [17.5, 43.9], [17.2, 27.9], [20.0, 1.0], [16.5, -3.0], [2.5, -3.0], [-1.0, 2.0], [2.1, 25.9]], [[92.5, 43.9], [108.5, 43.9], [107.2, 27.9], [111.0, 1.0], [107.5, -3.0], [93.5, -3.0], [90.0, 2.0], [93.5, 25.9]]],
  140: [[[1.5, 43.9], [17.5, 43.9], [16.8, 27.9], [20.0, 1.0], [16.5, -3.0], [2.5, -3.0], [-1.0, 2.0], [2.3, 25.9]], [[122.5, 43.9], [138.5, 43.9], [137.0, 27.9], [141.0, 1.0], [137.5, -3.0], [123.5, -3.0], [120.0, 2.0], [122.4, 25.9]]],
};
/** a stone: its left side, its width, the floor it stands on; `open`: A TABLE, a capstone on legs: a low coal rolls through under it, before the far legs and behind the near ones, and is seen all the way but there (the lead, 12-27: nothing burns in the
 *  middle of a rock) */
export interface RoadStone { x: number; w: number; floor: number; open?: true }
export const STONE_UP = 60;
let im: HTMLImageElement | null = null, there = false;
export function loadStones(): boolean {
  if (!im && typeof Image !== 'undefined') { im = new Image(); trackAtlas(im, new URL('../assets/w9/w9-stones.webp', import.meta.url).href, () => { there = true; }, () => { im = null; }, () => { im = null; there = false; }); }
  return there;
}
const picture = (q: RoadStone): string => `${q.open ? 'table' : 'block'}-${q.w}`;
/** drawn where it stands, once, with the road: the night lies over it as over everything there */
export function drawStone(g: CanvasRenderingContext2D, q: RoadStone): void {
  const a = AT[picture(q)]; if (!a || !loadStones()) return;
  g.drawImage(im!, a[0], a[1], a[2], a[3], q.x - 6, q.floor - STONE_UP - 8, a[2] / 3, a[3] / 3);
}
/** what `draw` draws, and none of it where a near leg of one of these tables stands: the leg is before it, solid, as light or as dark as the road has it (drawn again over the night, thinned to look dark, a coal shone through it: the lead, 12-28) */
export function behindLegs(g: CanvasRenderingContext2D, tables: readonly RoadStone[], v: { x: number; y: number; w: number; h: number }, draw: () => void): void {
  const near = tables.filter((q) => q.open && LEGS[q.w] && q.x < v.x + v.w + 20 && q.x + q.w > v.x - 20); if (!near.length) return draw();
  g.save(); g.beginPath(); g.rect(v.x - 40, v.y - 40, v.w + 80, v.h + 80);
  for (const q of near) for (const leg of LEGS[q.w]) { leg.forEach(([x, up], i) => (i ? g.lineTo(q.x + x, q.floor - up) : g.moveTo(q.x + x, q.floor - up))); g.closePath(); }
  g.clip('evenodd'); draw(); g.restore();
}
/** ONE THAT LEAPS sets out beside a table, never from under it: it would come up through the stone (READ-2, 12-28). From `from`, to the left, past the light's end: the nearest place on this side of every table on its way up */
export const besideTables = (tables: readonly RoadStone[], end: number, from: number): number => tables.reduce((x, q) => (q.open && q.x + q.w > end && q.x < x + 20 ? Math.min(x, q.x - 26) : x), from);
/** (a test) every picture's place */
export const stonePlaces = (): Array<readonly [number, number, number, number]> => Object.values(AT);
/** (a test) the near legs of a table so wide */
export const stoneLegs = (w: number) => LEGS[w];
/** a low coal's way along a floor, as far as it is seen (world x) */
export interface CoalWay { x0: number; x1: number; floor: number }
/** what is wrong with them, in words: each has its picture, stands just where the level has a block to hop on, and no low coal's way goes through a whole one */
export const stoneFaults = (list: readonly RoadStone[], floors: ReadonlyArray<{ x0: number; x1: number; y: number }>, ways: readonly CoalWay[] = []): string[] => list.flatMap((q) => [...(AT[picture(q)] ? [] : [`the stone at x ${q.x}: no picture ${q.w} px wide`]), ...(floors.some((f) => f.x0 === q.x && f.x1 === q.x + q.w && f.y === q.floor - STONE_UP) ? [] : [`the stone at x ${q.x}: no block of the level is just there`]),
  ...(!q.open && ways.some((k) => k.floor === q.floor && k.x0 < q.x + q.w && k.x1 > q.x) ? [`the stone at x ${q.x}: a low coal goes through the middle of it: make it \`open\``] : [])]);
