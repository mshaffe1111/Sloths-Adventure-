/**
 * w5ChairsWood — THE DINING ROOM'S OWN FURNITURE (ENG-W5D; the lead, 12-22 evening: a chair's back was a bare plank, its seat a cushion on the ground, a table
 * stood on the same planks). Carved chair backs, seats on a rail with their front legs, turned table legs, the round bounce cushion and the polite
 * armchairs' carved wood: each baked once, over the grain of World 5's own painted trunk (trunkShort). Looks only: every size comes from w5Chairs.ts.
 * Stand-ins still: each may be painted by its frame's name (w5ChairsLook.ts). In game px from the piece's foot: x from its middle, up is minus.
 */
import { w5Sheet } from './w5Art.ts';
import { CHAIRS, DINING } from './w5Chairs.ts';

type G = CanvasRenderingContext2D;
const GRAIN = [686, 960, 66, 110] as const, LINE = '#2d1812', RES = 3;
/** the woods: over the grain, its light and its shade */
export const OAK = { over: '#d8803c', hi: 'rgba(255, 214, 150, 0.6)', lo: 'rgba(70, 26, 16, 0.5)' }, FAR = { ...OAK, over: '#8f5230' };
type Path = () => void;

/** a wooden part: its shape filled with the painted grain, coloured, lit from the left, and lined */
export function wood(g: G, path: Path, box: readonly [number, number, number, number], w = OAK, line = 1.8): void {
  const [x, y, bw, bh] = box, img = w5Sheet();
  g.save();
  g.beginPath(); path(); g.clip();
  g.fillStyle = '#b98a5c'; g.fillRect(x, y, bw, bh);
  if (img) g.drawImage(img, GRAIN[0], GRAIN[1], Math.min(GRAIN[2], bw * 2.2), Math.min(GRAIN[3], bh * 2.2), x, y, bw, bh);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = w.over; g.fillRect(x, y, bw, bh);
  g.globalCompositeOperation = 'source-over';
  const c = g.createLinearGradient(x, 0, x + bw, 0);
  c.addColorStop(0, w.hi); c.addColorStop(0.35, 'rgba(255, 214, 150, 0.12)'); c.addColorStop(0.7, 'rgba(70, 26, 16, 0.05)'); c.addColorStop(1, w.lo);
  g.fillStyle = c; g.fillRect(x, y, bw, bh);
  g.restore();
  g.beginPath(); path(); g.lineWidth = line; g.lineJoin = 'round'; g.strokeStyle = LINE; g.stroke();
}
const rect = (g: G, x: number, y: number, w: number, h: number, r = 1.5): Path => () => { g.roundRect(x, y, w, h, r); };
export const stroke = (g: G, col: string, w: number, path: Path) => { g.beginPath(); path(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };

/** the flat worn top he stands on: its upper edge exactly at `up`, its two ends rolled over */
function cap(g: G, x0: number, x1: number, up: number): void {
  const T = -up + 0.9, path = () => { g.moveTo(x0 + 2.5, T); g.lineTo(x1 - 2.5, T); g.bezierCurveTo(x1 + 1.5, T, x1 + 1.5, T + 7, x1 - 2.5, T + 7); g.lineTo(x0 + 2.5, T + 7); g.bezierCurveTo(x0 - 1.5, T + 7, x0 - 1.5, T, x0 + 2.5, T); g.closePath(); };
  wood(g, path, [x0 - 2, T, x1 - x0 + 4, 7]);
  stroke(g, 'rgba(255, 232, 184, 0.95)', 2, () => { g.moveTo(x0 + 3.5, T + 1.9); g.lineTo(x1 - 3.5, T + 1.9); });
  for (const x of [x0 + 2.6, x1 - 2.6]) stroke(g, 'rgba(60, 24, 14, 0.75)', 0.9, () => { g.arc(x, T + 4, 1.3, 0, 5); });
}
/** a small carved orchid */
function orchid(g: G, x: number, y: number, r: number): void {
  for (const [lw, col, d] of [[1.7, 'rgba(58, 22, 14, 0.8)', 0], [0.8, 'rgba(255, 220, 160, 0.75)', 0.7]] as const) stroke(g, col, lw, () => {
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5, cx = x + Math.cos(a) * r * 0.58 + d * 0.6, cy = y + Math.sin(a) * r * 0.58 + d; g.moveTo(cx + r * 0.42, cy); g.ellipse(cx, cy, r * 0.42, r * 0.34, a, 0, 2 * Math.PI); }
  });
  g.beginPath(); g.arc(x, y, r * 0.24, 0, 2 * Math.PI); g.fillStyle = '#f4b9c8'; g.fill();
}

