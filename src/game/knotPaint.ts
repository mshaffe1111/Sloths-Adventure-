/**
 * knotPaint — THE KNOT IN PAINT (1-10; ENG-W6LIGHTS, 12-29): the same picture as knotArt.ts makes in gray, out of his own faces and skin (knotSheet.ts, reference/art/w1-knot/make.py). A very long, very silly hose with
 * feelings: his skin is laid along his line, long pieces where it is straight and short ones in the bends; his belly is always the under side; he is fuller in the middle and thinner behind his head; the collar sits where
 * body and head meet. Till the sheet is there each of these answers false, and he is gray. Names no stage
 */
import { trackAtlas } from './atlasLoader.ts';
import type { Pt } from './knot.ts';
import type { KnotView } from './knotRounds.ts';
import { KNOT_PX, KNOT_SHEET, type KnotPiece } from './knotSheet.ts';

type C2 = CanvasRenderingContext2D; type Face = 'calm' | 'looks' | 'bliss' | 'angry' | 'strikes' | 'dazed' | 'tired' | 'wince';
/** how thick: in his middle, at either end, and in his collar */ const FULL = 32, THIN = 23, NECK = { over: 104 } /* (behind his collar he is as thick as his neck, and thins over so much of him, ART-W6) */, LINE = '#1d1210', /** down the front of his collar */ STONE = 3.4, GREEN = '#468a6d', /** how round he bends; where he is walked on he keeps closer to the way */ ROUND = 72, TAUT = 34, SKINS = 6;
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
function hose(c: C2, line: readonly Pt[], o: { /** how wide his neck is, where his head begins */ neck?: number; from?: number; wide?: number; ring?: true; /** he breathes (s) */ breath?: number; /** he crosses himself by turns over and under */ weave?: boolean } = {}) {
  const tile = P.skin0.w / KNOT_PX; let all = 0; for (let i = 1; i < line.length; i++) all += Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y);
  const wide = (at: number) => { const end = all - at, f = Math.max(0, Math.min(1, at / all)), w = o.wide ?? THIN + (FULL - THIN) * Math.sin(Math.PI * Math.min(1, f * 1.04)) ** 0.7; const live = o.breath === undefined ? w : w * (1 + 0.045 * Math.sin(o.breath * 2.1 - at / 80)); if (!o.neck || end >= NECK.over) return live; const e = end / NECK.over; return live + (o.neck - live) * (1 - e * e * (3 - 2 * e)); };
  const bits: Bit[] = []; let gone = 0;
  for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], len = Math.hypot(b.x - a.x, b.y - a.y), r = Math.atan2(b.y - a.y, b.x - a.x); for (let d = 0; d < len - 0.01; ) { const end = all - gone, part = Math.min(len - d, o.neck && end < NECK.over ? 5 : o.neck ? Math.max(5, Math.min(46, end - NECK.over)) : 46); bits.push({ x: a.x + Math.cos(r) * d, y: a.y + Math.sin(r) * d, r, len: part, w: wide(gone + part / 2) }); d += part; gone += part; } }
  c.lineJoin = 'round'; c.lineCap = 'butt';
  const path = (a: number, z: number, over: number, dy: number) => { c.beginPath(); c.moveTo(bits[a].x, bits[a].y + dy); for (let q = a; q < z; q++) { const b = bits[q], on = b.len + (q === z - 1 ? over : 0); c.lineTo(b.x + Math.cos(b.r) * on, b.y + Math.sin(b.r) * on + dy); } };
  const from = o.from ?? 0, starts: number[] = []; { let x = from; for (const b of bits) { starts.push(x); x += b.len; } }
  /** one length of him, from bit i to bit k: its shade, its outline, his own green (in the hardest bends the skin leaves a gap), his skin */
  const lay = (i: number, k: number, last: boolean, /** laid once more, over himself: its own shade would lie across him */ more = false) => {
    let n = 0; for (let q = i; q < k; q++) n += bits[q].len; if (n > 24 && !more) { path(i, k, 0, 5); c.strokeStyle = 'rgba(18, 16, 24, .34)'; c.lineWidth = bits[(i + k) >> 1].w + 3; c.stroke(); }
    for (let a = i; a < k; ) { let z = a; while (z < k && Math.abs(bits[z].w - bits[a].w) < 1.2) z++; const w = (bits[a].w + bits[z - 1].w) / 2; path(a, z, last && z === k ? 0 : 1.6, 0); c.lineWidth = w; c.strokeStyle = LINE; c.stroke(); c.lineWidth = w - 4.4; c.strokeStyle = GREEN; c.stroke(); a = z; }
    for (let q = i; q < k; q++) {
      // (level, he shows his belly below; hanging, none of it)
      const b = bits[q], cos = Math.cos(b.r), e = b.len < 6 ? 3 : 2, /* (in a bend the outer side opens: so much longer is each length, and the next lies over it) */ gape = q + 1 < bits.length ? Math.min(14, Math.abs(Math.sin(bits[q + 1].r - b.r)) * b.w * 0.55) : 0, s = P[`skin${Math.round(Math.min(1, Math.abs(cos) * 1.12) * SKINS)}`]; c.save(); c.translate(b.x, b.y); c.rotate(b.r); if (cos < 0) c.scale(1, -1);
      for (let d = 0; d < b.len - 0.01; ) { const at = (starts[q] + d) % tile, part = Math.min(b.len - d, tile - at), more = Math.min(part + (b.len < 20 ? 1.4 : 0.8) + gape, tile - at); c.drawImage(sheet!, s.x + at * KNOT_PX, s.y, more * KNOT_PX, s.h, d - 0.3, -b.w / 2 + e, more + 0.3, b.w - 2 * e); d += part; } c.restore();
    }
    // (his two edges last, each one line from end to end: laid with the skin they jumped at every length of it and broke up in the bends, ART-W6. On the inside of a bend an edge that runs back over itself is left out, and where he doubles back so close that it would lie on his own skin it is not drawn)
    const within = (x: number, y: number, r: number) => { for (let q = i; q < k; q++) { const b = bits[q], C = Math.cos(b.r), S = Math.sin(b.r), u = Math.max(0, Math.min(b.len, (x - b.x) * C + (y - b.y) * S)); if (Math.hypot(x - b.x - C * u, y - b.y - S * u) < r) return true; } return false; };
    c.strokeStyle = LINE; c.lineWidth = 2.4; for (const m of [-1, 1]) { c.beginPath(); let px = 0, py = 0, on = false; for (let q = i; q <= k; q++) { const e = q === k, b = bits[e ? k - 1 : q], p = q > i ? bits[q - 1] : b, a = e ? b.r : Math.atan2(Math.sin(b.r) + Math.sin(p.r), Math.cos(b.r) + Math.cos(p.r)), h = (e ? b.w : (b.w + p.w) / 2) / 2 - 1.1, x = b.x + (e ? Math.cos(b.r) * b.len : 0) - Math.sin(a) * h * m, y = b.y + (e ? Math.sin(b.r) * b.len : 0) + Math.cos(a) * h * m; if (within(x, y, h - 2.6)) { on = false; continue; } if (!on) { c.moveTo(x, y); on = true; } else if ((x - px) * Math.cos(p.r) + (y - py) * Math.sin(p.r) < 0.2) continue; else c.lineTo(x, y); px = x; py = y; } c.stroke(); }
  };
  // (in lengths of a hand's breadth; his neck is one, however it widens, and a ring is one)
  for (let i = 0; i < bits.length; ) { let k = i, n = 0, left = 0; for (let q = i; q < bits.length; q++) left += bits[q].len; while (k < bits.length && (o.ring || n < 110 || left - n < 90)) n += bits[k++].len; lay(i, k, k === bits.length); i = k; }
  // (the knot: by turns over and under. What came later lies on top as it is; where the earlier one should be over, that bit of it is laid once more)
  if (o.weave) for (const [a, b] of crossings(bits).filter(([, , over]) => over)) { let i = a, k = a + 1, n = bits[a].len; const over = (bits[b].w + 8) / Math.max(0.45, Math.abs(Math.sin(bits[a].r - bits[b].r))); while (n < over && (i > 0 || k < bits.length)) { if (i > 0) n += bits[--i].len; if (k < bits.length) n += bits[k++].len; } lay(i, k, false, true); }
}
/** where he crosses himself: the earlier bit, the later one, and whether the earlier is to be over: along him it goes over, under, over */
export function crossings(bits: ReadonlyArray<{ x: number; y: number; r: number; len: number }>): Array<[number, number, boolean]> {
  const all: Array<[number, number, boolean]> = [], end = bits.map((b) => ({ x: b.x + Math.cos(b.r) * b.len, y: b.y + Math.sin(b.r) * b.len }));
  for (let i = 0; i < bits.length; i++) for (let j = i + 3; j < bits.length; j++) { const a = bits[i], b = end[i], p = bits[j], q = end[j], s = (u: { x: number; y: number }, v: { x: number; y: number }, w: { x: number; y: number }) => (v.x - u.x) * (w.y - u.y) - (v.y - u.y) * (w.x - u.x); if (s(a, b, p) * s(a, b, q) < 0 && s(p, q, a) * s(p, q, b) < 0) all.push([i, j, false]); }
  const visits = all.flatMap((x) => [[x[0], x] as const, [x[1], x] as const]).sort((m, n) => m[0] - n[0]), seen = new Set<unknown>(); visits.forEach(([at, x], k) => { if (at === x[0] && !seen.has(x)) { seen.add(x); x[2] = k % 2 === 0; } }); return all;
}
const faceOf = (v: KnotView, t: number): Face => { switch (v.head) { case 'winces': return 'wince'; case 'rears': return 'angry'; case 'strikes': return 'strikes'; case 'gk': return 'dazed'; case 'looks': return 'looks'; case 'bliss': return 'bliss'; case 'bleh': case 'sorry': return 'tired'; case 'itches': return Math.sin(t * 9) > 0.2 ? 'bliss' : 'looks'; default: return 'calm'; } };
interface Pose { face: Face; at: Pt; way: Pt; f: 1 | -1; tilt: number }
/** how he holds his head: its neck comes in at `at`, from `way`; `f` he looks that way; tilted a little after the way he comes */
function pose(v: KnotView, t: number): Pose {
  const w = v.pts, h = w.at(-1)!, f = v.at.x < h.x ? -1 : 1, face = faceOf(v, t), p = P[face], from = w.length > 2 ? w[w.length - 2] : w[0], up = v.head === 'rears' ? Math.min(1, v.since / 0.3) : 0, wag = up ? Math.sin(t * 40) * 1.4 : 0;
  const own = Math.atan2(p.dy!, p.dx! * f), come = Math.atan2(h.y - from.y, h.x - from.x); let off = come - own; off -= Math.round(off / (2 * Math.PI)) * 2 * Math.PI;
  const nod = v.head === 'looks' ? 0.07 * Math.sin(t * 2.4) : v.head === 'itches' ? 0.12 * Math.sin(t * 22) : v.head === 'bliss' ? 0.06 * Math.sin(t * 5) : v.head === 'sorry' ? 0.16 * f : v.head === 'bleh' ? 0.08 * Math.sin(t * 14) : 0, tilt = (Math.abs(off) < 2.3 ? Math.max(-0.4, Math.min(0.4, off * 0.4)) : 0) + nod;
  const C = Math.cos(tilt), S = Math.sin(tilt), gx = (((p.fx! - p.ax!) / KNOT_PX) * f), gy = (p.fy! - p.ay!) / KNOT_PX, a = own + tilt;
  return { face, f, tilt, way: { x: Math.cos(a), y: Math.sin(a) }, at: { x: h.x - (gx * C - gy * S) - f * 12 * up + wag, y: h.y - (gx * S + gy * C) - 24 * up - 3 } };
}
/** HE LIVES: every straight length of him sags a little between what holds it, and a slow wave runs along it, more when he lies still. Where he is walked on he keeps still (UpHim.bears) */
function alive(line: readonly Pt[], t: number, calm: number, held: number): Pt[] {
  const out: Pt[] = [line[0]]; let at = 0; for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], len = Math.hypot(b.x - a.x, b.y - a.y); if (len < 56) { out.push(b); at += len; continue; }
    const n = Math.ceil(len / 27), nx = -(b.y - a.y) / len, ny = (b.x - a.x) / len, still = b.x < held, sag = still ? 0 : Math.min(7, len / 34) * Math.abs(ny), amp = still ? 0.8 : calm;
    for (let k = 1; k <= n; k++) { const f = k / n, e = Math.sin(Math.PI * f), wave = amp * e * Math.sin((at + f * len) / 25 - t * 1.9); out.push(k === n ? b : { x: a.x + (b.x - a.x) * f + nx * wave, y: a.y + (b.y - a.y) * f + ny * wave + sag * e }); } at += len;
  } return out;
}
/** the shortest way from `s`, going `e`, to `z`, going `w`, that never turns closer than BOW: an arc, a straight, an arc. Of two as good he takes the one that hangs below his head */
const BOW = 31;
export function bowed(s: Pt, e: Pt, z: Pt, w: Pt, f: 1 | -1): Pt[] | null {
  const turn = 2 * Math.PI, span = (a: number, b: number, side: number) => { const d = ((b - a) * side) % turn; const v = d < 0 ? d + turn : d; return v > turn - 1e-3 ? 0 : v; }, a0 = Math.atan2(e.y, e.x), a1 = Math.atan2(w.y, w.x); let best: { long: number; way: Pt[] } | null = null;
  for (const m of [1, -1]) for (const n of [1, -1]) {
    // (m, n: 1 turns with the clock on the screen; the middles of the two arcs, and the straight that touches both)
    const A = { x: s.x - Math.sin(a0) * BOW * m, y: s.y + Math.cos(a0) * BOW * m }, B = { x: z.x - Math.sin(a1) * BOW * n, y: z.y + Math.cos(a1) * BOW * n }, D = Math.hypot(B.x - A.x, B.y - A.y), t = Math.atan2(B.y - A.y, B.x - A.x); if (m !== n && D < 2 * BOW) continue;
    const h = m === n ? t : t + m * Math.asin((2 * BOW) / D), straight = m === n ? D : Math.sqrt(D * D - 4 * BOW * BOW), u = span(a0, h, m), v = span(h, a1, n), long = (u + v) * BOW + straight + (n === -f ? 0 : 46); if (best && best.long <= long) continue;
    const way: Pt[] = [], arc = (C: Pt, from: number, by: number, side: number) => { const steps = Math.ceil(by / 0.17); for (let i = 1; i <= steps; i++) { const a = from + (side * by * i) / steps; way.push({ x: C.x + Math.sin(a) * BOW * side, y: C.y - Math.cos(a) * BOW * side }); } };
    arc(A, a0, u, m); const o = way.at(-1) ?? s, c = Math.ceil(straight / 9); for (let i = 1; i <= c; i++) way.push({ x: o.x + (Math.cos(h) * straight * i) / c, y: o.y + (Math.sin(h) * straight * i) / c }); arc(B, h, v, n); best = { long, way };
  }
  return best && best.long < Math.hypot(z.x - s.x, z.y - s.y) + 330 ? best.way : null;
}
/** his line, and at its end his neck: one bow from the way he comes into the way he holds his head, never tighter than he is thick */
function necked(v: KnotView, q: Pose, t: number): Pt[] {
  const w = v.pts, all = smoothed([...w.slice(0, -1), q.at], (i) => (v.bears && i < 5 ? TAUT : ROUND)), line = alive(all, t, v.head === 'gk' || v.head === 'looks' || v.head === 'bliss' ? 5 : 3.4, v.bears ? w[3].x + 1 : -Infinity);
  // (the last of it is his neck's)
  let cut = 0; const shorter = (need: number) => { while (line.length > 3 && cut < need) { const a = line[line.length - 2], b = line[line.length - 1]; cut += Math.hypot(b.x - a.x, b.y - a.y); line.pop(); } }, comes = () => { const s = line.at(-1)!, b = line[line.length - 2], m = Math.max(0.1, Math.hypot(s.x - b.x, s.y - b.y)); return { x: (s.x - b.x) / m, y: (s.y - b.y) / m }; };
  shorter(84); let e = comes(); const on = line.at(-1)!, back = !v.darts && (e.x * q.way.x + e.y * q.way.y < -0.2 || (q.at.x - on.x) * q.way.x + (q.at.y - on.y) * q.way.y < 0); if (back) { shorter(v.weave ? 96 : 150); e = comes(); } const s = line.at(-1)!;
  // (he has to turn round: he swings out and comes back under his head in arcs)
  if (back) { const bow = bowed(s, e, q.at, q.way, q.f); if (bow) { line.push(...bow); return line; } }
  const d = Math.hypot(q.at.x - s.x, q.at.y - s.y), H = Math.min(back ? 90 : 46, d * (back ? 0.52 : 0.42));
  const p1 = { x: s.x + e.x * H, y: s.y + e.y * H }, p2 = { x: q.at.x - q.way.x * H, y: q.at.y - q.way.y * H }; for (let i = 1; i <= 20; i++) { const u = i / 20, o = 1 - u; line.push({ x: o ** 3 * s.x + 3 * o * o * u * p1.x + 3 * o * u * u * p2.x + u ** 3 * q.at.x, y: o ** 3 * s.y + 3 * o * o * u * p1.y + 3 * o * u * u * p2.y + u ** 3 * q.at.y }); } return line;
}
/** the General's iron on him: one closed band across his neck (tools/art/iron/band.py) */
function collar(c: C2, q: Pose) { const p = P.near, k = (P[q.face].wide! + 1.5) / 44; c.save(); c.translate(q.at.x + q.way.x, q.at.y + q.way.y); c.rotate(Math.atan2(q.way.y, q.way.x) + Math.PI / 2); c.scale(k, 1); c.drawImage(sheet!, p.x, p.y, p.w, p.h, -p.w / KNOT_PX / 2, -p.h / KNOT_PX / 2, p.w / KNOT_PX, p.h / KNOT_PX); c.restore(); }
/** (its red shine: painted once, laid on every frame) */
let glow: HTMLCanvasElement | null = null;
function shines(): HTMLCanvasElement { const cv = document.createElement('canvas'); cv.width = cv.height = 80; const k = cv.getContext('2d')!, g = k.createRadialGradient(40, 40, 2, 40, 40, 40); g.addColorStop(0, 'rgba(255, 70, 70, .7)'); g.addColorStop(1, 'rgba(255, 70, 70, 0)'); k.fillStyle = g; k.fillRect(0, 0, 80, 80); return cv; }
/** the stone on it, red while the General has him: the same one the cat of 3-10 wears */
function stone(c: C2, q: Pose, pact: number) {
  c.save(); c.translate(q.at.x + q.way.x, q.at.y + q.way.y); c.rotate(Math.atan2(q.way.y, q.way.x) + Math.PI / 2); c.translate(0, STONE);
  if (pact > 0.02) { glow ??= shines(); const was = c.globalAlpha; c.globalAlpha = was * pact; c.drawImage(glow, -20, -20, 40, 40); c.globalAlpha = was; }
  c.fillStyle = `rgb(${Math.round(70 + 185 * pact)}, ${Math.round(62 + 42 * pact)}, ${Math.round(78 + 4 * pact)})`; c.strokeStyle = LINE; c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, -6.5); c.lineTo(5, 0); c.lineTo(0, 6.5); c.lineTo(-5, 0); c.closePath(); c.fill(); c.stroke(); c.restore();
}
/** the shades of his hollow, each made once and moved to where it is wanted (the draw check: two new ones a frame at the most) */ let depth: CanvasGradient | null = null, dusk: CanvasGradient | null = null;
/** nearer to his hollow than this his head is still in it (units) */ const HOME = { neck: 58 } as const;
export function paintBody(c: C2, v: KnotView, t: number): boolean {
  if (!ready || !sheet) return false; const q = pose(v, t), h = v.hole, wide = P[q.face].wide! + 1, far = Math.hypot(q.at.x - h.x, q.at.y - h.y);
  // (his head still in his hollow: he rises out of his own pile there, and nothing of him lies over the tree)
  if (far < HOME.neck) {
    const s = { x: h.x + 2, y: h.y + 58 }, k = Math.min(30, far * 0.5 + 16), a = { x: s.x - 6 * q.f, y: s.y - k }, b = { x: q.at.x - q.way.x * k, y: q.at.y - q.way.y * k }, line = Array.from({ length: 13 }, (_, i) => { const u = i / 12, o = 1 - u; return { x: o ** 3 * s.x + 3 * o * o * u * a.x + 3 * o * u * u * b.x + u ** 3 * q.at.x, y: o ** 3 * s.y + 3 * o * o * u * a.y + 3 * o * u * u * b.y + u ** 3 * q.at.y }; });
    c.save(); c.beginPath(); c.ellipse(h.x + 4, h.y + 3, 45, 50, 0, 0, 7); c.clip(); hose(c, line, { neck: wide, wide: wide * 0.92 }); c.restore(); if (far > 30) { c.save(); c.beginPath(); c.rect(h.x + 20, h.y - 80, 200, 200); c.clip(); let from = 0; for (let i = 1; i < 9; i++) from += Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y); hose(c, line.slice(-5), { neck: wide, wide: wide * 0.92, from }); c.restore(); } return true;
  }
  c.save(); hose(c, necked(v, q, t), { neck: wide, breath: t, weave: !!v.weave });
  // (out of the dark of his hollow)
  if (!depth) { depth = c.createRadialGradient(0, 0, 4, 0, 0, 34); depth.addColorStop(0, 'rgba(34, 24, 18, 1)'); depth.addColorStop(0.45, 'rgba(34, 24, 18, .9)'); depth.addColorStop(1, 'rgba(34, 24, 18, 0)'); } c.translate(h.x, h.y); c.fillStyle = depth; c.beginPath(); c.ellipse(-4, 0, 26, 34, 0, 0, 7); c.fill(); c.restore(); return true;
}
export function paintHead(c: C2, v: KnotView, t: number): boolean {
  if (!ready || !sheet) return false; const q = pose(v, t), p = P[q.face]; c.save(); c.translate(q.at.x, q.at.y); c.rotate(q.tilt); c.scale(q.f, 1); c.drawImage(sheet, p.x, p.y, p.w, p.h, -p.ax! / KNOT_PX, -p.ay! / KNOT_PX, p.w / KNOT_PX, p.h / KNOT_PX); c.restore(); collar(c, q); stone(c, q, v.pact ?? 1); return true;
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
  if (!ready || !sheet) return false; const h = v.hole, rings = Math.min(3.4, v.coil / 300); /* (the pile stays in his hollow, and shrinks as he comes out; its rim hides where each length goes round behind) */
  c.save(); c.beginPath(); c.ellipse(h.x + 4, h.y + 3, 45, 50, 0, 0, 7); c.clip(); for (let i = Math.ceil(rings) - 1; i >= 0; i--) { c.globalAlpha = Math.min(1, rings - i); hose(c, ring(h.x + 4 + (i % 2 ? 3 : -2), h.y + 27 - i * 14, 58, 11, Math.PI, 0, 9), { from: i * 47, wide: 23, ring: true }); }
  c.globalAlpha = 1; if (!dusk) { dusk = c.createLinearGradient(0, -34, 0, 40); dusk.addColorStop(0, 'rgba(30, 21, 16, .85)'); dusk.addColorStop(1, 'rgba(30, 21, 16, 0)'); } c.translate(h.x, h.y); c.fillStyle = dusk; c.fillRect(-50, -50, 108, 104); c.restore(); return true;
}

