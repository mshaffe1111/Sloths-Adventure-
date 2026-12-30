/**
 * bentPaint: 9-7 IN PAINT (ART-W6, 12-29; reference/art/w9-bent: trees.py, mount.py, pack.py): the three kinds of tree, the mountain with its two holes, the dim spurs its ledges stand on, and who sleeps here (9-6's
 * family). bentTreePiece.ts and bentSleepers.ts ask here first; on the gray page, and till the sheet is in, they draw their plain ones. HOW FAR A TREE IS SEEN BENT IS THE RULE'S: its trunk lies along the same curve,
 * foot to tip, as the gray one (`trunkLine`).
 */
import { trackAtlas } from './atlasLoader.ts';
import { BENT_DOTS, BENT_PAINT } from './bentPaintData.ts';
import { BENT, type Bend, type BentTreeRow } from './bentTree.ts';
import { drawLip, drawSoil, drawSoilCut } from './groundPaint.ts';
import { brokenColumns } from './openRock.ts';
import { drawVein, w810FaceReady } from './w810FaceArt.ts';
import { drawShadeW9, inW9 } from './w9Paint.ts';

type G = CanvasRenderingContext2D;
type Name = keyof typeof BENT_PAINT;
let im: HTMLImageElement | null = null, here = false;
function load(): boolean { w810FaceReady(); if (!im && typeof Image !== 'undefined') { const i = (im = new Image()); trackAtlas(i, new URL('../assets/w9/w9-bent.webp', import.meta.url).href, () => { here = true; }, () => { im = null; }, () => { im = null; here = false; }); } return here; }
/** the stage is painted, and the sheet is in */
export const bentPainted = (): boolean => inW9('ground') && load();
function stamp(g: G, n: Name, x: number, y: number, kx = 1, ky = kx): void { const [sx, sy, sw, sh, ax, ay] = BENT_PAINT[n]; g.drawImage(im!, sx, sy, sw, sh, x - ax * kx, y - ay * ky, (sw / BENT_DOTS) * kx, (sh / BENT_DOTS) * ky); }

