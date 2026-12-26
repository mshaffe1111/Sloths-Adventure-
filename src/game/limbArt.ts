/**
 * limbArt — THE GREAT TREE'S LIMBS (5-7, DIRECT-57 12-22; the lead: "limbs that come OUT of it, thick at the trunk and thin at the tip, in its
 * own bark, moss on top where he walks"). A row is a limb's middle line from where it grows out to its tip, [x, y, how thick there]; `walk`:
 * the points of it he walks on (its top edge there is the floor's top: limbLine.ts makes the rows and checks them). Its root sinks into the
 * trunk it grows from, in the trunk's own dusk; what he walks is forward, mossed and lit.
 * Paint: w5tree/w5-limbkit.webp (tools/art/w5/limbkit.py: the tree's own quilted bark, the painted log's own moss). Each limb is laid once
 * along its line into pictures of its own, cut close, each made only when it is near and let go when it is far.
 */
import { canvasLost } from './canvasLost.ts';
import type { Limb } from './limbLine.ts';
import { MOOD_LOOK } from './w5LightLook.ts';
import type { WoodLight } from './w5NightWood.ts';

const URL_KIT = new URL('../assets/w5tree/w5-limbkit.webp', import.meta.url).href;
/** the kit: the bark's rows, then the moss's; and the row of the moss that lies on the floor line */
const KIT = { w: 1024, bark: 150, moss: 112, mossTop: 10, /** the moss comes round again after this many of its columns */ mossRound: 576 } as const;
export const LIMB_LOOK = {
  /** picture px a world px: a limb he walks, and one that only holds */
  k: 1.2, kHold: 0.8,
  /** along the line, one slice of bark this long (px); the outline's width; what every picture keeps clear round its limb */
  step: 7, ink: 2.6, pad: 10,
  /** the root goes into the trunk's bark over this much of its line (px) */
  sink: 90,
  /** how much of the dusk lies on a root where it starts */
  dusk: 0.72, /** and on a dead bough's twig */ twig: 0.12,
  /** pictures are made this far (px) before they come into view, and let go this far after */
  near: 260, far: 700,
  /** a limb's picture is cut in pieces about this wide (px) */
  cut: 300,
} as const;
const INK = '36, 22, 52', DUSK = '46, 32, 82';

let kit: HTMLImageElement | null = null, ready = false;
export function warmLimbArt(): void {
  if (kit || typeof Image === 'undefined') return;
  kit = new Image();
  kit.decoding = 'async';
  kit.onload = () => { ready = true; };
  kit.src = URL_KIT;
}

