/**
 * roadStones: THE STONES HE HOPS ON 9-4'S ROAD, in World 9's own black rock (ENG-W9FIRE, 12-27; cut by reference/art/w9-ember/stones.py as ART-W6 cut the doorstep). The lead: a hop he cannot see before the red is a fault. The
 * engine's own small block was a flat pale one, and the lamps' light took what outline it had. One sheet, three dots to a px of the world; each stone its own width, never stretched.
 */
import { trackAtlas } from './atlasLoader.ts';

/** by width (px): where it lies in the sheet; in each the top he stands on is 8 px down, its sides 6 px in, and it goes 3 px into the road */
export const STONES_AT: Readonly<Record<number, readonly [number, number, number, number]>> = { 44: [0, 0, 168, 228], 80: [174, 0, 276, 228], 110: [456, 0, 366, 228], 140: [828, 0, 456, 228] };
/** a stone: its left side, its width, the floor it stands on */
export interface RoadStone { x: number; w: number; floor: number }
export const STONE_UP = 60;
let im: HTMLImageElement | null = null, there = false;
export function loadStones(): boolean {
  if (!im && typeof Image !== 'undefined') { im = new Image(); trackAtlas(im, new URL('../assets/w9/w9-stones.webp', import.meta.url).href, () => { there = true; }, () => { im = null; }, () => { im = null; there = false; }); }
  return there;
}
/** drawn where it stands; false: its sheet is not in yet (the engine's own block shows) */
export function drawStone(g: CanvasRenderingContext2D, q: RoadStone): boolean {
  const a = STONES_AT[q.w]; if (!a || !loadStones()) return false;
  g.drawImage(im!, a[0], a[1], a[2], a[3], q.x - 6, q.floor - STONE_UP - 8, a[2] / 3, a[3] / 3); return true;
}
/** what is wrong with them, in words: each is one of the widths there are, and just where the level has a block to hop on */
export const stoneFaults = (list: readonly RoadStone[], floors: ReadonlyArray<{ x0: number; x1: number; y: number }>): string[] => list.flatMap((q) => [...(STONES_AT[q.w] ? [] : [`the stone at x ${q.x}: no picture ${q.w} px wide`]), ...(floors.some((f) => f.x0 === q.x && f.x1 === q.x + q.w && f.y === q.floor - STONE_UP) ? [] : [`the stone at x ${q.x}: no block of the level is just there`])]);