/** the trunk's middle line, from its foot to its tip (q: the tip, from the foot), in so many steps: the curve the rule's own picture has */
export function trunkLine(r: { x: number; floor: number; lean?: number }, q: { x: number; y: number }, b: Bend, steps: number): Array<readonly [number, number]> {
  const x = r.x, y = r.floor, T = BENT.tall, out: Array<readonly [number, number]> = [], quad = (a: number, c: number, e: number, u: number) => (1 - u) ** 2 * a + 2 * u * (1 - u) * c + u * u * e;
  if (!r.lean) { for (let i = 0; i <= steps; i++) { const u = i / steps; out.push([quad(x, x, x + q.x, u), quad(y, y - T * 0.7, y + q.y, u)]); } return out; }
  const l = Math.sign(r.lean), mx = x + q.x * 0.5 + l * 6, my = y - T * 0.62 + (q.y + T) * 0.3, cub = (a: number, c: number, d: number, e: number, u: number) => (1 - u) ** 3 * a + 3 * u * (1 - u) ** 2 * c + 3 * u * u * (1 - u) * d + u ** 3 * e, n = Math.round(steps * 0.66);
  for (let i = 0; i <= n; i++) { const u = i / n; out.push([cub(x, x - l * 46, x + l * 44, mx, u), cub(y, y - T * 0.3, y - T * 0.42, my, u)]); }
  for (let i = 1; i <= steps - n; i++) { const u = i / (steps - n); out.push([quad(mx, x + q.x * 0.75, x + q.x, u), quad(my, y + q.y - 26 + 18 * Math.min(1, b.k), y + q.y, u)]); }
  return out;
}
/** a lying strip laid along a line, drawn out over all of it; each bit a little over the next, so that no gap opens on the outer side of a bend */
function lay(g: G, n: Name, p: ReadonlyArray<readonly [number, number]>): void {
  const [sx, sy, sw, sh, ax, ay] = BENT_PAINT[n], long = sw / BENT_DOTS - 2 * ax, len = [0]; for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const all = len[len.length - 1], h = sh / BENT_DOTS;
  for (let i = 1; i < p.length; i++) {
    const [x0, y0] = p[i - 1], [x1, y1] = p[i], l = len[i] - len[i - 1], u = ax + (len[i - 1] / all) * long, du = (l / all) * long, over = 2.6; if (l < 0.1) continue;
    g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0)); g.drawImage(im!, sx + (u - over) * BENT_DOTS, sy, (du + 2 * over) * BENT_DOTS, sh, -over, -ay, l + 2 * over, h); g.restore();
  }
}
/** a tree: slim, old or crooked; `q`: its tip from its foot; the leaves stream with the breath, each by itself */
export function paintTree(g: G, r: BentTreeRow, q: { x: number; y: number }, b: Bend, wind: number, t: number, /** 0..1: how far an old one's leaves hang folded (not now) */ shut = 0): void {
  const x = r.x, y = r.floor, a = Math.atan2(q.y + BENT.tall * 0.7, q.x), wide = Math.min(1, Math.abs(wind) * 1.3), to = wind > 0 ? -Math.PI : 0;
  lay(g, r.old ? 'old' : r.lean ? 'crook' : 'slim', trunkLine(r, q, b, r.old ? 10 : r.lean ? 16 : 13)); if (r.old) stamp(g, 'roots', x, y + 1);
  for (const [i, d] of (r.old ? [-1.2, 1.2, -0.6, 0.6, 0] : [-0.75, 0.75, 0]).entries()) {
    const own = shut ? a + d * (1 - 0.55 * shut) + (Math.PI - 0.25) * shut * (d < 0 ? -1 : 1) * (0.86 + 0.05 * Math.abs(d)) : a + d, w = shut ? 0 : wide, turn = Math.atan2(Math.sin(to + d * 0.5 - own), Math.cos(to + d * 0.5 - own)), s = own + turn * w + Math.sin(t * 23 + d * 5) * 0.16 * w + 0.04 * Math.sin(t * 1.7 + i * 2 + x);
    g.save(); g.translate(x + q.x, y + q.y); g.rotate(s); g.scale(1 + 0.2 * w, (1 - 0.2 * w) * (Math.cos(s) < 0 ? -1 : 1)); stamp(g, r.old ? (i % 2 ? 'fan-b' : 'fan') : i % 2 ? 'leaf-b' : 'leaf', 0, 0, r.old ? 0.86 : 0.92); g.restore();
  }
}
/** a leaf that falls, at 0, 0 of the picture */
export const paintShed = (g: G): void => stamp(g, 'dry', -18, 0, 0.7);
/** the leaves that burst: bit `i`, at 0, 0 */
export const paintBit = (g: G, i: number): void => stamp(g, i % 3 ? 'leaf' : 'dry', -10, 0, 0.36);

