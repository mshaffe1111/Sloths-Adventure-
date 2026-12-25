/**
 * slatePaint — THE PLACES OF 8-9 IN THE GRAY HOUR (ART-W6's pictures, 12-25; put in by ENG-W6BASKET): the trunk he wakes in, the burrow the first moth sleeps in, the great hollow tree,
 * the dips and the little ones' door. Each stands where the flat drawing of the gray toy stood, to the px. Two dots of a picture are one px of the world.
 */
import { trackAtlas } from './atlasLoader.ts';

const url = (n: string) => (n.startsWith('moth-') ? new URL(`../assets/w8/moth-${n.slice(5)}.webp`, import.meta.url).href : new URL(`../assets/w8/slate-${n}.webp`, import.meta.url).href);
/** the picture's own corner, seen from the piece's left edge and the road (px, up is plus) */
export const SLATE = { burrow: [-16, 200], door: [-92, 180], 'door-glow': [-82, 130], quiet: [-35, 366], dip: [-12, 4], 'dip-grass': [-12, 34], bed: [-24, 400], 'bed-up': [-2, 200] } as const;
export type SlatePiece = keyof typeof SLATE;
/** ... and her who sleeps there: ART-W6's moon moth of 8-5, small (tools/art/w8/mothsmall.py): how wide in the world (px), and where in the picture (0..1 from its top) her foot or her middle lies */
export const MOTH = { folded: [92, 0.985], sits: [92, 0.985], raised: [147, 0.566], out: [177, 0.576], 'body-open': [60, 0.5], 'body-shut': [60, 0.5] } as const;
export type MothPose = keyof typeof MOTH;
type Pic = SlatePiece | `moth-${MothPose}`;
const pics = new Map<Pic, HTMLImageElement>(), there = new Set<Pic>(), ALL: readonly Pic[] = [...(Object.keys(SLATE) as SlatePiece[]), ...(Object.keys(MOTH) as MothPose[]).map((n) => `moth-${n}` as const)];
export function loadSlate(): boolean {
  if (typeof Image === 'undefined') return false;
  for (const n of ALL) if (!pics.has(n)) { const im = new Image(); pics.set(n, im); trackAtlas(im, url(n), () => { there.add(n); }, () => { pics.delete(n); }, () => { pics.delete(n); there.delete(n); }); }
  return there.size === pics.size;
}
/** a piece whose left edge stands at x, on the road at y; `up` px over it. False while its picture is not in */
export function drawSlate(g: CanvasRenderingContext2D, n: SlatePiece, x: number, y: number, up = 0): boolean {
  loadSlate(); const im = pics.get(n); if (!im || !there.has(n)) return false; const [l, t] = SLATE[n]; g.drawImage(im, x + l, y - t - up, im.width / 2, im.height / 2); return true;
}
/** the moth, her foot (asleep, or sitting), her middle (flying) or her face alone (`wide` px) at x, y */
export function drawSlateMoth(g: CanvasRenderingContext2D, n: MothPose, x: number, y: number, wide: number = MOTH[n][0]): boolean {
  loadSlate(); const im = pics.get(`moth-${n}`); if (!im || !there.has(`moth-${n}`)) return false; const h = (wide * im.height) / im.width; g.drawImage(im, x - wide / 2, y - h * MOTH[n][1], wide, h); return true;
}
/** the trunk he wakes in, on up out of the picture */
export function drawSlateTrunk(g: CanvasRenderingContext2D, x: number, y: number, top: number): void { for (let up = 400; y - up > top - 200 && up < 3000; up += 200) drawSlate(g, 'bed-up', x, y, up - 0); drawSlate(g, 'bed', x, y); }
