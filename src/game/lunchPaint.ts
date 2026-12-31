/**
 * lunchPaint: 6-10 IN PAINT (ART-W6, 12-31; made by reference/art/w6-lunch/): the Marsh Reaver whole, his table, his root and his three small fruits, on two sheets (lunchPaintData.ts). Asked for as the level's
 * rounds are made (lunchArt.ts `warmFood`), never with the game. A picture is drawn about its own 0,0: his, the middle of his head.
 */
import { trackAtlas } from './atlasLoader.ts';
import { LUNCH_PICS, type LunchPic } from './lunchPaintData.ts';
type G = CanvasRenderingContext2D;
const URLS = { him: new URL('../assets/w6/lunch-him.webp', import.meta.url).href, noon: new URL('../assets/w6/lunch-noon.webp', import.meta.url).href };
const sheets: Partial<Record<'him' | 'noon', { im: HTMLImageElement; ok: boolean }>> = {}, waits = new Set<() => void>();
export const lunchIn = (): boolean => !!sheets.him?.ok && !!sheets.noon?.ok;
/** ask for both sheets; `then` when both are in */
export function wearLunch(then: () => void): void {
  if (lunchIn()) { then(); return; }
  waits.add(then); if (typeof Image === 'undefined') return;
  for (const n of ['him', 'noon'] as const) { if (sheets[n]) continue; const q = { im: new Image(), ok: false }, gone = () => { if (sheets[n] === q) sheets[n] = undefined; }; sheets[n] = q; trackAtlas(q.im, URLS[n], () => { q.ok = true; if (lunchIn()) { for (const f of waits) f(); waits.clear(); } }, gone, gone); }
}
/** the picture `what` with its own 0,0 at (x, y), `k` px to its unit; `side` -1: turned over */
export function lunchPic(c: G, what: LunchPic, x: number, y: number, k: number, side: 1 | -1 = 1, from?: HTMLCanvasElement | null): boolean {
  const p = LUNCH_PICS[what], im = from ?? sheets[p.s]?.im; if (!im || !sheets[p.s]?.ok) return false; const m = k / p.q;
  if (side > 0) c.drawImage(im, p.x, p.y, p.w, p.h, x + p.u * k, y + p.v * k, p.w * m, p.h * m);
  else { c.save(); c.translate(x, y); c.scale(-1, 1); c.drawImage(im, p.x, p.y, p.w, p.h, p.u * k, p.v * k, p.w * m, p.h * m); c.restore(); }
  return true;
}
const made = new Map<string, HTMLCanvasElement>();
const blank = (w: number, h: number): [HTMLCanvasElement, G] | null => { if (typeof document === 'undefined') return null; const e = document.createElement('canvas'); e.width = w; e.height = h; const g = e.getContext('2d'); return g ? [e, g] : null; };
/** the sheet of himself as he looks from over the gray water: the whole sheet once, darker and grayer */
export function murky(): HTMLCanvasElement | null {
  const had = made.get('murk'); if (had) return had; const s = sheets.him; if (!s?.ok) return null; const b = blank(s.im.naturalWidth, s.im.naturalHeight); if (!b) return null; const [e, g] = b;
  g.drawImage(s.im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(48, 60, 66, 0.56)'; g.fillRect(0, 0, e.width, e.height); made.set('murk', e); return e;
}
/** all of him but his head as he stands in the clear water at noon, green with it: once with each arm. Its corner at (UNDER.x, UNDER.y), 1.5 pictures to a unit */
export const UNDER = { x: -170, y: -84, w: 412, h: 624, q: 1.5 } as const;
export function under(arm: 'arm-up' | 'arm-low'): HTMLCanvasElement | null {
  const had = made.get(arm); if (had) return had; if (!lunchIn()) return null; const b = blank(UNDER.w * UNDER.q, UNDER.h * UNDER.q); if (!b) return null; const [e, g] = b; g.imageSmoothingQuality = 'high'; g.scale(UNDER.q, UNDER.q); g.translate(-UNDER.x, -UNDER.y);
  lunchPic(g, 'body-noon', 0, 0, 1); lunchPic(g, arm, 0, 0, 1); lunchPic(g, 'napkin', 0, 0, 1); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(70, 160, 130, 0.32)'; g.fillRect(UNDER.x, UNDER.y, UNDER.w, UNDER.h); made.set(arm, e); return e;
}
/** the lower part of him as he hangs, green with the water: from FEET.v units down, once for each way he kicks */
export const FEET = { v: 40 } as const;
export function wetFeet(c: G, what: 'hang-0' | 'hang-1', x: number, y: number, k: number): void {
  const p = LUNCH_PICS[what], cut = Math.round((FEET.v - p.v) * p.q); let e = made.get(what) ?? null;
  if (!e) { const s = sheets.noon; if (!s?.ok) return; const b = blank(p.w, p.h - cut); if (!b) return; const g = b[1]; g.drawImage(s.im, p.x, p.y + cut, p.w, p.h - cut, 0, 0, p.w, p.h - cut); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(70, 160, 130, 0.32)'; g.fillRect(0, 0, p.w, p.h); e = b[0]; made.set(what, e); }
  c.drawImage(e, x + p.u * k, y + (p.v + cut / p.q) * k, (p.w * k) / p.q, ((p.h - cut) * k) / p.q);
}