interface At { x: number; y: number; w: number; tx: number; ty: number; s: number; /** how far past the first walked point (px; under 0: before it), and how far before the last */ on: number; off: number }
/** the line walked evenly: a smooth curve through the points, the walked part straight from point to point */
export function limbPath(l: Limb, step: number): At[] {
  const P = l.pts, raw: Array<{ x: number; y: number; w: number; i: number }> = [], from = l.walk?.[0] ?? P.length;
  const last = l.walk?.[1] ?? -1, flatAt = (i: number) => i >= from && i < last, seg = (i: number) => Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) || 1;
  // (the way the line runs through a point: between its neighbours; where the walk begins and ends, along the walk. Never stronger than the
  //  shorter piece beside it, so no curve loops back on itself)
  const run = (i: number, own: number): [number, number] => {
    const a = i && !(flatAt(i) && !flatAt(i - 1)) ? i - 1 : i, b = i + 1 < P.length && !(i > 0 && flatAt(i - 1) && !flatAt(i)) ? i + 1 : i, d = Math.hypot(P[b][0] - P[a][0], P[b][1] - P[a][1]) || 1;
    return [((P[b][0] - P[a][0]) / d) * own, ((P[b][1] - P[a][1]) / d) * own];
  };
  for (let i = 0; i + 1 < P.length; i++) {
    const b = P[i], c = P[i + 1], len = seg(i), n = Math.max(2, Math.ceil(len / 3)), flat = flatAt(i), m0 = run(i, len), m1 = run(i + 1, len);
    for (let k = i ? 1 : 0; k <= n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t, mix = (q: 0 | 1) => (flat ? b[q] + (c[q] - b[q]) * t : (2 * t3 - 3 * t2 + 1) * b[q] + (t3 - 2 * t2 + t) * m0[q] + (3 * t2 - 2 * t3) * c[q] + (t3 - t2) * m1[q]);
      raw.push({ x: mix(0), y: mix(1), w: b[2] + (c[2] - b[2]) * t, i: i + t });
    }
  }
  const out: At[] = [];
  let s = 0, next = 0, walkAt = Infinity, walkTo = Infinity;
  for (let i = 0; i < raw.length; i++) {
    if (i) s += Math.hypot(raw[i].x - raw[i - 1].x, raw[i].y - raw[i - 1].y);
    if (raw[i].i >= from && walkAt === Infinity) walkAt = s;
    if (raw[i].i >= (l.walk?.[1] ?? Infinity) && walkTo === Infinity) walkTo = s;
    if (s < next && i < raw.length - 1) continue;
    const p = raw[Math.max(0, i - 2)], q = raw[Math.min(raw.length - 1, i + 2)], len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
    out.push({ x: raw[i].x, y: raw[i].y, w: raw[i].w, tx: (q.x - p.x) / len, ty: (q.y - p.y) / len, s, on: 0, off: 0 });
    next = s + step;
  }
  for (const q of out) { q.on = walkAt === Infinity ? -1e6 : q.s - walkAt; q.off = (walkTo === Infinity ? s : walkTo) - q.s; }
  return out;
}

interface Pic { cv: HTMLCanvasElement; x: number; y: number; w: number; h: number }
interface Box { x0: number; x1: number; y0: number; y1: number; /** which are drawn first: what only holds (0), a root on its way to where he walks (1), what he walks (2), an arm that must be seen (3) */ rank?: number }
/** a limb's pictures: it is cut along x into pieces this wide (LIMB_LOOK.cut), each only as tall as the wood in it (a long limb that slants is mostly air) */
export function limbBoxes(l: Limb): Box[] {
  const A = limbPath(l, 12), m = LIMB_LOOK.pad + (l.loops ? 14 : 0), x0 = Math.min(...A.map((q) => q.x - q.w / 2)) - m, x1 = Math.max(...A.map((q) => q.x + q.w / 2)) + m, n = Math.max(1, Math.round((x1 - x0) / LIMB_LOOK.cut)), out: Box[] = [];
  // (never cut through the root's faded end: two pieces' shared px would show there)
  const soft = A.filter((q) => l.sink !== false && q.s <= LIMB_LOOK.sink + 12).map((q) => [q.x - q.w / 2 - 6, q.x + q.w / 2 + 6]), s0 = Math.min(...soft.map((q) => q[0])), s1 = Math.max(...soft.map((q) => q[1]));
  const cuts = Array.from({ length: n + 1 }, (_, i) => Math.floor(x0 + ((x1 - x0) * i) / n)).filter((x, i) => i === 0 || i === n || x < s0 || x > s1);
  // (cut where the moss begins, so a root always passes behind any limb he walks, whichever storey's)
  const at0 = A.find((q) => q.on >= -46), side = l.walk ? Math.sign(l.pts[l.walk[1]][0] - l.pts[l.walk[0]][0]) : 0, w0 = Math.round(at0?.x ?? 0), split = !!l.walk && !!at0 && (w0 < s0 || w0 > s1) && w0 > x0 + 20 && w0 < x1 - 20;
  if (split) { const keep = cuts.filter((x, i) => i === 0 || i === cuts.length - 1 || Math.abs(x - w0) > 40); cuts.length = 0; cuts.push(...[...keep, w0].sort((a, b) => a - b)); }
  for (let i = 0; i + 1 < cuts.length; i++) {
    const a = cuts[i], b = cuts[i + 1], at = A.filter((q) => q.x + q.w / 2 + m >= a && q.x - q.w / 2 - m <= b);
    if (at.length) out.push({ x0: a, x1: b, y0: Math.floor(Math.min(...at.map((q) => q.y - q.w / 2))) - m, y1: Math.ceil(Math.max(...at.map((q) => q.y + q.w / 2))) + m + (l.walk ? 8 : l.loops ? 30 : 0), rank: l.front ? 3 : !l.walk ? 0 : split && ((a + b) / 2 - w0) * side < 0 ? 1 : 2 });
  }
  return out;
}
const scaleOf = (l: Limb) => (l.walk ? LIMB_LOOK.k : LIMB_LOOK.kHold);
/** what a limb's pictures hold in memory (bytes) */
export const limbBytes = (l: Limb): number => limbBoxes(l).reduce((s, b) => s + Math.ceil((b.x1 - b.x0 + 1) * scaleOf(l)) * Math.ceil((b.y1 - b.y0) * scaleOf(l)) * 4, 0);