/** the mountain's face, from its hole's middle: at each height how far out the rock stands (the gray one's own line, read off once, broken into columns' steps) */
const curve = (() => {
  const L: Array<[number, number]> = [], q = (ax: number, ay: number, cx: number, cy: number, ex: number, ey: number) => { for (let i = L.length ? 1 : 0; i <= 40; i++) { const u = i / 40; L.push([(1 - u) ** 2 * ax + 2 * u * (1 - u) * cx + u * u * ex, (1 - u) ** 2 * ay + 2 * u * (1 - u) * cy + u * u * ey]); } };
  q(5900, -4700, 60, -1700, 24, -900); /* (so far back up there that it never stands behind the third walk's table, which looked as if a stair of rock went on from it) */ q(24, -900, -6, -560, -34, -330); q(-34, -330, -92, -60, -52, 150); q(-52, 150, -34, 270, 30, 380); q(30, 380, 130, 900, 330, 2600); return L;
})();
export const outAt = (y: number): number => { let i = 1; while (i < curve.length - 1 && curve[i][1] < y) i++; const [ax, ay] = curve[i - 1], [bx, by] = curve[i]; return ax + ((bx - ax) * (y - ay)) / (by - ay || 1); };
/** [from, to, how far out] of each column that shows at the side */
const steps = (() => { const S: Array<readonly [number, number, number]> = []; for (let y = -4700, n = 0; y < 2600; n++) { const r = Math.abs(Math.sin(n * 91.7 + 3) * 9301.7) % 1, h = 40 + 62 * r, s = Math.abs(Math.sin(n * 47.3) * 7177.3) % 1; S.push([y, Math.min(2600, y + h), outAt(y + h / 2) + (s - 0.5) * 22]); y += h; } return S; })();
export interface Holes { /** the hole's half width and height now */ rx: number; ry: number; /** the smaller one, over it: where, and how far open (0..1.5) */ small?: { x: number; y: number; open: number }; /** the lump: where, and how it wobbles */ lump?: { x: number; y: number; q: number } }
export function paintMountain(g: G, m: { x: number; y: number }, v: { x: number; y: number; w: number; h: number }, o: Holes): void {
  const y0 = v.y - 60, y1 = v.y + v.h + 60, x1 = v.x + v.w + 60, S = steps.filter(([a, b]) => m.y + b > y0 && m.y + a < y1); if (!S.length || Math.min(...S.map((s) => m.x + s[2])) > x1) return;
  const pts: Array<[number, number]> = []; for (const [a, b, x] of S) { const c = 6; pts.push([m.x + x + c, m.y + a], [m.x + x, m.y + a + c + 3], [m.x + x, m.y + b - c], [m.x + x + c * 0.8, m.y + b]); }
  const top = pts[0][1], low = pts[pts.length - 1][1], left = Math.max(v.x - 60, Math.min(...pts.map((q) => q[0])));
  g.save(); g.beginPath(); g.moveTo(x1, top); for (const [x, y] of pts) g.lineTo(x, y); g.lineTo(x1, low); g.closePath(); g.save(); g.clip(); drawSoil(g, 9, left, x1, top, low, 0, 0, false); // (veins that glow, and crystals, from World 9's own rock: never on a hole)
  for (let k = Math.floor((top - m.y) / 270) - 1; k * 270 + m.y < low; k++) { const r = (n: number) => Math.abs(Math.sin(k * 37.7 + n) * 6421.3) % 1, vy = k * 270 + 60 * r(1); for (const [j, d] of [[0, 105], [1, 300], [2, 520]] as const) {
    const x = m.x + outAt(vy + 90) + d + 70 * r(2 + j), y = m.y + vy + 135 * (j % 2), on = (hx: number, hy: number, ry: number) => Math.abs(y + 95 - hy) < ry + 70 && Math.abs(x - hx) < 135; if (r(5 + j) < 0.25 || x - 100 > x1 || on(m.x + 14, m.y, 80) || (o.small && on(o.small.x, o.small.y, 50))) continue; drawVein(g, Math.floor(3 * r(8 + j)), x, y, r(11 + j) < 0.5); } }
  if (o.lump) { const { x, y, q } = o.lump; stamp(g, 'lump', x, y, 2 * q, 2 / q); }
  stamp(g, 'hole', m.x + 14, m.y, o.rx / 58, Math.max(0.16, o.ry / 80)); if (o.small) stamp(g, 'hole', o.small.x, o.small.y, (40 * Math.max(0.6, o.small.open)) / 58, Math.max(0.16, (50 * o.small.open) / 80));
  g.fillStyle = 'rgba(28,20,44,0.28)'; g.fillRect(left, top, x1 - left, low - top); g.restore();
  g.lineJoin = g.lineCap = 'round'; g.strokeStyle = 'rgba(214,176,170,0.34)'; g.lineWidth = 2.4; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x + 3.4, y) : g.moveTo(x + 3.4, y))); g.stroke();
  g.strokeStyle = '#1c1620'; g.lineWidth = 3.6; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.restore();
}
/** what the ledges stand on: pillars of the same basalt, solid (pillar.py), that rise out of banks of cloud so dense that no foot is seen (the lead, 12-29: a rock that stands does not float). Behind everything */
const FOOT = 470;
export function paintSpurs(g: G, v: { x: number; y: number; w: number; h: number }, ledges: ReadonlyArray<{ x: number; y: number; width: number; height: number }>, t: number): void {
  g.save(); g.translate(-v.x, -v.y); /* (this layer lies on the glass) */ const end = v.y + v.h + 4;
  for (const q of [...ledges].sort((a, b) => a.y - b.y)) {   // (the highest first: whose ledge lies lower stands nearer)
    if (q.height > 60 || q.y > end || q.y + q.height + FOOT + 160 < v.y || q.x > v.x + v.w + 200 || q.x + q.width < v.x - 200) continue; const n = Math.max(1, Math.round(q.width / 250)), w = (q.width - 12) / n, k = Math.max(0.46, w / 206), top = q.y + q.height - 8, foot = top + Math.max(FOOT, 432 * k);
    for (let i = 0; i < n; i++) {
      const b = (Math.round(q.x / 10) + i) % 2 ? '-b' : '', x = q.x + 6 + w * (i + 0.5); if (top + 430 * k > v.y) stamp(g, `spur${b}` as Name, x, top, k); for (let y = top + 429 * k; y < Math.min(end, foot - 20); y += 299 * k) if (y + 300 * k > v.y) { const [sx, sy, sw, sh, ax] = BENT_PAINT[`deep${b}` as Name], cut = Math.min(1, (foot - y) / (300 * k)); g.drawImage(im!, sx, sy, sw, sh * cut, x - ax * k, y, (sw / BENT_DOTS) * k, (sh / BENT_DOTS) * k * cut); }
      if (foot - 90 < end) stamp(g, (Math.round(q.x / 7) + i) % 2 ? 'bank1' : 'bank0', x + 7 * Math.sin(t * 0.21 + q.x), foot - 14, 2 * Math.max(0.72, k * 1.02));
    }
  } g.restore();
}
/** who sleeps here: 9-6's family in his coats, from `x0` to `x1`, the back `h` over `y`, where he stands. At full length (long.py) each is painted by itself, by the lengths the level has; a short one is rolled together */
const LONG = [['long-190', 190, 84], ['long-225', 225, 78], ['long-326', 326, 87]] as const;
export function paintSleeper(g: G, x0: number, x1: number, y: number, h: number, t: number, press = 0): void {
  const w = x1 - x0, [sx, sy, sw, sh, ax, ay] = BENT_PAINT.asleep, D = BENT_DOTS, ky = h / 98, side = 78, kx = Math.min(1.15, Math.max(0.62, h / 74)), ends = Math.min(w / 2, 52 * kx), from = ax - 88, to = ax + 88, hk = Math.min(1.02, Math.max(0.5, h / 80)), br = 0.6 * Math.sin(t * 1.4 + x0);
  if (w > 120) {   // (the pillow, 144 by 38, has the longest one's proportions)
    const [n, W, H] = w < 170 ? LONG[2] : LONG.reduce((a, b) => (Math.abs(b[1] - w) < Math.abs(a[1] - w) ? b : a)); drawShadeW9(g, (x0 + x1) / 2, y, w * 1.14, 0); g.save(); g.translate(x0, y); stamp(g, n, 0, 0, w / W, h / H);
    g.translate(w - 31 * hk, -41 * hk + 3 * press + br); g.rotate(0.03 + 0.02 * Math.sin(t * 0.9)); stamp(g, 'head', 0, 0, hk); g.restore(); return;
  }
  drawShadeW9(g, (x0 + x1) / 2, y, w * 1.14, 0); g.save(); g.translate(x0, y);
  const cut = (u0: number, u1: number, X0: number, X1: number) => g.drawImage(im!, sx + u0 * D, sy, (u1 - u0) * D, sh, X0, -ay * ky, X1 - X0, (sh / D) * ky), e = ends / kx;
  // (the tail and the haunch; the back; the shoulder)
  cut(0, from + e, -from * kx, ends); cut(from + e, to - e, ends - 0.4, w - ends + 0.4); cut(to - e, sw / D, w - ends, w + (sw / D - to) * kx); void side;
  g.translate(w - 34 * hk, -34 * hk + 3 * press + br); g.rotate(0.03 + 0.02 * Math.sin(t * 0.9)); stamp(g, 'head', 0, 0, hk); g.restore();
}
/** a sleeper's paw that comes up from x0, y0 and holds on to the trunk at x1, y1 */
export function paintPaw(g: G, x0: number, y0: number, x1: number, y1: number): void {
  g.save(); g.lineCap = g.lineJoin = 'round'; const arm = () => { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 - 14, y1 - 8, x1, y1); g.stroke(); };
  g.strokeStyle = '#1c1620'; g.lineWidth = 21; arm(); g.strokeStyle = '#7c5432'; g.lineWidth = 15; arm(); g.strokeStyle = '#b98f60'; g.lineWidth = 14; g.beginPath(); g.moveTo(x1 - 7, y1 - 1); g.lineTo(x1, y1); g.stroke();
  g.strokeStyle = '#1c1620'; g.lineWidth = 2; for (const d of [-4, 1]) { g.beginPath(); g.moveTo(x1 + 7, y1 + d); g.lineTo(x1 + 1, y1 + d); g.stroke(); } g.restore();
}
/** a long terrace: the crust of ash on a shelf of columns broken off underneath (its spurs stand behind it) */
const under = new Map<string, ReturnType<typeof brokenColumns>>();
function terrace(g: G, v: { x: number; w: number }, q: { x: number; y: number; width: number }): void {
  const x0 = q.x + 5, x1 = q.x + q.width - 5, id = `${q.x},${q.y}`; let s = under.get(id); if (!s) under.set(id, (s = brokenColumns(x0, x1, (x) => q.y + 104 + 13 * Math.sin(x / 130) - 46 * Math.max(0, 1 - Math.min(x - x0, x1 - x) / 90) ** 2)));
  const a = Math.max(x0, v.x - 80), b = Math.min(x1, v.x + v.w + 80), L = s.line.filter(([x]) => x > a - 70 && x < b + 70); if (L.length < 2) return; const l = L[0][0], r = L[L.length - 1][0];
  g.save(); g.beginPath(); g.moveTo(l, q.y + 5); for (const [x, y] of L) g.lineTo(x, y); g.lineTo(r, q.y + 5); g.closePath(); g.save(); g.clip(); drawSoilCut(g, 9, l, r, q.y, q.y + 130); g.fillStyle = 'rgba(28,20,44,0.26)'; g.fillRect(l, q.y, r - l, 130); g.restore();
  g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#16121a'; g.lineWidth = 3; g.beginPath(); g.moveTo(l, q.y + 8); for (const [x, y] of L) g.lineTo(x, y); g.lineTo(r, q.y + 8); g.stroke(); g.lineWidth = 2; g.beginPath(); for (const c of s.seams) if (c.x > a && c.x < b) { g.moveTo(c.x, c.y); g.lineTo(c.x + 1, c.y - c.up * 0.7); } g.stroke();
  g.beginPath(); g.rect(x0 - 3, q.y - 60, x1 - x0 + 6, 160); g.clip(); drawLip(g, 9, x0 - 3, x1 + 3, q.y, { x0: v.x, x1: v.x + v.w }); g.restore();
}
/** from here on (px) a block of the walks is a step of stone; before it, at the mountain's foot, whoever sleeps there is one, and draws himself */
export const TERRACES = 2200;
/** the steps on the two long terraces (bentTreeHarness.ts bentPaintLayout: `kit` blocks, this draws them) */
export function paintSteps(g: G, v: { x: number; y: number; w: number; h: number }, blocks: ReadonlyArray<{ x: number; y: number; width: number; height: number; art?: string }>, /** who sleeps on the walks: each is his own step */ beds: ReadonlyArray<{ x0: number; x1: number }> = []): void {
  for (const q of blocks) if (q.art === 'kit' && q.width > 700 && q.x < v.x + v.w + 20 && q.x + q.width > v.x - 20 && q.y < v.y + v.h && q.y + 140 > v.y) terrace(g, v, q);
  for (const q of blocks) if (q.art === 'kit' && q.width < 700 && q.x > TERRACES && !beds.some((z) => Math.abs(z.x0 - q.x) < 2 && Math.abs(z.x1 - q.x - q.width) < 2) && q.x < v.x + v.w + 20 && q.x + q.width > v.x - 20 && q.y < v.y + v.h && q.y + q.height > v.y) { const high = q.height > 120; stamp(g, high ? 'step-high' : 'step', q.x + q.width / 2, q.y + q.height, q.width / (high ? 192 : 208), q.height / (high ? 168 : 84)); }
}

