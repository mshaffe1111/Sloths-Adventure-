/**
 * carvedStone — WORLD 7's OLD WALLS CARVED FOR ONE PLACE EACH (ENG-W6MUD; carve.webp; how they are made: reference/art/w7-carve/, with ART-W6's own maker). A floor of a level names one (Floor.stone), as it
 * names one of ART-W6's court stones (courtStone.ts); the picture lies on that floor's own box, from its upper left, and changes nothing about it: a floor deeper than its stone goes on in the dark or under
 * water. It is ALL that is drawn of that floor (lay.ts gives it art
 * 'kit'): while the picture is not in yet, its plain stone colour.
 */
import { trackAtlas } from './atlasLoader.ts';
import AT from '../assets/w7/carve.json' with { type: 'json' };

export type CarvedStone = 'terrace';
export const CARVE_URL = new URL('../assets/w7/carve.webp', import.meta.url).href;
/** the box each is carved for (px) */
export const CARVE_SIZE = { terrace: [210, 884] } as const satisfies Record<CarvedStone, readonly [number, number]>;
/** in the picture x, y, w, h; its box from the floor's upper left, px x, y, w, h */
type Part = CarvedStone | 'stones' | 'crown' | 'far' | 'gloom' | 'drain' | 'fall' | 'foam' | 'glint';
const PARTS = AT as unknown as Record<Part, readonly number[]>;
let im: HTMLImageElement | null = null, there = false;
const cuts = new Map<Part, HTMLCanvasElement>();
export const isCarved = (n: string | undefined): n is CarvedStone => n !== undefined && n in CARVE_SIZE;
/** asked by every draw too: whatever let it go, it comes back. Each part is cut out once: the big sheet is never read in a frame */
export function loadCarve(): boolean {
  if (im || typeof Image === 'undefined') return there;
  const img = (im = new Image());
  trackAtlas(img, CARVE_URL, () => {
    for (const n of Object.keys(PARTS) as Part[]) { const p = PARTS[n], c = document.createElement('canvas'); c.width = p[2]; c.height = p[3]; c.getContext('2d')?.drawImage(img, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]); cuts.set(n, c); }
    there = true;
  }, () => { im = null; }, () => { im = null; there = false; cuts.clear(); });
  return there;
}
/** the stone on the floor whose upper left is (x, y); only its rows between y0 and y1 */
export function drawCarvedStone(g: CanvasRenderingContext2D, n: CarvedStone, x: number, y: number, y0: number, y1: number): boolean {
  const c = loadCarve() ? cuts.get(n) : undefined, p = PARTS[n]; if (!c) { const [w, h] = CARVE_SIZE[n]; g.fillStyle = '#5f5b51'; g.fillRect(x, y, w, h); return false; }
  const top = y + p[5], a = Math.max(0, y0 - top), b = Math.min(p[7], y1 - top), k = p[3] / p[7]; if (b <= a) return true;
  g.drawImage(c, 0, a * k, p[2], (b - a) * k, x + p[4], top + a, p[6], b - a); return true;
}
/** a part that lies on no floor (channelWater.ts: the channel's far side): its own small canvas and its box, px x, y, w, h; null while the picture is not in */
export function carvedPart(n: Part): { c: HTMLCanvasElement; x: number; y: number; w: number; h: number } | null {
  const c = loadCarve() ? cuts.get(n) : undefined, p = PARTS[n]; return c ? { c, x: p[4], y: p[5], w: p[6], h: p[7] } : null;
}
/** THE WALL HIS CHAIRS COME OUT OF, from `top` down to `foot`: its stones lie by the court's floor, so a lower one is the lower part of the tallest, and under the floor they go on; `crown`: its broken top over it. False: not in yet */
export function drawChairStones(g: CanvasRenderingContext2D, x: number, floor: number, top: number, foot: number, crown: boolean): boolean {
  const s = carvedPart('stones'), c = carvedPart('crown'); if (!s || !c) return false;
  const D = 960, k = s.c.height / s.h;
  for (let y = top; y < foot; ) {
    const at = (((y - floor) % D) + D) % D, h = Math.min(foot - y, D - at);
    g.drawImage(s.c, 0, (at - s.y) * k, s.c.width, h * k, x + s.x, y, s.w, h); y += h;
  }
  if (crown) g.drawImage(c.c, x + c.x, top + c.y, c.w, c.h);
  return true;
}