function bake(l: Limb, cut: Box, light: WoodLight | null, foot: { y: number; h: number }): Pic | null {
  if (!kit || typeof document === 'undefined') return null;
  // (a px over its right side, under the next piece: no hairline between two)
  const b = { ...cut, x1: cut.x1 + 1 }, k = scaleOf(l), cv = document.createElement('canvas'), A = limbPath(l, LIMB_LOOK.step);
  cv.width = Math.ceil((b.x1 - b.x0) * k);
  cv.height = Math.ceil((b.y1 - b.y0) * k);
  const c = cv.getContext('2d');
  if (!c) return null;
  const home = () => c.setTransform(k, 0, 0, k, -b.x0 * k, -b.y0 * k), end = A[A.length - 1], from = l.pts[0], to = l.pts[l.pts.length - 1];
  // (which side of the line is its top: the light falls on it however the limb runs)
  const up = to[0] >= from[0] ? 1 : -1;
  // (uneven, as wood is; never along the edge he walks on)
  const seed = Math.abs(Math.round(from[0] * 7 + from[1] * 13)) % 997, wob = (s: number, q: number) => Math.sin(s * 0.031 + seed + q) * 0.6 + Math.sin(s * 0.083 + seed * 2 + q * 3) * 0.4;
  const edge = (q: At, side: 1 | -1) => {
    const top = side === -1, h = q.w / 2 + (top && q.on >= -4 && q.off >= -4 ? 0 : wob(q.s, side) * Math.min(4, q.w * 0.09));
    return [q.x - q.ty * h * side * up, q.y + q.tx * h * side * up] as const;
  };
  const shape = new Path2D();
  A.forEach((q, i) => { const e = edge(q, -1); if (i) shape.lineTo(e[0], e[1]); else shape.moveTo(e[0], e[1]); });
  // (its tip is a round end of wood)
  const e0 = edge(end, -1), e1 = edge(end, 1), out = end.w * 0.42;
  shape.bezierCurveTo(e0[0] + end.tx * out, e0[1] + end.ty * out, e1[0] + end.tx * out, e1[1] + end.ty * out, e1[0], e1[1]);
  for (let i = A.length - 1; i >= 0; i--) { const e = edge(A[i], 1); shape.lineTo(e[0], e[1]); }
  shape.closePath();

  home();
  c.save();
  c.clip(shape);
  c.imageSmoothingQuality = 'medium';
  // (a slice reaches on under its neighbours, further where the line bends, its picture with it: no seam, no slit)
  const S = LIMB_LOOK.step, last = end.s + out;
  const bent = (i: number) => { const p = A[Math.max(0, i - 1)], n = A[Math.min(A.length - 1, i + 1)]; return Math.abs(Math.asin(Math.max(-1, Math.min(1, p.tx * n.ty - p.ty * n.tx)))); };
  const lay = (q: At, i: number, round: number, m: number, sy: number, sh: number, dy: number, dh: number) => {
    if (q.x + q.w + S < b.x0 || q.x - q.w - S > b.x1) return;
    const len = S + 4 + q.w * bent(i) * 0.7, sw = len / m, sx = (((q.s + seed - len / 2) / m) % round + round) % round;
    c.setTransform(k * q.tx, k * q.ty, -k * q.ty * up, k * q.tx * up, (q.x - b.x0) * k, (q.y - b.y0) * k);
    c.drawImage(kit!, sx, sy, sw, sh, -len / 2, dy, len, dh);
    // (round past the strip's end: its beginning)
    if (sx + sw > KIT.w) c.drawImage(kit!, sx - round, sy, sw, sh, -len / 2, dy, len, dh);
  };
  [...A, { ...end, x: end.x + end.tx * S, y: end.y + end.ty * S, s: last }].forEach((q, i) => lay(q, i, KIT.w, 1, 0, KIT.bark, -q.w / 2 - 4, q.w + 8));
  home();
  // (its root stands in the trunk's own dusk, passing as it comes forward to where he walks; a limb that only holds stays in it)
  const on = l.walk ? A.find((q) => q.on >= -20) ?? end : null;
  if (on) {
    const g = c.createLinearGradient(A[0].x, A[0].y, on.x, on.y);
    g.addColorStop(0, `rgba(${DUSK}, ${LIMB_LOOK.dusk})`);
    g.addColorStop(0.7, `rgba(${DUSK}, ${LIMB_LOOK.dusk * 0.8})`);
    g.addColorStop(1, `rgba(${DUSK}, 0)`);
    c.fillStyle = g;
  } else c.fillStyle = `rgba(${DUSK}, ${l.twig ? LIMB_LOOK.twig : LIMB_LOOK.dusk})`;
  c.fillRect(b.x0 - 4, b.y0 - 4, b.x1 - b.x0 + 8, b.y1 - b.y0 + 8);
  home();
  const mood = light?.length ? light.reduce((m, q) => (Math.abs(q.at - (from[1] - foot.y) / foot.h) < Math.abs(m.at - (from[1] - foot.y) / foot.h) ? q : m)).mood : null;
  if (mood && MOOD_LOOK[mood].wood) { const own = MOOD_LOOK[mood].limb; c.globalAlpha = own ? 1 : l.walk || l.twig ? 0.5 : 0.9; c.fillStyle = own ?? MOOD_LOOK[mood].wood!; c.fillRect(b.x0 - 4, b.y0 - 4, b.x1 - b.x0 + 8, b.y1 - b.y0 + 8); c.globalAlpha = 1; }
  c.restore();
  home();
  c.lineJoin = 'round';
  c.strokeStyle = `rgba(${INK}, ${l.walk ? 0.95 : l.twig ? 0.8 : 0.35})`;
  c.lineWidth = LIMB_LOOK.ink;
  c.stroke(shape);

  // THE MOSS, along the edge he walks: the painted log's own, thinning out toward the root and rounded off at the tip
  if (l.walk) {
    // (over its shoulder and a little down its root; where two limbs share a floor's middle, no further than the floor)
    const lead = l.join ? 2 : 46, W = A.filter((q) => q.on >= -lead && q.off >= -4), rim = mood ? MOOD_LOOK[mood].rim ?? 0 : 0, m = 0.6;
    const thin = (q: At) => Math.min(1, Math.max(0.12, (q.on + lead) / (lead + 14)), Math.max(0.15, (q.off + 6) / 26));
    A.forEach((q, i) => {
      if (q.on < -lead || q.off < -6) return;
      const h = Math.min(m, (q.w * 1.25) / KIT.moss) * thin(q);
      // (from its second row: the bark's last lies right over its first)
      lay(q, i, KIT.mossRound, m, KIT.bark + 2, KIT.moss - 2, -q.w / 2 - (KIT.mossTop - 2) * h - 0.5, (KIT.moss - 2) * h);
    });
    home();
    if (rim) {
      c.beginPath();
      W.forEach((q, i) => { const e = edge(q, -1); if (i) c.lineTo(e[0], e[1] + 0.5); else c.moveTo(e[0], e[1] + 0.5); });
      c.strokeStyle = `rgba(208, 236, 192, ${rim})`;
      c.lineWidth = 2;
      c.lineCap = 'round';
      c.stroke();
    }
  }
  // THE LOOPS a net hangs by: rope round the bough, down to the net's hook
  for (const [x, y] of l.loops ?? []) {
    const q = A.reduce((m, p) => (Math.abs(p.x - x) < Math.abs(m.x - x) ? p : m)), top = q.y - q.w / 2 - 4;
    for (const [w, col] of [[7, `rgb(${INK})`], [4, 'rgb(206, 160, 112)']] as const) {
      c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x - 1, y + 4);
      c.bezierCurveTo(x - 11, (y + top) / 2, x - 9, top, x, top);
      c.bezierCurveTo(x + 9, top, x + 11, (y + top) / 2, x + 1, y + 4);
      c.stroke();
    }
  }
  // (and the root's end goes into the bark it grows from)
  if (l.sink !== false) {
    const deep = Math.min(LIMB_LOOK.sink, l.walk ? Math.max(20, -A[0].on - 8) : end.s * 0.3), n = A.find((q) => q.s >= deep) ?? end, g = c.createLinearGradient(A[0].x, A[0].y, n.x, n.y);
    g.addColorStop(0, 'rgba(0, 0, 0, 1)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = g;
    // (only round the root: a limb that comes back over its own root keeps its walk)
    c.beginPath();
    c.arc(A[0].x, A[0].y, Math.hypot(n.x - A[0].x, n.y - A[0].y) + A[0].w, 0, 7);
    c.fill();
  }
  return { cv, x: b.x0, y: b.y0, w: cv.width / k, h: cv.height / k };
}

