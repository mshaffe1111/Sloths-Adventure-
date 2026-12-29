/**
 * knotPaint — THE KNOT IN PAINT (1-10; ENG-W6LIGHTS, 12-29): the same picture as knotArt.ts makes in gray, out of his own faces and skin (knotSheet.ts, reference/art/w1-knot/make.py). A very long, very silly hose with
 * feelings: his skin is laid along his line, long pieces where it is straight and short ones in the bends; his belly is always the under side; he is fuller in the middle and thinner behind his head; the collar sits where
 * body and head meet. Till the sheet is there each of these answers false, and he is gray. Names no stage
 */
import { trackAtlas } from './atlasLoader.ts';
import type { Pt } from './knot.ts';
import type { KnotView } from './knotRounds.ts';
import { KNOT_PX, KNOT_SHEET, type KnotPiece } from './knotSheet.ts';

type C2 = CanvasRenderingContext2D; type Face = 'calm' | 'looks' | 'bliss' | 'angry' | 'strikes' | 'dazed' | 'tired';
/** how thick: in his middle, at either end, and in his collar */ const FULL = 32, THIN = 23, NECK = 40, LINE = '#1d1210', GREEN = '#468a6d', /** how round he bends; where he is walked on he keeps closer to the way */ ROUND = 72, TAUT = 34, SKINS = 6;
let sheet: HTMLImageElement | null = null, ready = false;
export function warmKnot(): void { if (typeof Image === 'undefined' || sheet) return; const img = (sheet = new Image()); trackAtlas(img, new URL('../assets/enemies/knot.webp', import.meta.url).href, () => { ready = true; }, () => { sheet = null; }, () => { sheet = null; ready = false; }); }
const P = KNOT_SHEET as Record<string, KnotPiece>;
/** his line with its corners rounded to arcs: points close together in a bend, far apart where it is straight */
export function smoothed(pts: readonly Pt[], R: number | ((i: number) => number) = ROUND): Pt[] {
  const out: Pt[] = [pts[0]]; for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1], q = pts[i], b = pts[i + 1], la = Math.hypot(q.x - a.x, q.y - a.y), lb = Math.hypot(b.x - q.x, b.y - q.y), r = Math.min(typeof R === 'number' ? R : R(i), la / 2, lb / 2); if (r < 1) { out.push(q); continue; }
    // (a cubic whose handles make very nearly a true arc)
    const ux = (a.x - q.x) / la, uy = (a.y - q.y) / la, vx = (b.x - q.x) / lb, vy = (b.y - q.y) / lb, turn = Math.PI - Math.acos(Math.max(-1, Math.min(1, ux * vx + uy * vy))), k = 1 - Math.min(1, (4 / 3) * Math.tan(turn / 4) / Math.max(0.01, Math.tan(turn / 2))), n = Math.max(1, Math.ceil(turn / 0.17));
    for (let j = 0; j <= n; j++) { const u = j / n, w = 1 - u, A = w ** 3 * r + 3 * w * w * u * r * k, B = u ** 3 * r + 3 * w * u * u * r * k; out.push({ x: q.x + ux * A + vx * B, y: q.y + uy * A + vy * B }); }
  }
  out.push(pts.at(-1)!); return out;
}
interface Bit { x: number; y: number; r: number; len: number; w: number }
/** his skin along a line. In lengths of a hand's breadth, each with its shade and its outline under it: where he lies over himself, the upper one keeps its line and the lower one is in its shade */
function hose(c: C2, line: readonly Pt[], o: { neck?: boolean; from?: number; wide?: number; ring?: true } = {}) {
  const tile = P.skin0.w / KNOT_PX; let u = o.from ?? 0, all = 0; for (let i = 1; i < line.length; i++) all += Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y);
  const wide = (at: number) => { const end = all - at, f = Math.max(0, Math.min(1, at / all)), w = o.wide ?? THIN + (FULL - THIN) * Math.sin(Math.PI * Math.min(1, f * 1.04)) ** 0.7; return o.neck && end < 34 ? w + (NECK - w) * (1 - end / 34) ** 1.3 : w; };
  const bits: Bit[] = []; let gone = 0;
  for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], len = Math.hypot(b.x - a.x, b.y - a.y), r = Math.atan2(b.y - a.y, b.x - a.x); for (let d = 0; d < len - 0.01; ) { const end = all - gone, part = Math.min(len - d, o.neck && end < 40 ? 5 : o.neck ? Math.max(5, Math.min(46, end - 38)) : 46); bits.push({ x: a.x + Math.cos(r) * d, y: a.y + Math.sin(r) * d, r, len: part, w: wide(gone + part / 2) }); d += part; gone += part; } }
  c.lineJoin = 'round'; c.lineCap = 'butt';
  const path = (a: number, z: number, over: number, dy: number) => { c.beginPath(); c.moveTo(bits[a].x, bits[a].y + dy); for (let q = a; q < z; q++) { const b = bits[q], on = b.len + (q === z - 1 ? over : 0); c.lineTo(b.x + Math.cos(b.r) * on, b.y + Math.sin(b.r) * on + dy); } };
  for (let i = 0; i < bits.length; ) {
    // (a length of him; his neck is one, however it widens, and a ring is one)
    let k = i, n = 0, left = 0; for (let q = i; q < bits.length; q++) left += bits[q].len; while (k < bits.length && (o.ring || n < 110 || left - n < 90)) n += bits[k++].len;
    if (n > 24) { path(i, k, 0, 5); c.strokeStyle = 'rgba(18, 16, 24, .3)'; c.lineWidth = bits[(i + k) >> 1].w + 2; c.stroke(); }
    for (let a = i; a < k; ) { let z = a; while (z < k && Math.abs(bits[z].w - bits[a].w) < 1.2) z++; const w = (bits[a].w + bits[z - 1].w) / 2; path(a, z, z === bits.length ? 0 : 1.6, 0); c.lineWidth = w; c.strokeStyle = LINE; c.stroke(); /* (his own green under his skin: in the hardest bends the skin leaves a gap) */ c.lineWidth = w - 4.4; c.strokeStyle = GREEN; c.stroke(); a = z; }
    for (let q = i; q < k; q++) {
      // (level, he shows his belly below; hanging, none of it)
      const b = bits[q], cos = Math.cos(b.r), e = b.len < 6 ? 3 : 2, s = P[`skin${Math.round(Math.min(1, Math.abs(cos) * 1.12) * SKINS)}`]; c.save(); c.translate(b.x, b.y); c.rotate(b.r); if (cos < 0) c.scale(1, -1);
      for (let d = 0; d < b.len - 0.01; ) { const at = (u + d) % tile, part = Math.min(b.len - d, tile - at), more = Math.min(part + (b.len < 20 ? 1.4 : 0.5), tile - at); c.drawImage(sheet!, s.x + at * KNOT_PX, s.y, more * KNOT_PX, s.h, d - 0.3, -b.w / 2 + e, more + 0.3, b.w - 2 * e); d += part; } c.restore(); u += b.len;
    }
    i = k;
  }
}
const faceOf = (v: KnotView, t: number): Face => { switch (v.head) { case 'rears': return 'angry'; case 'strikes': return 'strikes'; case 'gk': return 'dazed'; case 'looks': return 'looks'; case 'bliss': return 'bliss'; case 'bleh': case 'sorry': return 'tired'; case 'itches': return Math.sin(t * 9) > 0.2 ? 'bliss' : 'looks'; default: return 'calm'; } };
interface Pose { face: Face; at: Pt; way: Pt; f: 1 | -1; tilt: number }
/** how he holds his head: its neck comes in at `at`, from `way`; `f` he looks that way; tilted a little after the way he comes */
function pose(v: KnotView, t: number): Pose {
  const w = v.pts, h = w.at(-1)!, f = v.at.x < h.x ? -1 : 1, face = faceOf(v, t), p = P[face], from = w.length > 2 ? w[w.length - 2] : w[0], up = v.head === 'rears' ? Math.min(1, v.since / 0.3) : 0, wag = up ? Math.sin(t * 40) * 1.4 : 0;
  const own = Math.atan2(p.dy!, p.dx! * f), come = Math.atan2(h.y - from.y, h.x - from.x); let off = come - own; off -= Math.round(off / (2 * Math.PI)) * 2 * Math.PI;
  const nod = v.head === 'looks' ? 0.07 * Math.sin(t * 2.4) : v.head === 'itches' ? 0.12 * Math.sin(t * 22) : v.head === 'bliss' ? 0.06 * Math.sin(t * 5) : v.head === 'sorry' ? 0.16 * f : v.head === 'bleh' ? 0.08 * Math.sin(t * 14) : 0, tilt = (Math.abs(off) < 2.3 ? Math.max(-0.4, Math.min(0.4, off * 0.4)) : 0) + nod;
  const C = Math.cos(tilt), S = Math.sin(tilt), gx = (((p.fx! - p.ax!) / KNOT_PX) * f), gy = (p.fy! - p.ay!) / KNOT_PX, a = own + tilt;
  return { face, f, tilt, way: { x: Math.cos(a), y: Math.sin(a) }, at: { x: h.x - (gx * C - gy * S) - f * 12 * up + wag, y: h.y - (gx * S + gy * C) - 24 * up - 3 } };
}
/** his line, and at its end his neck: one bow from the way he comes into the way he holds his head, never tighter than he is thick */
function necked(v: KnotView, q: Pose): Pt[] {
  const pts = v.pts.slice(0, -1), far = (p: Pt) => Math.hypot(p.x - q.at.x, p.y - q.at.y); while (pts.length > 2 && far(pts.at(-1)!) < 40) pts.pop();
  const l = pts.at(-1)!, d = Math.max(1, far(l)), away = d > 96, s = away ? { x: q.at.x + ((l.x - q.at.x) * 88) / d, y: q.at.y + ((l.y - q.at.y) * 88) / d } : l, b = away ? l : pts.at(-2) ?? { x: l.x - 1, y: l.y }, m = Math.max(1, Math.hypot(s.x - b.x, s.y - b.y)), e = { x: (s.x - b.x) / m, y: (s.y - b.y) / m }, back = e.x * q.way.x + e.y * q.way.y < 0, H = back ? 58 : Math.min(42, d * 0.45), line = smoothed(away ? [...pts, s] : pts, (i) => (v.bears && i < 4 ? TAUT : ROUND));
  const p1 = { x: s.x + e.x * H, y: s.y + e.y * H }, p2 = { x: q.at.x - q.way.x * H, y: q.at.y - q.way.y * H }; for (let i = 1; i <= 16; i++) { const u = i / 16, w = 1 - u; line.push({ x: w ** 3 * s.x + 3 * w * w * u * p1.x + 3 * w * u * u * p2.x + u ** 3 * q.at.x, y: w ** 3 * s.y + 3 * w * w * u * p1.y + 3 * w * u * u * p2.y + u ** 3 * q.at.y }); } return line;
}
function collar(c: C2, q: Pose, half: 'far' | 'near') { const p = P[half], k = (P[q.face].wide! * 1.02) / 44; c.save(); c.translate(q.at.x + q.way.x, q.at.y + q.way.y); c.rotate(Math.atan2(q.way.y, q.way.x) + Math.PI / 2); c.scale(k, k * 0.9); c.drawImage(sheet!, p.x, p.y, p.w, p.h, -p.w / KNOT_PX / 2, -p.h / KNOT_PX / 2, p.w / KNOT_PX, p.h / KNOT_PX); c.restore(); }
export function paintBody(c: C2, v: KnotView, t: number): boolean {
  if (!ready || !sheet) return false; const q = pose(v, t), h = v.hole; c.save(); collar(c, q, 'far'); hose(c, necked(v, q), { neck: true });
  // (out of the dark of his hollow)
  const g = c.createRadialGradient(h.x, h.y, 4, h.x, h.y, 34); g.addColorStop(0, 'rgba(34, 24, 18, 1)'); g.addColorStop(0.45, 'rgba(34, 24, 18, .9)'); g.addColorStop(1, 'rgba(34, 24, 18, 0)'); c.fillStyle = g; c.beginPath(); c.ellipse(h.x - 4, h.y, 26, 34, 0, 0, 7); c.fill(); c.restore(); return true;
}
export function paintHead(c: C2, v: KnotView, t: number): boolean {
  if (!ready || !sheet) return false; const q = pose(v, t), p = P[q.face]; c.save(); c.translate(q.at.x, q.at.y); c.rotate(q.tilt); c.scale(q.f, 1); c.drawImage(sheet, p.x, p.y, p.w, p.h, -p.ax! / KNOT_PX, -p.ay! / KNOT_PX, p.w / KNOT_PX, p.h / KNOT_PX); c.restore(); collar(c, q, 'near'); return true;
}
const ring = (x: number, y: number, w: number, h: number, a0: number, a1: number, n: number): Pt[] => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (i / n) * (a1 - a0); return { x: x + w * Math.cos(a), y: y + h * Math.sin(a) }; });
/** his loop hangs across the way as a hoop: the far half behind Pokey, the near half before him */
export function paintLoop(c: C2, v: KnotView, near: boolean): boolean {
  if (!ready || !sheet) return false; const l = v.loop; if (!l) return true; c.save(); hose(c, ring(l.x, l.y, l.w, l.h, (near ? -0.5 : 0.5) * Math.PI - 0.05, (near ? 0.5 : 1.5) * Math.PI + 0.05, 26), { from: near ? 0 : 70, wide: 28, ring: true }); c.restore(); return true;
}
/** a small knot in him, on the bough */
export function paintTies(c: C2, v: KnotView): boolean { if (!ready || !sheet) return false; for (let i = 0; i < (v.ties ?? 0); i++) { c.save(); hose(c, ring(v.pts[1].x + 60 + 46 * i, v.pts[1].y - 6, 19, 14, 0, 2 * Math.PI, 22), { wide: 26, ring: true }); c.restore(); } return true; }
/** what of him is still in his hollow: lengths of him, one on the other */
export function paintCoil(c: C2, v: KnotView): boolean {
  if (!ready || !sheet) return false; const h = v.hole, rings = v.coil / 170; c.save(); for (let i = 0; i < rings; i++) { c.globalAlpha = Math.min(1, rings - i); hose(c, ring(h.x + 12, h.y + 34 - i * 15, 38 - i * 2, 9, Math.PI, 0, 14), { from: i * 47, wide: 22, ring: true }); } c.restore(); return true;
}