// ---- the smoke (reference/art/w9-bent/smoke.py): the one somebody up here dreams of is he himself, blown out of puffs
/** the one of smoke, his feet (sitting: the middle of the seat's top) at x, y, looking `way` */
export function paintSmoke(g: G, n: 'sit' | 'sit-shut' | 'turn' | 'stand' | 'offer' | 'push' | 'duck' | 'fly' | 'run', x: number, y: number, way: 1 | -1, t = 0): void {
  g.save(); g.translate(x, y); g.scale(way, 1); stamp(g, n === 'run' ? (`sm-run${((Math.floor(t * 14) % 8) + 8) % 8}` as Name) : (`sm-${n}` as Name), 0, 0); g.restore();
}
/** a thing of smoke: a chair, the big one, the table (its top's middle), a cup */
export const paintSmokeThing = (g: G, n: 'chair' | 'big' | 'table' | 'cup', x: number, y: number, k = 1, way: 1 | -1 = 1): void => { g.save(); g.translate(x, y); g.scale(way, 1); stamp(g, `sm-${n}`, 0, 0, k); g.restore(); };
/** a tree of smoke, bent: the one that shows the pull */
export const paintSmokeTree = (g: G, r: { x: number; floor: number }, q: { x: number; y: number }, b: Bend): void => lay(g, 'sm-trunk', trunkLine(r, q, b, 13));
/** a puff: of the pale dust, or of soot; `r`: how large */
export const paintPuff = (g: G, soot: boolean, i: number, x: number, y: number, r: number): void => stamp(g, `sm-${soot ? 'soot' : 'puff'}${i % 3}` as Name, x, y, r / 17);
/** a bank of mist, `w` its half width */
export const paintMist = (g: G, i: number, x: number, y: number, w: number, ky: number): void => stamp(g, i % 2 ? 'sm-mist1' : 'sm-mist0', x, y, (2 * w) / 112, 2 * ky);
/** him, black with soot, his middle at 0, 0; and his eyes alone, in the dark */
export const paintSooty = (g: G, shut: boolean): void => stamp(g, shut ? 'sm-black-shut' : 'sm-black', 0, 40);
/** ash that drifts by while he flies far, a few flakes, each on its own way: the wide sky moves (the lead, 12-29) */
export function paintDrift(g: G, v: { x: number; y: number; w: number; h: number }, t: number, a: number): void {
  for (let i = 0; i < 22; i++) { const s = 0.5 + (i % 5) * 0.28, W = v.w + 60, H = v.h + 60, x = v.x - 30 + ((((i * 0.6180 * W - t * (38 + 30 * s) + v.x * -0.5 * s) % W) + W) % W), y = v.y - 30 + ((((i * 0.7549 * H + t * (13 + 11 * s) - v.y * 0.4 * s) % H) + H) % H); g.globalAlpha = a * (0.35 + 0.13 * (i % 4)); g.save(); g.translate(x, y + 7 * Math.sin(t * 1.3 + i)); g.rotate(t * (0.6 + 0.2 * (i % 3)) + i); g.fillStyle = i % 3 ? '#e8c9bd' : '#8d6a80'; g.fillRect(-2.6 * s - 1, -1.2 * s - 0.5, 5.2 * s + 2, 2.4 * s + 1); g.restore(); } g.globalAlpha = 1;
}
export const paintEyes = (g: G, shut: boolean, k = 1): void => stamp(g, shut ? 'sm-eyes-shut' : 'sm-eyes', 0, 0, k);
/** a light, `r` its reach; and a spark of it */
export const paintLight = (g: G, x: number, y: number, r: number): void => stamp(g, 'sm-light', x, y, (2 * r) / 66);
/** THE WHOLE DAY FROM UP HERE (day.py): he himself in the six places he came through, the last first, each small in a cloud of the haze; puffs of smoke rise from one to the next, and up to him. `at`: where each lies, and how large */
export function paintDay(g: G, t: number, a: number, at: ReadonlyArray<readonly [number, number, number]>): void {
  let px = 0, py = -20;
  at.forEach(([x, y, s], i) => {
    const d = Math.hypot(x - px, y - py), n = Math.max(3, Math.round(d / 46)); for (let k = 1; k < n; k++) { const u = k / n, w = Math.sin(Math.PI * u) * 26 * (i % 2 ? 1 : -1); g.globalAlpha = 0.85 * a; paintPuff(g, false, k + i, px + (x - px) * u + ((py - y) / d) * w, py + (y - py) * u + ((x - px) / d) * w + 3 * Math.sin(t * 1.6 - k), 9 + 7 * u); } px = x; py = y;
  });
  at.forEach(([x, y, s], i) => { g.globalAlpha = a; stamp(g, `day-${6 - i}` as Name, x, y + 5 * Math.sin(t * 0.9 + i * 1.7), s * (BENT_DOTS / 1.7) * (1 + 0.008 * Math.sin(t * 1.3 + i))); }); g.globalAlpha = a;
}
/** the air of the hour over everything that is near, while he looks: from the night above to the last red, and the haze under it. `y`: where he is */
export function paintDuskAir(g: G, v: { x: number; y: number; w: number; h: number }, y: number, a: number, t: number): void {
  const s = g.createLinearGradient(0, y - 900, 0, y + 1300); for (const [u, c] of [[0, '#3f3050'], [0.2, '#5e3f60'], [0.38, '#a8626a'], [0.46, '#d08068'], [0.54, '#a9646c'], [0.7, '#6b4562'], [1, '#3a2740']] as const) s.addColorStop(u, c);
  g.save(); g.globalAlpha = Math.min(1, a * 1.02); g.fillStyle = s; g.fillRect(v.x - 40, v.y - 40, v.w + 80, v.h + 80); g.globalAlpha = 0.34 * a; for (let i = 0; i < 9; i++) paintMist(g, i, v.x + ((i * 0.377 + t * 0.004 * (1 + (i % 3))) % 1.2 - 0.1) * v.w, y + 130 + i * 150, 300 + 40 * (i % 3), 2.6); g.restore();
}
/** the ledge he looks from: the air has covered the engine's own */
export function paintLedge(g: G, x0: number, x1: number, y: number): void { const k = ((x1 - x0) * 1.165) / (BENT_PAINT['day-slab'][2] / BENT_DOTS); stamp(g, 'day-slab', (x0 + x1) / 2, y - 13, k); }
/** the light in the last hole, in its own broken shape; `rx`, `ry`: as wide and high as it is now (paintMountain) */
export const paintLit = (g: G, x: number, y: number, rx: number, ry: number): void => stamp(g, 'sm-lit', x, y, rx / 58, ry / 80);
export const paintSpark = (g: G, x: number, y: number, r: number): void => stamp(g, 'sm-spark', x, y, r / 5.3);