/** a carved crest under a flat top, `H` either side of m: its lower edge an arch, an orchid on it */
function crest(g: G, m: number, H: number, up: number, deep: number): void {
  const c = -up + 5, x = (v: number) => m + v;
  wood(g, () => { g.moveTo(x(-H + 1), c); g.lineTo(x(H - 1), c); g.lineTo(x(H - 1), c + deep); g.quadraticCurveTo(x(H - 5), c + deep - 1, x(H - 7), c + deep - 4); g.quadraticCurveTo(m, c + deep - 7.5, x(-H + 7), c + deep - 4); g.quadraticCurveTo(x(-H + 5), c + deep - 1, x(-H + 1), c + deep); g.closePath(); }, [m - H, c, 2 * H, deep]);
  orchid(g, m, c + (deep - 6) * 0.62, up < 70 ? 4 : 5);
}
/** a dining chair's back seen a little from the side, `up` tall: two stiles down to its rear legs, a carved crest under its flat top, a splat, its rails */
function back(g: G, up: number): void {
  const H = DINING.backW / 2;
  // (behind: the rear stretcher)
  wood(g, rect(g, -H + 3, -13, 2 * H - 6, 4), [-H, -13, 2 * H, 4], FAR, 1.4);
  const lo = DINING.seatUp + 1, top = up - 20;
  if (top - lo > 14) {
    const h = top - lo, y = (v: number) => -(lo + h * v);
    wood(g, () => {
      g.moveTo(-4, y(0)); g.bezierCurveTo(-3, y(0.2), -7.5, y(0.34), -7, y(0.55)); g.bezierCurveTo(-6.6, y(0.75), -2.6, y(0.8), -4.6, y(1.06));
      g.lineTo(4.6, y(1.06)); g.bezierCurveTo(2.6, y(0.8), 6.6, y(0.75), 7, y(0.55)); g.bezierCurveTo(7.5, y(0.34), 3, y(0.2), 4, y(0)); g.closePath();
    }, [-8, y(1.06), 16, h * 1.06], OAK, 1.5);
    // (a drop cut through it)
    const cy = y(0.52), r = Math.min(3, h * 0.09);
    g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.ellipse(0, cy, r, r * 1.9, 0, 0, 2 * Math.PI); g.fill(); g.restore();
    stroke(g, LINE, 1.2, () => g.ellipse(0, cy, r, r * 1.9, 0, 0, 2 * Math.PI));
  }
  if (up > 100) wood(g, rect(g, -H + 4, -(lo + 9), 2 * H - 8, 4.5), [-H, -(lo + 9), 2 * H, 5], OAK, 1.4);
  // the seat's back rail
  wood(g, rect(g, -H + 3, -lo, 2 * H - 6, 10), [-H, -lo, 2 * H, 10]);
  stroke(g, 'rgba(58, 22, 14, 0.55)', 1, () => { g.moveTo(-H + 7, -lo + 5); g.lineTo(H - 7, -lo + 5); });
  // its stiles, down to the legs, splayed a little
  for (const s of [-1, 1] as const) wood(g, () => {
    g.moveTo(s * (H - 1), -up + 6); g.lineTo(s * (H - 0.6), -26); g.quadraticCurveTo(s * (H - 0.4), -12, s * (H + 1.6), 1.5); g.lineTo(s * (H - 4), 1.5);
    g.quadraticCurveTo(s * (H - 6.6), -12, s * (H - 6.8), -26); g.lineTo(s * (H - 6.8), -up + 6); g.closePath();
  }, s < 0 ? [-H - 2, -up, 9, up + 3] : [H - 7, -up, 9, up + 3], s < 0 ? OAK : { ...OAK, over: '#bd6c33' });
  crest(g, 0, H, up, up < 70 ? 13 : 17);
  cap(g, -H, H, up);
}

