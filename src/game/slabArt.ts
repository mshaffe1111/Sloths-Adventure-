/**
 * slabArt — the cut stone of slabRow.ts, from World 7's own painted page (kits/w7.webp): its mossy top course, its plain face, its foot, put together once at twice its size, and then one
 * picture. The letter is cut into it as it is drawn, and the dust in it. Until the page is in, a plain stone of the same size.
 */
import { trackAtlas } from './atlasLoader.ts';
import { canvasLost } from './canvasLost.ts';
import { KIT_FRAMES } from './kitAtlasData.ts';
import { kitUrl } from './protoArt.ts';
import { CUTS, SLAB, type Slab } from './slabRow.ts';

type G = CanvasRenderingContext2D;
const W = SLAB.wide, H = SLAB.high, Z = 2, INK = '#1b1712';
let stone: HTMLCanvasElement | null = null, page: HTMLImageElement | null = null, plain = false;
/** the stone, made once from the page, and the page let go */
function make(im: HTMLImageElement | null): HTMLCanvasElement | null {
  const c = document.createElement('canvas'); c.width = W * Z; c.height = (H + 10) * Z; const g = c.getContext('2d'); if (!g) return null;
  g.scale(Z, Z); g.beginPath(); g.roundRect(1, 1, W - 2, H - 2, 4); g.save(); g.clip();
  g.fillStyle = '#8f9088'; g.fillRect(0, 0, W, H);
  const K = im && KIT_FRAMES[7], b = K && K.branch, p = K && K.perch;
  if (im && b && p) {
    // the plain face: the broken pillar's shaft, laid on its side, twice, the second turned round
    for (const [x, flip] of [[0, 1], [W / 2, -1]] as const) { g.save(); g.translate(x + W / 4, H / 2 + 4); g.rotate(-Math.PI / 2); g.scale(1, flip); g.drawImage(im, p.x + 51, p.y + 182, 62, 108, -H / 2, -W / 4 - 1, H, W / 2 + 2); g.restore(); }
    // its mossy top course and its foot: the two ends of the painted beam, each at its own size
    for (const [sx, dx] of [[b.x + 3, 0], [b.x + b.w - 203, W / 2]] as const) { g.drawImage(im, sx, b.y + 1, 200, 34, dx, 0, W / 2, 17); g.drawImage(im, sx, b.y + 72, 200, 21, dx, H - 11, W / 2, 11); }
  }
  // a shade under the course, and round the edge: it is one stone, and it is set in
  const v = g.createLinearGradient(0, 16, 0, 30); v.addColorStop(0, 'rgba(20, 16, 10, 0.45)'); v.addColorStop(1, 'rgba(20, 16, 10, 0)'); g.fillStyle = v; g.fillRect(0, 16, W, 14);
  const low = g.createLinearGradient(0, 20, 0, H); low.addColorStop(0, 'rgba(34, 29, 20, 0.06)'); low.addColorStop(1, 'rgba(34, 29, 20, 0.36)'); g.fillStyle = low; g.fillRect(0, 17, W, H);
  for (const [x0, x1] of [[0, 12], [W, W - 12]] as const) { const h = g.createLinearGradient(x0, 0, x1, 0); h.addColorStop(0, 'rgba(20, 16, 10, 0.4)'); h.addColorStop(1, 'rgba(20, 16, 10, 0)'); g.fillStyle = h; g.fillRect(Math.min(x0, x1), 0, 12, H); }
  g.restore(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
  // the narrow sill the dust comes to lie on
  g.beginPath(); g.roundRect(-4 + 6, H - 1, W - 4, 9, 2); g.fillStyle = '#7d7e76'; g.fill(); g.stroke();
  return c;
}
export function warmSlabs(): void {
  if (typeof Image === 'undefined' || (stone && !canvasLost(stone, 'slab') && !plain) || page) return;
  const im = new Image(); page = im;
  trackAtlas(im, kitUrl(7), () => { stone = make(im); plain = false; page = null; }, () => { page = null; }, () => { page = null; });
}
function cut(g: G, letter: string) { const { w, h } = SLAB.letter; g.beginPath(); for (const L of CUTS[letter] ?? []) L.forEach(([a, b], i) => { const x = (a / 4 - 0.5) * (w - SLAB.letter.cut), y = (b / 6 - 0.5) * (h - SLAB.letter.cut); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); }

export function drawSlab(g: G, s: Slab): void {
  if (!stone || canvasLost(stone, 'slab')) { warmSlabs(); if (!stone || canvasLost(stone, 'slab')) { stone = make(null); plain = true; } } if (!stone) return;
  const { x, floor, letter } = s.row, u = s.out, { h, at, cut: c } = SLAB.letter;
  g.save(); g.translate(x, floor); g.drawImage(stone, -W / 2, 0, W, H + 10);
  g.save(); g.translate(0, at); g.lineJoin = 'miter'; g.lineCap = 'square';
  // the cut: light on its lower lip, dark inside, a little less dark at its bottom
  if (u > 0) { g.save(); g.translate(1.6, 1.8); cut(g, letter); g.lineWidth = c; g.strokeStyle = 'rgba(236, 234, 214, 0.75)'; g.stroke(); g.restore(); cut(g, letter); g.lineWidth = c; g.strokeStyle = '#1a1813'; g.stroke(); g.save(); g.translate(0.8, 1.2); cut(g, letter); g.lineWidth = c - 7; g.strokeStyle = '#322e25'; g.stroke(); g.restore(); }
  // the dust in it: a pale shape, and no more; it goes from the top down
  if (u < 1) { const y = -h / 2 - c + (h + 2 * c) * u; g.beginPath(); g.rect(-60, y, 120, 200); g.clip(); cut(g, letter); g.lineWidth = c + 1; g.strokeStyle = 'rgba(94, 88, 70, 0.55)'; g.stroke(); cut(g, letter); g.lineWidth = c - 1; g.strokeStyle = '#a9a48f'; g.stroke(); }
  g.restore();
  // it falls, and lies in a small heap on the sill
  if (u > 0) {
    if (s.t < SLAB.runs + 0.25) { g.fillStyle = '#c9bf9f'; for (let i = 0; i < 22; i++) { const k = (s.t * 2.6 + i * 0.137) % 1, x0 = ((i * 29) % 52) - 26, y0 = at - h / 2 + ((i * 47) % h); g.globalAlpha = 0.9 * (1 - Math.max(0, (s.t - SLAB.runs) / 0.25)); const y = y0 + (H - y0) * k * k; const r = 1.6 + (i % 3) * 0.9 + 1.4 * k; g.globalAlpha *= 0.55; g.beginPath(); g.arc(x0 + (i % 3 - 1) * 6 * k, y, r * 1.7, 0, 7); g.fill(); g.globalAlpha /= 0.55; g.beginPath(); g.arc(x0 + (i % 3 - 1) * 6 * k, y, r, 0, 7); g.fill(); } g.globalAlpha = 1; }
    const k = Math.min(1, s.t / (SLAB.runs + 0.2)), w = 34 * k, t = 12 * k; g.beginPath(); g.moveTo(-w, H); g.bezierCurveTo(-w * 0.5, H - t * 0.7, -w * 0.25, H - t, 2, H - t); g.bezierCurveTo(w * 0.4, H - t, w * 0.5, H - t * 0.5, w, H); g.closePath(); g.fillStyle = '#c9bf9f'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = 'rgba(27, 23, 18, 0.6)'; g.stroke();
  }
  g.restore();
}
