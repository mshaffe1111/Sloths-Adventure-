/**
 * slabArt — the cut stone of slabRow.ts: the stone is hallStone.ts's carved one; the letter is cut into it as it is drawn, and the dust in it. Until the picture is in, a plain stone of the same size.
 */
import { hallHeap, hallLetter, loadHall } from './hallStone.ts';
import { CUTS, SLAB, type Slab } from './slabRow.ts';

type G = CanvasRenderingContext2D;
const W = SLAB.wide, H = SLAB.high, INK = '#1b1712';
export function warmSlabs(): void { loadHall(); }
function cut(g: G, letter: string) { const { w, h } = SLAB.letter; g.beginPath(); for (const L of CUTS[letter] ?? []) L.forEach(([a, b], i) => { const x = (a / 4 - 0.5) * (w - SLAB.letter.cut), y = (b / 6 - 0.5) * (h - SLAB.letter.cut); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); }

export function drawSlab(g: G, s: Slab): void {
  const { x, floor, letter } = s.row, u = s.out, { h, at, cut: c } = SLAB.letter;
  g.save(); g.translate(x, floor); if (!hallLetter(g)) { g.fillStyle = '#8f9088'; g.fillRect(-W / 2, 0, W, H); g.lineWidth = 2; g.strokeStyle = INK; g.strokeRect(-W / 2 + 1, 1, W - 2, H - 2); }
  g.save(); g.translate(0, at); g.lineJoin = 'miter'; g.lineCap = 'square';
  // the cut: light on its lower lip, dark inside, a little less dark at its bottom
  if (u > 0) { g.save(); g.translate(1.6, 1.8); cut(g, letter); g.lineWidth = c; g.strokeStyle = 'rgba(236, 234, 214, 0.75)'; g.stroke(); g.restore(); cut(g, letter); g.lineWidth = c; g.strokeStyle = '#1a1813'; g.stroke(); g.save(); g.translate(0.8, 1.2); cut(g, letter); g.lineWidth = c - 7; g.strokeStyle = '#322e25'; g.stroke(); g.restore(); }
  // the dust in it: a pale shape, and no more; it goes from the top down
  if (u < 1) { const y = -h / 2 - c + (h + 2 * c) * u; g.beginPath(); g.rect(-60, y, 120, 200); g.clip(); cut(g, letter); g.lineWidth = c + 1; g.strokeStyle = 'rgba(94, 88, 70, 0.55)'; g.stroke(); cut(g, letter); g.lineWidth = c - 1; g.strokeStyle = '#a9a48f'; g.stroke(); }
  g.restore();
  // it falls, and lies in a small heap on the sill
  if (u > 0) {
    if (s.t < SLAB.runs + 0.25) { g.fillStyle = '#c9bf9f'; for (let i = 0; i < 22; i++) { const k = (s.t * 2.6 + i * 0.137) % 1, x0 = ((i * 29) % 52) - 26, y0 = at - h / 2 + ((i * 47) % h); g.globalAlpha = 0.9 * (1 - Math.max(0, (s.t - SLAB.runs) / 0.25)); const y = y0 + (H - y0) * k * k; const r = 1.6 + (i % 3) * 0.9 + 1.4 * k; g.globalAlpha *= 0.55; g.beginPath(); g.arc(x0 + (i % 3 - 1) * 6 * k, y, r * 1.7, 0, 7); g.fill(); g.globalAlpha /= 0.55; g.beginPath(); g.arc(x0 + (i % 3 - 1) * 6 * k, y, r, 0, 7); g.fill(); } g.globalAlpha = 1; }
    const k = Math.min(1, s.t / (SLAB.runs + 0.2)), w = 34 * k, t = 12 * k; if (!hallHeap(g, 0, H + 1, k * 0.96)) { g.beginPath(); g.moveTo(-w, H); g.bezierCurveTo(-w * 0.5, H - t * 0.7, -w * 0.25, H - t, 2, H - t); g.bezierCurveTo(w * 0.4, H - t, w * 0.5, H - t * 0.5, w, H); g.closePath(); g.fillStyle = '#c9bf9f'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = 'rgba(27, 23, 18, 0.6)'; g.stroke(); }
  }
  g.restore();
}
