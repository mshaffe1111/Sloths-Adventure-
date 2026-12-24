/**
 * w5RudeWood — THE GREAT TABLE AND THE BUTLER'S LIMB (ENG-W5D for 5-6; the lead, 12-22: the table was a flat box of lace with no legs, the butler's bough logs
 * end to end in the air). Each made once (w5RudeLook.ts keeps the pictures), over World 5's own painted trunk and its painted lace. Looks only: every
 * size is w5Rude.ts's. In game px.
 */
import { drawLeafPiece } from './leafSprites.ts';
import { drawW5Part, w5Sheet } from './w5Art.ts';
import { leg, OAK, stroke, wood } from './w5ChairsWood.ts';
import { CLOTH, TUG } from './w5Rude.ts';

type G = CanvasRenderingContext2D;
const spin = (x: number) => { const v = Math.sin(x * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
const LINE = '#2d1812', INK = '#6b5572';
/** the painted trunk's bole (trunkShort), its grain laid along x: turned over and about by turns, so its lengths meet */
const BOLE = [684, 952, 74, 150] as const;
function grainAlong(g: G, x0: number, y0: number, w: number, h: number): void {
  const img = w5Sheet();
  g.fillStyle = '#b98a5c'; g.fillRect(x0, y0, w, h);
  if (!img) return;
  const n = Math.max(1, Math.round(w / 170)), tw = w / n;
  for (let i = 0; i < n; i++) {
    g.save();
    g.translate(x0 + (i + 0.5) * tw, y0 + h / 2);
    g.scale(i % 2 ? -1 : 1, i % 4 > 1 ? -1 : 1);
    g.rotate(-Math.PI / 2);
    g.drawImage(img, BOLE[0], BOLE[1], BOLE[2], BOLE[3], -h / 2, -tw / 2 - 0.5, h, tw + 1);
    g.restore();
  }
}
/** a long wooden part: `path` filled with that grain, coloured, lit from above, lined */
function beam(g: G, path: () => void, box: readonly [number, number, number, number], over: string, line = 2): void {
  const [x, y, w, h] = box;
  g.save();
  g.beginPath(); path(); g.clip();
  grainAlong(g, x, y, w, h);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = over; g.fillRect(x, y, w, h);
  g.globalCompositeOperation = 'source-over';
  const c = g.createLinearGradient(0, y, 0, y + h);
  c.addColorStop(0, 'rgba(255, 226, 176, 0.5)'); c.addColorStop(0.3, 'rgba(255, 214, 150, 0.08)'); c.addColorStop(0.62, 'rgba(60, 24, 34, 0.12)'); c.addColorStop(1, 'rgba(50, 18, 34, 0.6)');
  g.fillStyle = c; g.fillRect(x, y, w, h);
  g.restore();
  g.beginPath(); path(); g.strokeStyle = LINE; g.lineWidth = line; g.lineJoin = 'round'; g.stroke();
}

// ───────────────────────────── the table ─────────────────────────────

/** where a table `w` long stands on its legs: one by each end, clear of its cloth, and the rest behind it */
export const tableLegs = (w: number): number[] => { const n = Math.max(2, Math.round(w / 210) + 1), a = 13; return Array.from({ length: n }, (_, i) => a + (i * (w - 2 * a)) / (n - 1)); };
/** its legs alone, turned, down to the ground: the table's top at y 0 */
export function paintLegs(g: G, w: number): void {
  tableLegs(w).forEach((x, i, all) => { g.save(); g.translate(0, CLOTH.up); leg(g, x, CLOTH.up - 8, i === 0 || i === all.length - 1 ? 17 : 14); g.restore(); });
}
/** the bare table: a thick carved top, its apron, its legs */
export function paintTable(g: G, w: number): void {
  paintLegs(g, w);
  beam(g, () => { g.moveTo(16, 11); g.lineTo(w - 16, 11); g.lineTo(w - 16, 24); const n = Math.max(2, Math.round((w - 32) / 74)), s = (w - 32) / n; for (let i = 0; i < n; i++) { const b = w - 16 - i * s; g.quadraticCurveTo(b - s * 0.1, 21, b - s * 0.3, 20); g.quadraticCurveTo(b - s / 2, 28, b - s * 0.7, 20); g.quadraticCurveTo(b - s * 0.9, 21, b - s, 24); } g.closePath(); }, [16, 10, w - 32, 18], '#a85f30', 1.6);
  beam(g, () => { g.moveTo(5, 1); g.lineTo(w - 5, 1); g.bezierCurveTo(w + 1, 1, w + 1, 13, w - 6, 13); g.lineTo(6, 13); g.bezierCurveTo(-1, 13, -1, 1, 5, 1); g.closePath(); }, [0, 0, w, 14], '#d8803c');
  stroke(g, 'rgba(255, 236, 196, 0.85)', 2, () => { g.moveTo(8, 3); g.lineTo(w - 8, 3); });
}
/** the painted long lace cloth over its top, its own round ends and its middle over and over between, `h` tall */
const LACE = [1076, 1553, 617, 106] as const, LEND = 150;
function laceTop(g: G, w: number, y: number, h: number): void {
  const k = h / LACE[3], ew = Math.min(LEND * k * 1.25, w * 0.35), mid = LACE[2] - 2 * LEND, n = Math.max(1, Math.round((w - 2 * ew) / (mid * k * 1.15))), mw = (w - 2 * ew) / n;
  for (let i = 0; i < n; i++) {
    g.save();
    g.translate(ew + (i + 0.5) * mw, 0);
    if (i % 2) g.scale(-1, 1);
    drawW5Part(g, 0, [LACE[0] + LEND, LACE[1], mid, LACE[3]], -mw / 2 - 0.4, y, mw + 0.8, h);
    g.restore();
  }
  drawW5Part(g, 0, [LACE[0], LACE[1], LEND, LACE[3]], 0, y, ew, h);
  drawW5Part(g, 0, [LACE[0] + LACE[2] - LEND, LACE[1], LEND, LACE[3]], w - ew, y, ew, h);
}
/** the cloth on it, the table's top at y 0: gathered folds from under the lace down to a hem that waves, lace along it, and the evening behind it coming
 *  through, warm between the legs and dim where one stands */
export function paintCloth(g: G, w: number): void {
  const a = 21, b = w - 21, foot = CLOTH.up - CLOTH.hem - 3, top = 7;
  const f: number[] = [];
  for (let x = 0, i = 0; x < b - a; i++) { const q = 17 + 25 * spin(i + w * 0.37); f.push(q); x += q; }
  const sum = f.reduce((p, q) => p + q, 0), xs = [a];
  for (const q of f) xs.push(xs[xs.length - 1] + (q * (b - a)) / sum);
  // (each fold's own foot: how low it hangs, and how far its edge flares)
  const low = xs.map((_, i) => foot - 2 + 3.5 * spin(i * 3 + w)), out = xs.map((x, i) => x + (i && i < xs.length - 1 ? 5 * (spin(i * 7 + w) - 0.5) : (i ? 1 : -1) * 5));
  const hem = (to: (x: number, y: number, cx: number, cy: number) => void) => { for (let i = xs.length - 2; i >= 0; i--) to(out[i], low[i], (out[i] + out[i + 1]) / 2, Math.max(low[i], low[i + 1]) + 3.4); };
  const shape = () => { g.moveTo(a, top); g.lineTo(b, top); g.quadraticCurveTo(b + 1, foot * 0.5, out[out.length - 1], low[low.length - 1]); hem((x, y, cx, cy) => g.quadraticCurveTo(cx, cy, x, y)); g.quadraticCurveTo(a - 1, foot * 0.5, a, top); g.closePath(); };
  g.save();
  g.beginPath(); shape(); g.clip();
  g.globalAlpha = 0.95;
  g.fillStyle = '#eadfe6'; g.fillRect(0, 0, w, CLOTH.up);
  g.globalAlpha = 1;
  // the light through it, between the legs
  const L = tableLegs(w);
  for (let i = 0; i + 1 < L.length; i++) {
    const m = (L[i] + L[i + 1]) / 2, r = (L[i + 1] - L[i]) * 0.5;
    g.save(); g.translate(m, foot * 0.68); g.scale(1, 34 / r);
    const c = g.createRadialGradient(0, 0, 0, 0, 0, r);
    c.addColorStop(0, 'rgba(255, 214, 142, 0.62)'); c.addColorStop(0.55, 'rgba(255, 206, 150, 0.34)'); c.addColorStop(1, 'rgba(255, 206, 160, 0)');
    g.fillStyle = c; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore();
  }
  for (const x of L.slice(1, -1)) { const c = g.createLinearGradient(x - 15, 0, x + 15, 0); c.addColorStop(0, 'rgba(96, 58, 92, 0)'); c.addColorStop(0.35, 'rgba(96, 58, 92, 0.3)'); c.addColorStop(0.65, 'rgba(96, 58, 92, 0.3)'); c.addColorStop(1, 'rgba(96, 58, 92, 0)'); g.fillStyle = c; g.fillRect(x - 15, 0, 30, CLOTH.up); }
  // the folds, each from its gather out to its foot
  for (let i = 0; i + 1 < xs.length; i++) {
    const c = g.createLinearGradient(xs[i], 0, xs[i + 1], 0), d = 0.3 + 0.2 * spin(i * 5 + 2);
    c.addColorStop(0, `rgba(108, 78, 120, ${d.toFixed(2)})`); c.addColorStop(0.16, 'rgba(120, 90, 130, 0.08)'); c.addColorStop(0.4, 'rgba(255, 252, 246, 0.55)'); c.addColorStop(0.66, 'rgba(120, 90, 130, 0.05)'); c.addColorStop(1, `rgba(108, 78, 120, ${(d * 0.8).toFixed(2)})`);
    g.beginPath(); g.moveTo(xs[i], top); g.lineTo(xs[i + 1], top); g.lineTo(out[i + 1], CLOTH.up); g.lineTo(out[i], CLOTH.up); g.closePath(); g.fillStyle = c; g.fill();
    if (i) stroke(g, 'rgba(92, 64, 104, 0.4)', 1, () => { g.moveTo(xs[i], top + 12); g.quadraticCurveTo(xs[i], foot * 0.6, out[i], low[i]); });
  }
  const s = g.createLinearGradient(0, top, 0, top + 30);
  s.addColorStop(0, 'rgba(70, 40, 84, 0.55)'); s.addColorStop(1, 'rgba(70, 40, 84, 0)');
  g.fillStyle = s; g.fillRect(0, 0, w, 40);
  g.restore();
  stroke(g, INK, 1.4, shape);
  // the lace along its hem
  hem((x, y, cx, cy) => {
    const x1 = 2 * cx - x, n = Math.max(2, Math.round(Math.abs(x1 - x) / 8));
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) / n, px = x + (x1 - x) * u, py = y + (cy - y) * 2 * u * (1 - u) * 1.1 + 0.6;
      g.beginPath(); g.arc(px, py, 4.7, 0, Math.PI); g.closePath(); g.fillStyle = '#fbf6f8'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.8; g.stroke();
      g.beginPath(); g.arc(px, py + 1.9, 1.2, 0, 2 * Math.PI); g.fillStyle = 'rgba(92, 64, 104, 0.6)'; g.fill();
    }
  });
  laceTop(g, w, -6, 40);
}

