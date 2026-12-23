/**
 * w5RudeWood — THE GREAT TABLE AND THE BUTLER'S LIMB (ENG-W5D for 5-6; the lead, 12-22: the table was a flat box of lace with no legs, the butler's bough logs
 * end to end in the air). Each made once (w5RudeLook.ts keeps the pictures), over World 5's own painted trunk and its painted lace. Looks only: every
 * size is w5Rude.ts's. In game px.
 */
import { drawLeafPiece } from './leafSprites.ts';
import { drawW5Part, w5Sheet } from './w5Art.ts';
import { leg, OAK, stroke, wood } from './w5ChairsWood.ts';
import { CLOTH } from './w5Rude.ts';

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
