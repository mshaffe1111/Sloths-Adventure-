/**
 * courtStone — 7-3's OLD COURT WALL, carved (ART-W6; court.webp; how it is made: reference/art/w7-court/court.py on t-art-w6): the thick wall behind his stair and the arch it stands on, the shaft of his
 * own chair, the ceiling of the room with the door. A floor of a level names one of them (Floor.stone); the picture lies on that floor's own box and changes nothing about it. The arch under the gate, and the
 * moss and roots under the ceiling, are pictures only. False while the picture is not in yet.
 */
import { trackAtlas } from './atlasLoader.ts';
import AT from '../assets/w7/court.json' with { type: 'json' };

export type CourtStone = 'gate' | 'shaft' | 'mass';
export const COURT_URL = new URL('../assets/w7/court.webp', import.meta.url).href;
/** the box each is carved for (px): laid on another, it is stretched to it */
export const COURT_SIZE = { gate: [100, 530], shaft: [64, 531], mass: [568, 250] } as const satisfies Record<CourtStone, readonly [number, number]>;
/** in the picture x, y, w, h; its box from the floor's upper left, px x, y, w, h */
const PARTS = AT as unknown as Record<CourtStone, readonly number[]>;
let im: HTMLImageElement | null = null, there = false;
const cuts = new Map<CourtStone, HTMLCanvasElement>();
/** asked by every draw too: whatever let it go, it comes back. Each part is cut out once: the big sheet is never read in a frame */
export function loadCourt(): boolean {
  if (im || typeof Image === 'undefined') return there;
  const img = (im = new Image());
  trackAtlas(img, COURT_URL, () => {
    for (const n of Object.keys(PARTS) as CourtStone[]) { const p = PARTS[n], c = document.createElement('canvas'); c.width = p[2]; c.height = p[3]; c.getContext('2d')?.drawImage(img, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]); cuts.set(n, c); }
    there = true;
  }, () => { im = null; }, () => { im = null; there = false; cuts.clear(); });
  return there;
}
/** the stone on the floor whose upper left is (x, y), `w` by `h` */
export function drawCourtStone(g: CanvasRenderingContext2D, n: CourtStone, x: number, y: number, w: number, h: number): boolean {
  if (!loadCourt()) return false;
  const c = cuts.get(n), p = PARTS[n], kx = w / COURT_SIZE[n][0], ky = h / COURT_SIZE[n][1]; if (!c) return false;
  g.drawImage(c, x + p[4] * kx, y + p[5] * ky, p[6] * kx, p[7] * ky); return true;
}