// ───────────────────────────── the chest of drawers ─────────────────────────────
//
// Seen from its corner, facing left: its narrow front (three drawers, each with its knob) on the left, its panelled side on the right. DIRECT-56, the lead, 12-23:
// World 10's packing crate stood in for both, and nothing about it said that something slides out.

/** a front's edges at x: it falls away a little toward its near corner */
const FRONT = { x0: -48, x1: -4, skew: 5 } as const;
const slant = (x: number, y: number) => y + ((FRONT.x1 - x) / (FRONT.x1 - FRONT.x0)) * FRONT.skew;
const knobAt = (g: G, x: number, y: number, r = 4.2) => {
  g.beginPath(); g.arc(x, y + 1.4, r + 0.6, 0, Math.PI * 2); g.fillStyle = 'rgba(40, 16, 14, 0.55)'; g.fill();
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = '#e8bd62'; g.fill(); g.strokeStyle = LINE; g.lineWidth = 1.5; g.stroke();
  g.beginPath(); g.arc(x - r * 0.3, y - r * 0.35, r * 0.34, 0, Math.PI * 2); g.fillStyle = 'rgba(255, 250, 226, 0.95)'; g.fill();
};
/** its three drawers' rows, from the top: the middle one is the one that comes out, level with its step */
const rows = (): Array<readonly [number, number]> => { const a = -TUG.up - 4, b = a + TUG.h + 8; return [[-132, a - 5], [a, b], [b + 5, -17]]; };
/** the chest, its middle at x 0 and its foot at y 0. `open`: its middle drawer is out, and there is a dark hole where it was */
export function paintChest(g: G, open: boolean): void {
  const { x0, x1 } = FRONT, top = -138, foot = -11;
  for (const x of [x0 + 7, x1 + 3, 40]) { g.save(); g.translate(0, x < 0 && x < x1 ? FRONT.skew : 0); leg(g, x, 15, 12); g.restore(); }
  // (its side: a frame and a sunk panel)
  const box = (a: number, b: number, c: number, d: number) => () => { g.moveTo(a, c); g.lineTo(b, c); g.lineTo(b, d); g.lineTo(a, d); g.closePath(); };
  beam(g, box(x1, 44, top, foot), [x1, top, 44 - x1, foot - top], '#a85f30', 2);
  beam(g, box(x1 + 9, 36, top + 12, foot - 11), [x1 + 9, top + 12, 27 - x1, foot - top - 23], '#8a4826', 1.4);
  // (its front, lighter: it looks toward the way on)
  const face = (a: number, b: number, c: number, d: number) => () => { g.moveTo(a, slant(a, c)); g.lineTo(b, slant(b, c)); g.lineTo(b, slant(b, d)); g.lineTo(a, slant(a, d)); g.closePath(); };
  beam(g, face(x0, x1, top, foot), [x0, top, x1 - x0, foot - top + FRONT.skew], '#a85f30', 2);
  rows().forEach(([c, d], i) => {
    const out = open && i === 1;
    if (out) { g.beginPath(); face(x0 + 4, x1 - 4, c, d)(); g.fillStyle = '#24120f'; g.fill(); g.strokeStyle = LINE; g.lineWidth = 1.6; g.stroke(); return; }
    beam(g, face(x0 + 4, x1 - 4, c, d), [x0 + 4, c, x1 - x0 - 8, d - c + FRONT.skew], '#e8954c', 1.6);
    stroke(g, 'rgba(255, 236, 196, 0.7)', 1.3, () => { g.moveTo(x0 + 7, slant(x0 + 7, c + 2.6)); g.lineTo(x1 - 7, slant(x1 - 7, c + 2.6)); });
    const m = (x0 + x1) / 2;
    knobAt(g, m, slant(m, (c + d) / 2) - 0.5);
  });
  // (its top, a thick board that stands out all round)
  const lid = () => { g.moveTo(x0 - 5, top + 1); g.lineTo(x1, top - 7); g.lineTo(47, top - 7); g.quadraticCurveTo(50, top - 2, 47, top + 3); g.lineTo(x1, top + 3); g.lineTo(x0 - 5, top + 9); g.quadraticCurveTo(x0 - 8, top + 5, x0 - 5, top + 1); g.closePath(); };
  beam(g, lid, [x0 - 8, top - 8, 60 - x0, 18], '#d8803c', 2);
  stroke(g, 'rgba(255, 236, 196, 0.85)', 1.6, () => { g.moveTo(x0 - 3, top + 3); g.lineTo(x1, top - 4.6); g.lineTo(45, top - 4.6); });
}
/** THE BOW: every ribbon of Dot's, tied where he is meant to look: big and pale, so it is found on red-brown wood and on white lace alike. Its knot at (0, 0), about 58 px
 *  wide (DIRECT-56; a first-timer took the old rose scrap for dirt, 12-23) */