/** HIS HOME: World 1's trunk with the mossy hollow, grown as high as the picture; and the stumps. (x: his hollow's middle; the trunk goes into the ground) */
let wood: HTMLImageElement | null = null, woodReady = false, stump: HTMLImageElement | null = null, stumpReady = false;
export function warmGrove(): void {
  if (typeof Image === 'undefined') return;
  if (!wood) { const i = (wood = new Image()); trackAtlas(i, new URL('../assets/proto/props2-atlas.webp', import.meta.url).href, () => { woodReady = true; }, () => { wood = null; }, () => { wood = null; woodReady = false; }); }
  if (!stump) { const i = (stump = new Image()); trackAtlas(i, new URL('../assets/proto/props-atlas.webp', import.meta.url).href, () => { stumpReady = true; }, () => { stump = null; }, () => { stump = null; stumpReady = false; }); }
}
/** props2-atlas `hollow` and props-atlas `stump`, in sheet px; `at` the middle of its opening; `top` where one stands, `x0`..`x1` how wide it is up there */
const TREE = { x: 203, y: 0, w: 201, h: 418, at: { x: 97, y: 222 }, k: 0.8 }, STUMP = { x: 0, y: 647, w: 477, h: 380, top: 62, foot: 372, x0: 92, x1: 372 };
export function paintTree(c: C2, hole: Pt, floor: number, up: number): boolean {
  if (!woodReady || !wood) return false; const T = TREE, k = T.k, x = hole.x - T.at.x * k, y = hole.y - T.at.y * k, w = T.w * k; c.save(); c.beginPath(); c.rect(x - 10, up - 10, w + 20, floor + 4 - up); c.clip();
  // (over the hollow and under it the plain wood goes on, turned over at every joint so that it meets itself)
  const seg = 96, h = seg * k; for (let i = 0, t = y + 14 * k; t > up; i++, t -= h) { c.save(); c.translate(0, t); if (i % 2 === 0) c.scale(1, -1); c.drawImage(wood, T.x, T.y + 14, T.w, seg, x, i % 2 === 0 ? 0 : -h, w, h + 0.6); c.restore(); }
  const low = 60, g = low * k; for (let i = 0, t = y + (T.h - 34) * k; t < floor; i++, t += g) { c.save(); c.translate(0, t); if (i % 2 === 0) c.scale(1, -1); c.drawImage(wood, T.x, T.y + T.h - 34 - low, T.w, low, x, i % 2 === 0 ? -g : 0, w, g + 0.6); c.restore(); }
  c.drawImage(wood, T.x, T.y + 14, T.w, T.h - 48, x, y + 14 * k, w, (T.h - 48) * k); c.restore(); return true;
}
export function paintStump(c: C2, x0: number, x1: number, up: number, floor: number): boolean {
  if (!stumpReady || !stump) return false; const U = STUMP, kx = (x1 - x0 + 14) / (U.x1 - U.x0), ky = (up + 4) / (U.foot - U.top); c.drawImage(stump, U.x, U.y, U.w, U.h, x0 - 7 - U.x0 * kx, floor + 4 - U.foot * ky, U.w * kx, U.h * ky); return true;
}
