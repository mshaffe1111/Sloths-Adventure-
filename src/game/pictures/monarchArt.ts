/**
 * monarchArt — THE NIGHT-WING MONARCH, HER WOOD AND HER PAGES, IN PAINT (8-10; monarch.webp, how it is made and whose paint it is: tools/art/w8/monarch.py; the wood is 8-2's: dreamArt.ts). pieces/monarchPiece.ts
 * asks for its things by name, in the world's px. It knows no rule. Till the pictures are in, the gray look is drawn.
 */
import AT from '../../assets/w8/monarch.json' with { type: 'json' };
import { CarvedSheet } from '../carvedSheet.ts';
import * as wood from './dreamArt.ts';

type G = CanvasRenderingContext2D;
type Part = keyof typeof AT;
interface View { x: number; y: number; w: number; h: number }
interface Row { x0: number; x1: number; floor: number; boughs: ReadonlyArray<{ x0: number; x1: number; y: number; thick: number; row: number }>; perches: ReadonlyArray<{ x: number; y: number }> }
export const MONARCH_SHEET = new CarvedSheet<Part>(new URL('../../assets/w8/monarch.webp', import.meta.url).href, AT as unknown as Record<Part, readonly number[]>, 1);
const S = MONARCH_SHEET, D = wood.DREAM_SHEET;
/** is it all in? */
export const painted = (): boolean => { const a = S.load(), b = wood.painted(); return a && b; };

/** HER HALL, awake: the night wood of 8-2, great trunks behind, her boughs before them, the forest's floor under it */
export function hall(c: G, v: View, t: number, R: Row) {
  wood.sky(c, v, t, 'awake', R.floor);
  const trees = TREES(R);
  for (const q of trees) wood.tree(c, v, q, 'awake');
  const solid = [[R.x0 - 700, R.floor - 1500, 700, 2600], [R.x1, R.floor - 1500, 700, 2600], [R.x0 - 40, R.floor, R.x1 - R.x0 + 80, 700]] as const;
  for (const q of solid) wood.thick(c, v, q, solid, 'awake');
  for (const b of R.boughs) if (b.x1 > v.x - 40 && b.x0 < v.x + v.w + 40) wood.bough(c, [b.x0, b.y, b.x1 - b.x0], trees, 'awake');
}
const groves = new WeakMap<Row, ReadonlyArray<readonly [number, number, number, number]>>();
/** the old trees her boughs grow from: one behind every long bough */
function TREES(R: Row) {
  let q = groves.get(R); if (!q) { const long = R.boughs.filter((b) => b.row !== 2 && b.x1 - b.x0 > 300), at: number[] = []; for (const b of long) for (let x = b.x0 + 210; x < b.x1 - 90; x += 560) if (at.every((o) => Math.abs(o - x) > 330)) at.push(x); groves.set(R, (q = at.map((x) => [x - 105, R.floor - 1500, 210, 1500] as const))); }
  return q;
}
/** where she can hang: a tuft of the bough's own leaves hangs down there */
export function perch(c: G, x: number, y: number) { const p = D.part('boughA'); if (p) c.drawImage(p.c, 34, 91, 54, 33, x - 19, y - 3, 38, 23); }