export function paintBow(g: G): void {
  const silk = (path: () => void, box: readonly [number, number, number, number]) => {
    const c = g.createLinearGradient(0, box[1], 0, box[3]);
    c.addColorStop(0, '#fffafc'); c.addColorStop(0.5, '#ffdfe9'); c.addColorStop(1, '#f3a9c2');
    g.beginPath(); path(); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = '#5b2a45'; g.lineWidth = 2; g.lineJoin = 'round'; g.stroke();
  };
  for (const s of [-1, 1] as const) {
    // (a tail, notched; then its loop over it)
    silk(() => { g.moveTo(s * 2, 2); g.quadraticCurveTo(s * 9, 14, s * 13, 30); g.lineTo(s * 18, 25); g.lineTo(s * 25, 27); g.quadraticCurveTo(s * 19, 11, s * 7, 0); }, [0, 0, 0, 30]);
    silk(() => { g.moveTo(s * 3, -4); g.bezierCurveTo(s * 10, -20, s * 28, -22, s * 29, -9); g.bezierCurveTo(s * 30, 5, s * 14, 9, s * 3, 4); }, [0, -20, 0, 8]);
    stroke(g, 'rgba(190, 84, 128, 0.6)', 1.6, () => { g.moveTo(s * 6, -1); g.quadraticCurveTo(s * 14, -8, s * 22, -8); g.moveTo(s * 6, 2); g.quadraticCurveTo(s * 13, 1, s * 18, 0); });
  }
  silk(() => { g.moveTo(-6, -5); g.quadraticCurveTo(0, -8, 6, -5); g.quadraticCurveTo(8, 1, 5, 6); g.quadraticCurveTo(0, 8, -5, 6); g.quadraticCurveTo(-8, 1, -6, -5); }, [0, -7, 0, 7]);
}
/** a drawer out, TUG.w by TUG.h, its front on the left: a box with a dovetailed side, its front board taller, and a corner of a napkin over the rim */
export function paintDrawer(g: G): void {
  const w = TUG.w / 2, h = TUG.h;
  beam(g, () => { g.moveTo(-w + 6, -h); g.lineTo(w, -h); g.lineTo(w, -1); g.lineTo(-w + 6, -1); g.closePath(); }, [-w + 6, -h, 2 * w - 6, h], '#c98a52', 1.8);
  g.fillStyle = 'rgba(36, 18, 15, 0.72)'; g.fillRect(-w + 9, -h + 3.4, 2 * w - 10, 2.6);
  stroke(g, 'rgba(255, 236, 196, 0.9)', 2, () => { g.moveTo(-w + 8, -h + 1.4); g.lineTo(w - 1, -h + 1.4); });
  for (const y of [-h + 9, -h + 15, -h + 21]) stroke(g, 'rgba(60, 24, 14, 0.6)', 1.1, () => { g.moveTo(-w + 9, y); g.lineTo(-w + 14, y - 1.4); g.lineTo(-w + 14, y + 2.6); g.lineTo(-w + 9, y + 1.4); });
  // (the napkin)
  g.beginPath(); g.moveTo(-6, -h + 1); g.lineTo(19, -h + 1);
  for (const [x, y, x1, y1] of [[20, -h + 7, 15, -h + 9], [15, -h + 14, 9, -h + 13], [7, -h + 18, 3, -h + 12], [-3, -h + 12, -3, -h + 7], [-8, -h + 6, -6, -h + 1]] as const) g.quadraticCurveTo(x, y, x1, y1);
  g.closePath(); g.fillStyle = '#f6eef4'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke();
  stroke(g, 'rgba(150, 128, 170, 0.55)', 1.1, () => { g.moveTo(3, -h + 3); g.lineTo(4, -h + 9); g.moveTo(10, -h + 3); g.lineTo(10, -h + 10); });
  beam(g, () => { g.moveTo(-w - 2, -h - 3); g.lineTo(-w + 7, -h - 5); g.lineTo(-w + 7, 1); g.lineTo(-w - 2, 3); g.closePath(); }, [-w - 2, -h - 5, 9, h + 8], '#e8954c', 1.8);
  knobAt(g, -w - 4, -h / 2, 4);
}