/** HIS HOME: World 1's trunk with the mossy hollow, grown as high as the picture; and the stumps */
let stump: HTMLImageElement | null = null, stumpReady = false;
export function warmGrove(): void { if (typeof Image === 'undefined' || stump) return; const i = (stump = new Image()); trackAtlas(i, new URL('../assets/proto/props-atlas.webp', import.meta.url).href, () => { stumpReady = true; }, () => { stump = null; }, () => { stump = null; stumpReady = false; }); }
/** props-atlas `stump`, in sheet px; `top` where one stands, `x0`..`x1` how wide it is up there */
const STUMP = { x: 0, y: 647, w: 477, h: 380, top: 62, foot: 372, x0: 92, x1: 372 };
export function paintTree(c: C2, hole: Pt, floor: number, up: number): boolean {
  if (!ready || !sheet) return false; const p = P.tree, k = 1 / KNOT_PX, x = hole.x - p.ax! * k, y = hole.y - p.ay! * k, w = p.w * k, H = p.h * k; c.save(); c.beginPath(); c.rect(x - 10, up - 10, w + 20, floor + 4 - up); c.clip();
  // (over the hollow and under it the plain wood goes on, turned over at every joint so that it meets itself)
  const row = (sy: number, h: number, at: number, turn: boolean) => { c.save(); c.translate(0, turn ? at + h * k : at); if (turn) c.scale(1, -1); c.drawImage(sheet!, p.x, p.y + sy, p.w, h, x, 0, w, h * k + 0.6); c.restore(); }, a = 150, b = 90;
  for (let i = 0, t = y - a * k; t > up - a * k; i++, t -= a * k) row(0, a, t, i % 2 === 0); for (let i = 0, t = y + H; t < floor; i++, t += b * k) row(p.h - b, b, t, i % 2 === 0); row(0, p.h, y, false); c.restore(); return true;
}
export function paintStump(c: C2, x0: number, x1: number, up: number, floor: number): boolean {
  if (!stumpReady || !stump) return false; const U = STUMP, kx = (x1 - x0 + 14) / (U.x1 - U.x0), ky = Math.max((up + 4) / (U.foot - U.top), kx * 0.82);
  // (a broad low one keeps its shape, and stands deeper in the ground)
  c.save(); c.beginPath(); c.rect(x0 - 80, floor - up - 80, x1 - x0 + 160, up + 84); c.clip(); c.drawImage(stump, U.x, U.y, U.w, U.h, x0 - 7 - U.x0 * kx, floor - up - U.top * ky, U.w * kx, U.h * ky); c.restore(); return true;
}