/** how she is: monarchPiece.ts Look */
export interface Her { open: number; flap: number; shut?: boolean; yawn?: number; reads?: number; turns?: number; ears?: number; tight?: number; looks?: number; wrapped?: boolean; f: number }
/** one of her own px, in the world's */
const K = 134 / 360;
const EYES = [[-26, 283], [27, 283]] as const;
/** her feet hold on at (x, y): head down (`hangs`), or on the wing, her feet under her */
export function her(c: G, x: number, y: number, o: Her, hangs: boolean) {
  const u = hangs ? 1 : -1, n = hangs ? 'h' : 'u', open = Math.max(0, Math.min(1, o.open)), beat = Math.sin(o.flap);
  c.save(); c.translate(x, y); c.scale(K, K);
  // her wings, behind her
  for (const s of [1, -1] as const) {
    c.save(); c.scale(s, 1);
    if (open > 0.12) { c.translate(-46, 226 * u); c.rotate(u * (0.12 + 0.34 * beat * open - 0.55 * (1 - open))); c.scale(0.45 + 0.55 * open, 1 - 0.18 * Math.max(0, beat)); S.put(c, `spread-${n}` as Part, 0, 0); }
    else if (!o.wrapped) S.put(c, hangs ? 'fold-h' : 'fold-u', 0, 0);
    c.restore();
  }
  S.put(c, `body-${n}` as Part, 0, 0);
  if (!o.shut) { const dx = o.looks ? o.looks * 4 : o.f * 1.5; for (const [ex, ey] of EYES) S.put(c, 'eye', ex + dx, ey * u, false, 0.52); }
  for (let i = (o.reads ?? 0) - 1; i >= 0; i--) { c.save(); c.translate(i * 22 - (o.reads! > 1 ? 9 : 0), (196 - i * 18) * u); c.rotate(i * 0.16); if (!i && o.turns) c.scale(Math.max(0.08, Math.abs(Math.cos(Math.PI * o.turns))), 1); S.put(c, 'page', 0, 0, false, 0.8); c.restore(); }
  c.restore();
}
/** her page alone, its middle at (0, 0) of where the canvas stands: as wide as the gray one */
export const sheet = (c: G, x: number, y: number, a: number) => { c.save(); c.translate(x, y); c.rotate(a); S.put(c, 'page', 0, 0, false, 0.3); c.restore(); };
/** Dot on his head; `f`: she looks the other way. `up`: her three feathers, 0 to 1; `white`: so near that she looks no more */
export function dot(c: G, x: number, y: number, f: 1 | -1, up: readonly number[], big: number, white: boolean, t: number) {
  for (let i = 0; i < 3; i++) {
    const u = up[i]; if (u < 0.03) continue; const shake = white ? Math.sin(t * 55 + i * 2) * 0.07 : 0; c.save(); c.translate(x - f * (3 - i * 5) * big, y - 11); c.rotate(f * (i - 1) * 0.26 + shake); const s = ((0.14 + 0.86 * u) * 42 * big) / 170; S.put(c, white ? 'plumeWhite' : 'plumeGold', 0, 0, false, s); c.restore();
  }
  c.save(); c.translate(x, y + 11); c.scale(f * 0.6, 0.6); wood.dot(c, 0, 0, false); c.restore();
}
/** a firefly: a soft light, and no hard dot */
export const fly = (c: G, x: number, y: number, a: number, /** it sits on her: only a spark, or a hundred lights burn her face out */ sits = 0) => { if (sits < 1) D.put(c, 'warm', x, y, false, 0.24, a * 0.75 * (1 - sits)); D.put(c, 'warm', x, y, false, 0.07, a); D.put(c, 'star', x, y, false, 0.13, a); };
/** HIS SLEEP: under his lids it is a deep violet, and her boughs are there as light (screen px; `at` puts a place of the world into it, `k`: how large) */
let night: HTMLCanvasElement | null = null;
export function lids(c: G, w: number, h: number, t: number) {
  if (!night) { night = document.createElement('canvas'); night.width = 2; night.height = 256; const g = night.getContext('2d'); if (g) { const f = g.createLinearGradient(0, 0, 0, 256); f.addColorStop(0, '#0d0a26'); f.addColorStop(0.6, '#241a4e'); f.addColorStop(1, '#35286a'); g.fillStyle = f; g.fillRect(0, 0, 2, 256); } }
  c.drawImage(night, 0, 0, w, h); for (let k = 0; k < 9; k++) D.put(c, 'star', ((k * 0.37 + 0.11) % 1) * w, ((k * 0.23 + 0.05) % 0.62) * h, false, 0.2 + 0.09 * (k % 3), 0.35 + 0.25 * Math.sin(t * 0.8 + k * 2.1));
}