// ───────────────────────────── the butler's limb ─────────────────────────────

/** the limb's picture: this tall, his feet this far down it (px); and how far apart at the most the threads that hold it hang */
export const LIMB = { h: 76, top: 26, thick: 25, apart: 330 } as const;
/** where a limb `w` long hangs: a thread near each end and between them, never level steps apart */
export const limbTies = (w: number): number[] => { const n = Math.max(2, Math.ceil((w - 90) / LIMB.apart) + 1); return Array.from({ length: n }, (_, i) => 45 + ((w - 90) * i) / (n - 1) + (i && i < n - 1 ? 36 * (spin(i + w) - 0.5) : 0)); };
/** one long limb, thick in its middle and drawn out to a twig at each end, green stems wound round it. False until its leaves are in */
export function paintLimb(g: G, w: number): boolean {
  const T = LIMB.top, D = LIMB.thick;
  const deep = (x: number) => { const u = x / w; return D * Math.min(1, 0.34 + 4.2 * Math.min(u, 1 - u)) + 2.4 * Math.sin(x * 0.021 + 1) + 1.5 * Math.sin(x * 0.053); }, rise = (x: number) => 0.7 * Math.sin(x * 0.026) + (Math.min(x, w - x) < 34 ? ((34 - Math.min(x, w - x)) / 34) ** 2 * -5 : 0);
  // twigs, behind it: a fork by each end, and a few along it
  const twigs: Array<[number, number, number, number]> = [[46, -14, 2.4, -1], [w - 46, -12, 2.4, 1]];
  for (let x = 130, i = 0; x < w - 120; x += 150 + 90 * spin(i + 3), i++) twigs.push([x, i % 2 ? 14 : 11, 2.2, spin(i * 5) > 0.5 ? 1 : -1]);
  let ok = true;
  for (const [x, dy, lw, s] of twigs) {
    const y0 = dy > 0 ? T + deep(x) - 4 : T + 3, y1 = y0 + dy, x1 = x + s * 24;
    for (const [col, q] of [[LINE, lw + 2.6], ['#8d5a37', lw]] as const) stroke(g, col, q, () => { g.moveTo(x, y0); g.quadraticCurveTo(x + s * 8, y1, x1, y1); });
    const K = ['green_A01_3', 'green_A02_3', 'green_A09_0'];
    for (const [i, [dx, up, r]] of ([[0, 0, 0.5], [-9 * s, dy > 0 ? 5 : -5, -0.5], [7 * s, dy > 0 ? -3 : 4, 1.1]] as const).entries()) ok = drawLeafPiece(g, K[(i + Math.round(x)) % 3], x1 + dx, y1 + up, 17, 0, { rot: s * r + (dy > 0 ? Math.PI : 0) }) && ok;
  }
  const path = () => {
    g.moveTo(-1, T + 2 + rise(0));
    for (let x = 12; x <= w; x += 12) g.lineTo(Math.min(x, w), T + rise(Math.min(x, w)));
    g.quadraticCurveTo(w + 1, T + deep(w) * 0.6, w - 6, T + deep(w));
    for (let x = w - 12; x >= 6; x -= 12) g.lineTo(x, T + deep(x));
    g.quadraticCurveTo(-1, T + deep(0) * 0.8, -1, T + 2 + rise(0));
    g.closePath();
  };
  beam(g, path, [-2, T - 6, w + 4, D + 14], '#b9764a', 2.2);
  // (its bark: long cracks, and a knot here and there)
  for (let x = 40, i = 0; x < w - 60; x += 34 + 40 * spin(i * 2 + 1), i++) { const y = T + 6 + (deep(x) - 11) * spin(i * 3); stroke(g, 'rgba(58, 24, 22, 0.45)', 1.2, () => { g.moveTo(x, y); g.quadraticCurveTo(x + 14, y + 3 * (spin(i) - 0.5), x + 24 + 18 * spin(i + 9), y + 1); }); }
  for (let x = 95, i = 0; x < w - 80; x += 190 + 120 * spin(i + 5), i++) for (const [rx, col] of [[6, 'rgba(62, 26, 22, 0.75)'], [3, 'rgba(196, 128, 80, 0.8)']] as const) { g.beginPath(); g.ellipse(x, T + 13, rx, rx * 0.62, 0.1, 0, 2 * Math.PI); g.strokeStyle = col; g.lineWidth = 1.4; g.stroke(); }
  // the vines' turns round it
  for (const x of limbTies(w)) for (const d of [-7, 0, 7]) for (const [col, q] of [['#23331f', 5.6], ['#5f7d3f', 3.4], ['rgba(190, 214, 130, 0.6)', 1]] as const) stroke(g, col, q, () => { g.moveTo(x + d - 3, T - 1.5); g.quadraticCurveTo(x + d + 3.5, T + deep(x) / 2, x + d + 2, T + deep(x) + 1.5); });
  return ok;
}
