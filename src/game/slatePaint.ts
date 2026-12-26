/**
 * slatePaint — THE PLACES OF 8-9 IN THE GRAY HOUR (ART-W6's pictures, 12-25; put in by ENG-W6BASKET): the trunk he wakes in, the burrow the first moth sleeps in, the great hollow tree,
 * the dips and the little ones' door. Each stands where the flat drawing of the gray toy stood, to the px. Two dots of a picture are one px of the world.
 */
import { trackAtlas } from './atlasLoader.ts';

const url = (n: string) => (n === 'bigone' ? new URL('../assets/w8/bigone.webp', import.meta.url).href : n === 'bigone-eye' ? new URL('../assets/w8/bigone-eye.webp', import.meta.url).href : n === 'lidfur' ? new URL('../assets/w8/lidfur.webp', import.meta.url).href : n.startsWith('moth-') ? new URL(`../assets/w8/moth-${n.slice(5)}.webp`, import.meta.url).href : new URL(`../assets/w8/slate-${n}.webp`, import.meta.url).href);
/** the picture's own corner, seen from the piece's left edge and the road (px, up is plus) */
export const SLATE = { burrow: [-16, 200], /** the burrow longer, one way and the other (tools/art/w8/longpieces.py) */ trunk: [-17, 435], log: [-16, 111], root: [-85, 40], door: [-92, 180], 'door-glow': [-82, 130], quiet: [-35, 366], dip: [-12, 4], 'dip-grass': [-12, 34], bed: [-24, 400], 'bed-up': [-2, 200], pit: [-72, 110], 'pit-far': [-72, 110], 'pit-mid': [-65, 40] } as const;
export type SlatePiece = keyof typeof SLATE;
/** ... and her who sleeps there: ART-W6's moon moth of 8-5, small (tools/art/w8/mothsmall.py): how wide in the world (px), and where in the picture (0..1 from its top) her foot or her middle lies */
export const MOTH = { folded: [92, 0.985], sits: [92, 0.985], raised: [147, 0.566], out: [177, 0.576], 'body-open': [60, 0.5], 'body-shut': [60, 0.5] } as const;
export type MothPose = keyof typeof MOTH;
type Pic = SlatePiece | `moth-${MothPose}` | 'bigone' | 'bigone-eye' | 'lidfur';
const pics = new Map<Pic, HTMLImageElement>(), there = new Set<Pic>(), ALL: readonly Pic[] = [...(Object.keys(SLATE) as SlatePiece[]), ...(Object.keys(MOTH) as MothPose[]).map((n) => `moth-${n}` as const), 'bigone', 'bigone-eye', 'lidfur'];
export function loadSlate(): boolean {
  if (typeof Image === 'undefined') return false;
  for (const n of ALL) if (!pics.has(n)) { const im = new Image(); pics.set(n, im); trackAtlas(im, url(n), () => { there.add(n); }, () => { pics.delete(n); }, () => { pics.delete(n); there.delete(n); }); }
  return there.size === pics.size;
}
/** a piece whose left edge stands at x, on the road at y; `up` px over it. False while its picture is not in */
export function drawSlate(g: CanvasRenderingContext2D, n: SlatePiece, x: number, y: number, up = 0): boolean {
  loadSlate(); const im = pics.get(n); if (!im || !there.has(n)) return false; const [l, t] = SLATE[n]; g.drawImage(im, x + l, y - t - up, im.width / 2, im.height / 2); return true;
}
/** a hole from x0 to x1, its bed at y: old roots over both corners and down where the bed goes in under the wall, grass along its edge; in a wide one more grass in the middle (reference/art/w8-pit/pit.py) */
export function drawSlatePit(g: CanvasRenderingContext2D, x0: number, x1: number, y: number): boolean {
  if (x1 - x0 > 230) drawSlate(g, 'pit-mid', (x0 + x1) / 2, y);
  if (!drawSlate(g, 'pit', x0, y)) return false; g.save(); g.translate(x1, 0); g.scale(-1, 1); drawSlate(g, 'pit-far', 0, y); g.restore(); return true;
}
/** the moth, her foot (asleep, or sitting), her middle (flying) or her face alone (`wide` px) at x, y */
export function drawSlateMoth(g: CanvasRenderingContext2D, n: MothPose, x: number, y: number, wide: number = MOTH[n][0]): boolean {
  loadSlate(); const im = pics.get(`moth-${n}`); if (!im || !there.has(`moth-${n}`)) return false; const h = (wide * im.height) / im.width; g.drawImage(im, x - wide / 2, y - h * MOTH[n][1], wide, h); return true;
}
/** her two feelers over a face alone (its middle x, y, its half width r), out of her sitting picture; asleep they hang lower */
export function drawSlateFeelers(g: CanvasRenderingContext2D, x: number, y: number, r: number, wakes: boolean): boolean {
  loadSlate(); const im = pics.get('moth-sits'); if (!im || !there.has('moth-sits')) return false; const k = r / 107;
  for (const [s, sx] of [[-1, 48], [1, 166]] as const) { g.save(); g.translate(x + s * 32 * k, y - 102 * k); g.rotate(s * (wakes ? 0 : 0.6)); g.drawImage(im, sx, 0, 62, 78, (sx - 138 - s * 32) * k, -78 * k, 62 * k, 78 * k); g.restore(); } return true;
}
/** the enormous one at the end: 8-10's Night-Wing Monarch, no more of her than her outline (tools/art/w8/bigone.py), head down, her head's middle at x, y; `k`: one of her px; `eyes` 0 (shut, as she is painted) to 1 */
export function drawBigOne(g: CanvasRenderingContext2D, x: number, y: number, k: number, eyes: number): boolean {
  loadSlate(); const im = pics.get('bigone'), e = pics.get('bigone-eye'); if (!im || !e || !there.has('bigone') || !there.has('bigone-eye')) return false; const q = k / 1.6, Y = y - 283 * k; g.drawImage(im, x - 350 * k, Y - 20 * k, im.width * q, im.height * q);
  if (eyes > 0.03) for (const s of [-1, 1]) { const X = x + s * 26.5 * k, r = 20 * k, l = g.createRadialGradient(X, y, r * 0.4, X, y, r * 1.9); l.addColorStop(0, `rgba(255,190,80,${0.2 * eyes})`); l.addColorStop(1, 'rgba(255,190,80,0)'); g.fillStyle = l; g.fillRect(X - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8); g.drawImage(e, X - r, y - r * eyes, 2 * r, 2 * r * eyes); }
  return true;
}
let fur: CanvasPattern | null = null, furOf: HTMLImageElement | null = null;
/** the inside of his own eyelids: his fur, in the dark; null while it is not in */
export function lidFur(g: CanvasRenderingContext2D): CanvasPattern | null { loadSlate(); const im = pics.get('lidfur'); if (!im || !there.has('lidfur')) return null; if (furOf !== im) { furOf = im; fur = g.createPattern(im, 'repeat'); } return fur; }
/** the trunk he wakes in, on up out of the picture */
export function drawSlateTrunk(g: CanvasRenderingContext2D, x: number, y: number, top: number): void { for (let up = 400; y - up > top - 200 && up < 3000; up += 200) drawSlate(g, 'bed-up', x, y, up - 0); drawSlate(g, 'bed', x, y); }