const PINK = ['#f7b3c6', '#ec86a5', '#c9587f'] as const, SEAM = 'rgba(128, 36, 74, 0.75)';
const pink = (g: G, x: number, y0: number, y1: number, r: number) => { const c = g.createRadialGradient(x - r * 0.3, y0 + (y1 - y0) * 0.2, 1, x, (y0 + y1) / 2, r); PINK.forEach((q, i) => c.addColorStop([0, 0.45, 1][i], q)); return c; };
/** a chair's own seat: a plump cushion on the rail, its front leg and the far one behind it */
function seat(g: G): void {
  const H = DINING.seatW / 2, U = DINING.seatUp;
  leg(g, 11, 19, 6, FAR);
  leg(g, 21, 20, 8.5, OAK);
  const r = -U + 10;
  wood(g, () => { g.moveTo(-H - 2, r); g.lineTo(H + 2, r); g.lineTo(H + 2, r + 6); g.quadraticCurveTo(H - 3, r + 9.5, H - 10, r + 7.5); g.quadraticCurveTo(0, r + 4.5, -H + 10, r + 7.5); g.quadraticCurveTo(-H + 3, r + 9.5, -H - 2, r + 6); g.closePath(); }, [-H - 2, r, 2 * H + 4, 10]);
  cushion(g, U, 0);
}
/** the seat's cushion; `front`: only its near half, over his feet, its upper edge a soft swell */
function cushion(g: G, U: number, front: 0 | 1): void {
  const H = DINING.seatW / 2 - 0.5, top = -U - 0.4, bot = -U + 13;
  const shape = () => { g.moveTo(-H + 4, top + 3); g.bezierCurveTo(-H * 0.5, top - 0.6, H * 0.5, top - 0.6, H - 4, top + 3); g.bezierCurveTo(H + 1.5, top + 4.5, H + 1.5, bot - 1.5, H - 4, bot); g.bezierCurveTo(H * 0.5, bot + 1.6, -H * 0.5, bot + 1.6, -H + 4, bot); g.bezierCurveTo(-H - 1.5, bot - 1.5, -H - 1.5, top + 4.5, -H + 4, top + 3); g.closePath(); };
  g.save();
  if (front) { g.beginPath(); g.moveTo(-H - 3, top + 9); g.quadraticCurveTo(0, top + 3.5, H + 3, top + 9); g.lineTo(H + 3, 4); g.lineTo(-H - 3, 4); g.closePath(); g.clip(); }
  g.beginPath(); shape(); g.fillStyle = pink(g, 0, top, bot, H * 1.05); g.fill();
  g.save(); g.beginPath(); shape(); g.clip();
  stroke(g, SEAM, 1, () => { g.moveTo(-H, top + 8); g.quadraticCurveTo(0, top + 11, H, top + 8); });
  stroke(g, 'rgba(255, 226, 234, 0.9)', 1.7, () => { g.moveTo(-H + 7, top + 3.6); g.quadraticCurveTo(-H * 0.4, top + 1.4, 2, top + 1.9); });
  for (const x of [-H * 0.5, 0, H * 0.5]) stroke(g, 'rgba(150, 48, 92, 0.6)', 1, () => { g.moveTo(x - 4, top + 3); g.quadraticCurveTo(x, top + 6.4, x + 4, top + 3); });
  g.restore();
  stroke(g, '#4a1a32', 1.8, () => shape());
  if (front) { g.restore(); stroke(g, 'rgba(128, 36, 74, 0.5)', 1.2, () => { g.moveTo(-H + 3, top + 8.4); g.quadraticCurveTo(0, top + 3.6, H - 3, top + 8.4); }); return; }
  g.restore();
}

/** a turned leg `h` tall, `w` at its widest, its foot's middle at x: a block, rings, a long vase, a ball foot */
export function leg(g: G, x: number, h: number, w: number, tone = OAK): void {
  const R: ReadonlyArray<readonly [number, number]> = h > 34
    ? [[0, 0.34], [0.03, 0.5], [0.08, 0.5], [0.11, 0.28], [0.15, 0.42], [0.18, 0.3], [0.42, 0.42], [0.6, 0.5], [0.72, 0.34], [0.75, 0.52], [0.79, 0.52], [0.82, 0.36], [0.84, 0.5], [1, 0.5]]
    : [[0, 0.32], [0.08, 0.46], [0.2, 0.46], [0.28, 0.28], [0.6, 0.5], [0.74, 0.34], [0.8, 0.5], [1, 0.5]];
  const side = (s: 1 | -1) => (s > 0 ? R : [...R].reverse()).map(([v, r]) => [x + s * r * w, -h * v + (v ? 0 : 1.5)] as const);
  const path = () => {
    const q = [...side(1), ...side(-1)];
    g.moveTo(...q[0]);
    for (let i = 1; i < q.length; i++) { const [a, b] = [q[i - 1], q[i]], my = (a[1] + b[1]) / 2; if (Math.abs(a[1] - b[1]) < 0.01) g.lineTo(b[0], b[1]); else g.bezierCurveTo(a[0], my, b[0], my, b[0], b[1]); }
    g.closePath();
  };
  wood(g, path, [x - w / 2 - 1, -h, w + 2, h + 2], tone, 1.6);
  if (h > 34) for (const v of [0.13, 0.77, 0.83]) stroke(g, 'rgba(45, 24, 18, 0.7)', 0.9, () => { g.moveTo(x - w * 0.4, -h * v); g.quadraticCurveTo(x, -h * v + 1.4, x + w * 0.4, -h * v); });
}