/** a stage's limbs, each picture made as it comes near and let go when it is far */
export class LimbSet {
  private readonly rows: Array<{ l: Limb; b: Box; p: Pic | null }>;
  /** `light`: what falls on each limb */
  constructor(limbs: readonly Limb[], private readonly light: (l: Limb) => WoodLight | null, private readonly foot: { y: number; h: number }) {
    // (bare wood stands behind mossed wood, always)
    this.rows = limbs.flatMap((l) => limbBoxes(l).map((b) => ({ l, b, p: null as Pic | null }))).sort((a, z) => (a.b.rank ?? 0) - (z.b.rank ?? 0));
  }

  /** is wood of these limbs drawn at (x, y)? (backdropPiece.test.ts) */
  at(x: number, y: number): boolean { return this.rows.some(({ b }) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1); }

  /** may a limb lie in this box? */
  has(v: Box): boolean { return this.rows.some(({ b }) => b.x0 - 2 < v.x1 && b.x1 + 2 > v.x0 && b.y0 - 2 < v.y1 && b.y1 + 2 > v.y0); }

  /** before a frame's drawing: one picture made ahead of the view, those far behind it let go, one the phone took back forgotten */
  tend(v: Box) {
    if (!ready) return;
    let made = false;
    for (const r of this.rows) {
      const { b } = r, off = Math.max(b.x0 - v.x1, v.x0 - b.x1, b.y0 - v.y1, v.y0 - b.y1);
      if (off > LIMB_LOOK.near) { if (r.p && off > LIMB_LOOK.far) { r.p.cv.width = 0; r.p = null; } continue; }
      if (r.p && canvasLost(r.p.cv, 'limb')) r.p = null;
      if (!r.p && off > 0 && !made) { made = true; r.p = bake(r.l, b, this.light(r.l), this.foot); }
    }
  }

  /** the limbs in this box, a picture still missing made at once; false: their paint is not in yet */
  draw(ctx: CanvasRenderingContext2D, v: Box): boolean {
    if (!ready) return false;
    // (drawn near its own size: smoothed 'low', as the great tree is)
    const was = ctx.imageSmoothingQuality;
    ctx.imageSmoothingQuality = 'low';
    for (const r of this.rows) {
      const { b } = r;
      // (a picture runs on up to 2 px past its box: bake)
      if (Math.max(b.x0 - v.x1, v.x0 - b.x1, b.y0 - v.y1, v.y0 - b.y1) > 2) continue;
      r.p ??= bake(r.l, b, this.light(r.l), this.foot);
      if (r.p) ctx.drawImage(r.p.cv, r.p.x, r.p.y, r.p.w, r.p.h);
    }
    ctx.imageSmoothingQuality = was;
    return true;
  }
}
