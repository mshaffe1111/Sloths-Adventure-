/**
 * knotPaint — THE KNOT IN PAINT (1-10; ENG-W6LIGHTS, 12-29): the same picture as knotArt.ts makes in gray, out of his own faces and skin (knotSheet.ts, reference/art/w1-knot/make.py). A very long hose with feelings:
 * his skin is laid along his line, long pieces where it is straight and short ones in the bends; the collar sits where hose and head meet. Till the sheet is there each of these answers false, and he is gray. Names no stage
 */
import { trackAtlas } from './atlasLoader.ts';
import type { Pt } from './knot.ts';
import type { KnotView } from './knotRounds.ts';
import { KNOT_PX, KNOT_SHEET, type KnotPiece } from './knotSheet.ts';

type C2 = CanvasRenderingContext2D; type Face = 'calm' | 'looks' | 'bliss' | 'angry' | 'strikes' | 'dazed' | 'tired';
/** as thick as he is painted; and at his collar */ const WIDE = 27, NECK = 37, LINE = '#1d1210', GREEN = '#468a6d', /** how round his bends are */ ROUND = 26;
let sheet: HTMLImageElement | null = null, ready = false;
export function warmKnot(): void { if (typeof Image === 'undefined' || sheet) return; const img = (sheet = new Image()); trackAtlas(img, new URL('../assets/enemies/knot.webp', import.meta.url).href, () => { ready = true; }, () => { sheet = null; }, () => { sheet = null; ready = false; }); }
const P = KNOT_SHEET as Record<string, KnotPiece>;
/** his line with its corners rounded: points close together in a bend, far apart where it is straight */
export function smoothed(pts: readonly Pt[], R = ROUND): Pt[] {
  const out: Pt[] = [pts[0]]; for (let i = 1; i < pts.length - 1; i++) { const a = pts[i - 1], q = pts[i], b = pts[i + 1], la = Math.hypot(q.x - a.x, q.y - a.y), lb = Math.hypot(b.x - q.x, b.y - q.y), r = Math.min(R, la / 2, lb / 2); if (r < 1) { out.push(q); continue; } const s = { x: q.x + ((a.x - q.x) * r) / la, y: q.y + ((a.y - q.y) * r) / la }, e = { x: q.x + ((b.x - q.x) * r) / lb, y: q.y + ((b.y - q.y) * r) / lb }, turn = Math.abs(Math.atan2((q.x - a.x) * (b.y - q.y) - (q.y - a.y) * (b.x - q.x), (q.x - a.x) * (b.x - q.x) + (q.y - a.y) * (b.y - q.y))), n = Math.max(1, Math.ceil(turn / 0.22)); for (let k = 0; k <= n; k++) { const u = k / n; out.push({ x: (1 - u) ** 2 * s.x + 2 * u * (1 - u) * q.x + u * u * e.x, y: (1 - u) ** 2 * s.y + 2 * u * (1 - u) * q.y + u * u * e.y }); } }
  out.push(pts.at(-1)!); return out;
}
/** his skin along a line, `wide` at each place of it. In lengths of a hand's breadth, each with its outline under it: where he lies over himself, the upper one keeps its line */
function hose(c: C2, line: readonly Pt[], o: { neck?: boolean; from?: number; wide?: number; ring?: true } = {}) {
  const s = P.skin, tile = s.w / KNOT_PX, base = o.wide ?? WIDE; let u = o.from ?? 0, all = 0; for (let i = 1; i < line.length; i++) all += Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y);
  // (cut into bits: short in a bend, long where it is straight; shorter where it widens to his collar)
  const bits: Array<{ x: number; y: number; r: number; len: number; w: number }> = []; let gone = 0;
  for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], len = Math.hypot(b.x - a.x, b.y - a.y), r = Math.atan2(b.y - a.y, b.x - a.x); for (let d = 0; d < len - 0.01; ) { const end = all - gone, near = o.neck && end < 56, part = Math.min(len - d, near ? 5 : o.neck ? Math.max(5, end - 52) : 60, 60); bits.push({ x: a.x + Math.cos(r) * d, y: a.y + Math.sin(r) * d, r, len: part, w: near ? base + (NECK - base) * Math.max(0, 1 - end / 30) : base }); d += part; gone += part; } }
  c.lineJoin = 'round'; c.lineCap = 'butt'; c.strokeStyle = LINE;
  for (let i = 0; i < bits.length; ) {
    // (a length of him; his neck is one, however it widens, and a ring is one)
    let k = i, n = 0, left = 0; for (let q = i; q < bits.length; q++) left += bits[q].len; while (k < bits.length && (o.ring || n < 110 || left - n < 75)) n += bits[k++].len;
    for (let a = i; a < k; ) { let z = a; c.beginPath(); c.moveTo(bits[a].x, bits[a].y); while (z < k && Math.abs(bits[z].w - bits[a].w) < 1.6) { const q = bits[z++], on = q.len + (z === k && k === bits.length ? 0 : 1.6); /* (a little into the next one: or a bend shows a nick) */ c.lineTo(q.x + Math.cos(q.r) * on, q.y + Math.sin(q.r) * on); } c.lineWidth = bits[z - 1].w; c.stroke(); /* (his own green under his skin: in the hardest bends the skin leaves a gap) */ c.lineWidth = bits[z - 1].w - 4.4; c.strokeStyle = GREEN; c.stroke(); c.strokeStyle = LINE; a = z; }
    for (let q = i; q < k; q++) { const b = bits[q]; c.save(); c.translate(b.x, b.y); c.rotate(b.r); for (let d = 0; d < b.len - 0.01; ) { const at = (u + d) % tile, part = Math.min(b.len - d, tile - at), more = Math.min(part + (b.len < 20 ? 1.4 : 0.5), tile - at); c.drawImage(sheet!, s.x + at * KNOT_PX, s.y, more * KNOT_PX, s.h, d - 0.3, -b.w / 2 + 2.2, more + 0.3, b.w - 4.4); d += part; } c.restore(); u += b.len; }
    i = k;
  }
}
const faceOf = (v: KnotView, t: number): Face => { switch (v.head) { case 'rears': return 'angry'; case 'strikes': return 'strikes'; case 'gk': return 'dazed'; case 'looks': return 'looks'; case 'bliss': return 'bliss'; case 'bleh': case 'sorry': return 'tired'; case 'itches': return Math.sin(t * 9) > 0.2 ? 'bliss' : 'looks'; default: return 'calm'; } };
/** where his head stands: the frame's neck comes in at `at`, from `way`; `f` he looks that way */
function pose(v: KnotView, t: number): { face: Face; at: Pt; way: Pt; f: 1 | -1; lift: number } {
  const h = v.pts.at(-1)!, f = v.at.x < h.x ? -1 : 1, face = faceOf(v, t), up = v.head === 'rears' ? Math.min(1, v.since / 0.3) : 0, flat = face === 'dazed', wag = up ? Math.sin(t * 40) * 1.4 : 0;
  // (dazed he lies on his chin: his neck comes in level. Else from below, as one holds one's head)
  const w = v.pts, from = w.length > 2 ? w[w.length - 2] : w[0], m = Math.max(1, Math.hypot(h.x - from.x, h.y - from.y)), e = { x: (h.x - from.x) / m, y: (h.y - from.y) / m };
  // (... unless he comes from above and goes that way anyhow: then he holds it more as he comes)
  const k = e.x * f > -0.3 && e.y > -0.2 ? 0.95 : 0, wx = 0.62 * f + e.x * k, wy = -0.78 + e.y * k, n = Math.max(0.2, Math.hypot(wx, wy)), way = flat ? { x: f, y: 0 } : { x: wx / n, y: wy / n }, at = flat ? { x: h.x - 24 * f, y: h.y } : { x: h.x - f * (24 + 16 * up) + wag, y: h.y + 16 - 26 * up }; return { face, at, way, f, lift: up };
}
/** his line, and at its end his neck: one bow from the way he comes into the way he holds his head, never tighter than he is thick (looking back over himself he folded like a fan) */
function necked(pts: Pt[], q: { at: Pt; way: Pt }): Pt[] {
  const far = (p: Pt) => Math.hypot(p.x - q.at.x, p.y - q.at.y); while (pts.length > 2 && far(pts.at(-1)!) < 34) pts.pop();
  const l = pts.at(-1)!, d = Math.max(1, far(l)), s = d > 92 ? { x: q.at.x + ((l.x - q.at.x) * 84) / d, y: q.at.y + ((l.y - q.at.y) * 84) / d } : l, b = d > 92 ? l : pts.at(-2) ?? { x: l.x - 1, y: l.y }, m = Math.max(1, Math.hypot(s.x - b.x, s.y - b.y)), e = { x: (s.x - b.x) / m, y: (s.y - b.y) / m }, back = e.x * q.way.x + e.y * q.way.y < 0, H = back ? 54 : Math.min(40, d * 0.45), line = smoothed(d > 92 ? [...pts, s] : pts);
  const p1 = { x: s.x + e.x * H, y: s.y + e.y * H }, p2 = { x: q.at.x - q.way.x * H, y: q.at.y - q.way.y * H }; for (let i = 1; i <= 16; i++) { const u = i / 16, w = 1 - u; line.push({ x: w ** 3 * s.x + 3 * w * w * u * p1.x + 3 * w * u * u * p2.x + u ** 3 * q.at.x, y: w ** 3 * s.y + 3 * w * w * u * p1.y + 3 * w * u * u * p2.y + u ** 3 * q.at.y }); } return line;
}
export function paintBody(c: C2, v: KnotView, t: number): boolean {
  if (!ready || !sheet) return false; const q = pose(v, t); c.save();
  collar(c, q, 'far'); hose(c, necked(v.pts.slice(0, -1), q), { neck: true });
  // (out of the dark of his hollow)
  const g = c.createRadialGradient(v.hole.x, v.hole.y, 4, v.hole.x, v.hole.y, 34); g.addColorStop(0, 'rgba(46, 46, 54, 1)'); g.addColorStop(0.45, 'rgba(46, 46, 54, .9)'); g.addColorStop(1, 'rgba(46, 46, 54, 0)'); c.fillStyle = g; c.beginPath(); c.ellipse(v.hole.x, v.hole.y, 38, 44, 0, 0, 7); c.fill(); c.restore(); return true;
}
function collar(c: C2, q: ReturnType<typeof pose>, half: 'far' | 'near') { const p = P[half]; c.save(); c.translate(q.at.x - q.way.x * 7, q.at.y - q.way.y * 7); c.rotate(Math.atan2(q.way.y, q.way.x) + Math.PI / 2); const w = p.w / KNOT_PX, h = p.h / KNOT_PX; c.scale(0.86, 0.86); c.drawImage(sheet!, p.x, p.y, p.w, p.h, -w / 2, -h / 2, w, h); c.restore(); }
export function paintHead(c: C2, v: KnotView, t: number): boolean {
  if (!ready || !sheet) return false; const q = pose(v, t), p = P[q.face], nod = v.head === 'looks' ? 0.09 * Math.sin(t * 2.4) : v.head === 'itches' ? 0.12 * Math.sin(t * 22) : v.head === 'bliss' ? 0.06 * Math.sin(t * 5) : v.head === 'sorry' ? 0.16 : v.head === 'bleh' ? 0.08 * Math.sin(t * 14) : 0; c.save(); c.translate(q.at.x, q.at.y); c.scale(q.f, 1); c.rotate(nod);
  const ax = p.ax!, ay = p.ay!; c.drawImage(sheet, p.x, p.y, p.w, p.h, -ax / KNOT_PX, -ay / KNOT_PX, p.w / KNOT_PX, p.h / KNOT_PX); c.restore(); collar(c, q, 'near'); return true;
}
/** his loop hangs across the way as a hoop: the far half behind Pokey, the near half before him */
export function paintLoop(c: C2, v: KnotView, near: boolean): boolean {
  if (!ready || !sheet) return false; const l = v.loop; if (!l) return true; const pts: Pt[] = []; for (let i = 0; i <= 26; i++) { const a = (near ? -0.5 : 0.5) * Math.PI + (i / 26) * Math.PI; pts.push({ x: l.x + l.w * Math.cos(a), y: l.y + l.h * Math.sin(a) }); } c.save(); hose(c, pts, { from: near ? 0 : 70, ring: true }); c.restore(); return true;
}
/** a small knot in him, on the bough */
export function paintTies(c: C2, v: KnotView): boolean { if (!ready || !sheet) return false; for (let i = 0; i < (v.ties ?? 0); i++) { const x = v.pts[1].x + 60 + 46 * i, y = v.pts[1].y - 6, pts: Pt[] = []; for (let k = 0; k <= 22; k++) { const a = (k / 22) * 2 * Math.PI; pts.push({ x: x + 19 * Math.cos(a), y: y + 14 * Math.sin(a) }); } c.save(); hose(c, pts, { ring: true }); c.restore(); } return true; }
/** what of him is still in his hollow: lengths of him, one on the other */
export function paintCoil(c: C2, v: KnotView): boolean {
  if (!ready || !sheet) return false; const h = v.hole, rings = v.coil / 170; c.save(); for (let i = 0; i < rings; i++) { const w = 38 - i * 2, y = h.y + 34 - i * 15, pts: Pt[] = []; for (let k = 0; k <= 14; k++) { const a = Math.PI - (k / 14) * Math.PI; pts.push({ x: h.x + 12 + w * Math.cos(a), y: y + 9 * Math.sin(a) }); } c.globalAlpha = Math.min(1, rings - i); hose(c, pts, { from: i * 47, wide: 21, ring: true }); } c.restore(); return true;
}