/** the round cushion that throws him, `w` by `h` from its top face's far edge to its foot, its button and gathers on the face, a cord round its side */
function pouf(g: G, w: number, h: number): void {
  const R = w / 2 - 1.5, ry = h * 0.29, cy = -h + ry + 1, foot = -1.5;
  const shape = () => { g.moveTo(-R + 3, cy - 1); g.bezierCurveTo(-R + 5, cy - ry * 1.32, R - 5, cy - ry * 1.32, R - 3, cy - 1); g.bezierCurveTo(R + 3, cy + 6, R + 1.5, foot - 5, R - 8, foot - 2); g.bezierCurveTo(R * 0.5, foot + 1.6, -R * 0.5, foot + 1.6, -R + 8, foot - 2); g.bezierCurveTo(-R - 1.5, foot - 5, -R - 3, cy + 6, -R + 3, cy - 1); g.closePath(); };
  g.beginPath(); shape(); g.fillStyle = pink(g, 0, -h, 0, R * 1.05); g.fill();
  g.save(); g.beginPath(); shape(); g.clip();
  const low = g.createLinearGradient(0, cy, 0, 0);
  low.addColorStop(0, 'rgba(150, 44, 92, 0)'); low.addColorStop(1, 'rgba(120, 30, 78, 0.5)');
  g.fillStyle = low; g.fillRect(-R - 4, cy, 2 * R + 8, h);
  // the gathers: on the face from the button out, then down the side
  const N = 12, by = cy + ry * 0.12;
  for (let i = 0; i < N; i++) {
    const a = (i * 2 * Math.PI) / N + 0.13, ex = Math.cos(a) * R * 0.95, ey = cy + Math.sin(a) * ry * 0.98;
    stroke(g, 'rgba(150, 48, 92, 0.55)', 1.1, () => { g.moveTo(Math.cos(a) * 6, by + Math.sin(a) * 2.2); g.quadraticCurveTo(ex * 0.6, by + (ey - by) * 0.45, ex, ey); });
    if (Math.sin(a) > 0.08) stroke(g, 'rgba(120, 32, 78, 0.5)', 1.1, () => { g.moveTo(ex, ey + 3); g.quadraticCurveTo(ex * 1.05, (ey + foot) / 2, ex * 0.93, foot - 3); });
  }
  g.restore();
  // (its cord, gold as the trolley's, where the face turns down)
  for (const [col, lw] of [['#4a1a32', 4], ['#e7b95a', 2.2]] as const) stroke(g, col, lw, () => { g.moveTo(-R + 1.5, cy + 1); g.bezierCurveTo(-R + 6, cy + ry * 1.42, R - 6, cy + ry * 1.42, R - 1.5, cy + 1); });
  stroke(g, 'rgba(255, 232, 240, 0.95)', 2.4, () => { g.moveTo(-R * 0.72, cy - ry * 0.42); g.quadraticCurveTo(-R * 0.4, cy - ry * 0.86, -R * 0.02, cy - ry * 0.8); });
  g.beginPath(); g.ellipse(0, by, 5.4, 2.6, 0, 0, 2 * Math.PI); g.fillStyle = '#e7b95a'; g.fill(); g.strokeStyle = '#4a1a32'; g.lineWidth = 1.3; g.stroke();
  stroke(g, '#4a1a32', 2.1, () => shape());
}

/** a polite armchair stands this far down in the grass (px; w5ChairsLook.ts drawFollower): its wood's top is that much higher over its foot */
export const CHAIR_FOOT = 2;
/** a polite armchair's own back (at its left), framed in carved wood as the dining chairs are: the flat top he may stand on, its crest, two stiles, the
 *  pink between them; its foot goes down behind the painted arm (w5ChairsLook.ts lays that over it) */
