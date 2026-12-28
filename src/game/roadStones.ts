/**
 * roadStones: THE STONES HE HOPS ON 9-4'S ROAD, in World 9's own black rock (ENG-W9FIRE, 12-27; cut by reference/art/w9-ember/stones.py as ART-W6 cut the doorstep). The lead: a hop he cannot see before the red is a fault. The
 * engine's own small block was a flat pale one, and the lamps' light took what outline it had. One sheet, three dots to a px of the world; each stone its own width, never stretched.
 */
import { trackAtlas } from './atlasLoader.ts';

/** where each lies in the sheet; in each the top he stands on is 8 px down, its sides 6 px in, and it goes 3 px into the road. `back`: a table's capstone, its far legs and the shade under it; `front`: its near legs */
const AT: Readonly<Record<string, readonly [number, number, number, number]>> = {
  'block-110': [0, 0, 366, 228],
  'back-64': [372, 0, 228, 228],
  'front-64': [606, 0, 228, 228],
  'back-80': [840, 0, 276, 228],
  'front-80': [0, 234, 276, 228],
  'back-110': [282, 234, 366, 228],
  'front-110': [654, 234, 366, 228],
  'back-140': [0, 468, 456, 228],
  'front-140': [462, 468, 456, 228],
};
/** a stone: its left side, its width, the floor it stands on; `open`: A TABLE, a capstone on legs: a low coal rolls through under it, before the far legs and behind the near ones, and is seen all the way (the lead, 12-27: nothing burns in the
 *  middle of a rock) */
export interface RoadStone { x: number; w: number; floor: number; open?: true }
export const STONE_UP = 60;
let im: HTMLImageElement | null = null, there = false;
export function loadStones(): boolean {
  if (!im && typeof Image !== 'undefined') { im = new Image(); trackAtlas(im, new URL('../assets/w9/w9-stones.webp', import.meta.url).href, () => { there = true; }, () => { im = null; }, () => { im = null; there = false; }); }
  return there;
}
const pictures = (q: RoadStone): string[] => (q.open ? [`back-${q.w}`, `front-${q.w}`] : [`block-${q.w}`]);
/** drawn where it stands, all of it that is behind a coal; `near`: a table's near legs, over the coal */
export function drawStone(g: CanvasRenderingContext2D, q: RoadStone, near = false): void {
  const a = AT[pictures(q)[near ? 1 : 0]]; if (!a || !loadStones()) return;
  g.drawImage(im!, a[0], a[1], a[2], a[3], q.x - 6, q.floor - STONE_UP - 8, a[2] / 3, a[3] / 3);
}
/** (a test) every picture's place */
export const stonePlaces = (): Array<readonly [number, number, number, number]> => Object.values(AT);
/** a low coal's way along a floor, as far as it is seen (world x) */
export interface CoalWay { x0: number; x1: number; floor: number }
/** what is wrong with them, in words: each has its picture, stands just where the level has a block to hop on, and no low coal's way goes through a whole one */
export const stoneFaults = (list: readonly RoadStone[], floors: ReadonlyArray<{ x0: number; x1: number; y: number }>, ways: readonly CoalWay[] = []): string[] => list.flatMap((q) => [...(pictures(q).every((p) => AT[p]) ? [] : [`the stone at x ${q.x}: no picture ${q.w} px wide`]), ...(floors.some((f) => f.x0 === q.x && f.x1 === q.x + q.w && f.y === q.floor - STONE_UP) ? [] : [`the stone at x ${q.x}: no block of the level is just there`]),
  ...(!q.open && ways.some((k) => k.floor === q.floor && k.x0 < q.x + q.w && k.x1 > q.x) ? [`the stone at x ${q.x}: a low coal goes through the middle of it: make it \`open\``] : [])]);