function politeBack(g: G): void {
  const L = -CHAIRS.w / 2, R = L + CHAIRS.backW, U = CHAIRS.backUp + CHAIR_FOOT, M = (L + R) / 2, low = -30;
  // the pink it holds, in channels
  g.beginPath(); g.rect(L + 4, -U + 12, R - L - 8, U - 12 + low); g.fillStyle = '#e98c99'; g.fill();
  const c = g.createLinearGradient(L + 5, 0, R - 5, 0);
  c.addColorStop(0, 'rgba(150, 56, 84, 0.5)'); c.addColorStop(0.35, 'rgba(255, 206, 208, 0.5)'); c.addColorStop(0.7, 'rgba(255, 206, 208, 0.05)'); c.addColorStop(1, 'rgba(150, 56, 84, 0.4)');
  g.fillStyle = c; g.fillRect(L + 4, -U + 12, R - L - 8, U - 12 + low);
  stroke(g, 'rgba(140, 50, 78, 0.55)', 1, () => { for (const d of [-1, 1]) { g.moveTo(M + d * 3.4, -U + 14); g.quadraticCurveTo(M + d * 2.2, -50, M + d * 3, low); } });
  // its stiles: the inner one down to the seat, the outer one curving in under the chair, as its painted side does
  wood(g, () => { g.moveTo(R - 7, -U + 6); g.lineTo(R - 1, -U + 6); g.lineTo(R - 1.6, low); g.lineTo(R - 7, low); g.closePath(); }, [R - 8, -U, 8, U + low], { ...OAK, over: '#bd6c33' });
  wood(g, () => { g.moveTo(L + 1, -U + 6); g.lineTo(L + 7, -U + 6); g.lineTo(L + 7, -38); g.quadraticCurveTo(L + 7.5, -18, L + 19, -12); g.lineTo(L + 17, -6.5); g.quadraticCurveTo(L + 1.5, -12, L + 1.2, -38); g.closePath(); }, [L - 1, -U, 20, U]);
  crest(g, M, CHAIRS.backW / 2, U, 17);
  cap(g, L, R, U);
}

export type WoodPiece = 'back' | 'seat' | 'seatFront' | 'leg' | 'pouf' | 'poufFlat' | 'politeBack';
/** each picture's room round its foot [left, up, right, down] (game px) */
const ROOM: Record<WoodPiece, (h: number) => readonly [number, number, number, number]> = {
  back: (h) => [20, h + 2, 20, 4], seat: () => [36, 40, 36, 4], seatFront: () => [36, 40, 36, 4], leg: (h) => [12, h + 2, 12, 4],
  pouf: () => [50, 48, 50, 3], poufFlat: () => [56, 36, 56, 3], politeBack: () => [44, CHAIRS.backUp + 4, 4, 4],
};
const PAINT: Record<WoodPiece, (g: G, h: number) => void> = {
  back, seat, seatFront: (g) => cushion(g, DINING.seatUp, 1), leg: (g, h) => leg(g, 0, h, 15), pouf: (g) => pouf(g, 92, 44), poufFlat: (g) => pouf(g, 104, 32), politeBack,
};
/** paint a piece, its foot's middle at the origin (once each: drawWood keeps the picture) */
export const paintWood = (g: G, n: WoodPiece, h = 0): void => PAINT[n](g, h);
const pics = new Map<string, HTMLCanvasElement>();
/** a piece with its foot's middle at (x, b) (the armchair's: the chair's), `h` tall where it is laid to a row's height. False until the sheet is in */
export function drawWood(ctx: G, n: WoodPiece, x: number, b: number, h = 0): boolean {
  if (!w5Sheet()) { pics.clear(); return false; }
  const key = `${n}${h}`, [l, u, r, d] = ROOM[n](h);
  let cv = pics.get(key);
  if (!cv) {
    if (typeof document === 'undefined') return false;
    cv = document.createElement('canvas');
    cv.width = (l + r) * RES; cv.height = Math.ceil((u + d) * RES);
    const g = cv.getContext('2d');
    if (!g) return false;
    g.scale(RES, RES); g.translate(l, u);
    paintWood(g, n, h);
    pics.set(key, cv);
  }
  ctx.drawImage(cv, x - l, b - u, l + r, cv.height / RES);
  return true;
}
