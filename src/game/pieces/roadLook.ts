/** the road he walks asleep (sleepWalk.ts), drawn: fireflies that make room for his feet, none where a hole is; GRAY STAND-IN */
import { drawDotFrame } from '../dotSprite.ts';
import { onRoad, sagAt, WALK, type Road, type WalkRow, type WalkRun } from '../sleepWalk.ts';

/** the tall tree in the colours of the two skies, drawn once for each and stamped: STILL A STAND-IN (its painting is on the lead's list) */
const trees = new Map<string, HTMLCanvasElement>();
function paintedTree(ctx: CanvasRenderingContext2D, r: NonNullable<WalkRow['round']>, foot: number, dream: boolean) {
  const W = 760, up = 300, G = foot - r.top + up, H = G + 64, key = `${dream} ${r.w} ${H}`, K = 1.5;
  let cv = trees.get(key);
  if (!cv) {
    cv = document.createElement('canvas');
    cv.width = W * K; cv.height = H * K;
    const c = cv.getContext('2d')!, X = W / 2, w = r.w, T = up, [dark, mid, lit, deep, leaf, rim] = dream ? ['#122441', '#1c3558', '#2a4d78', '#14294a', '#1e3d63', '#2f5a84'] : ['#2a1c38', '#46304f', '#6d4660', '#2b2140', '#3b2c50', '#6a4866'];
    c.scale(K, K);
    const g = c.createLinearGradient(X - w / 2, 0, X + w / 2, 0);
    g.addColorStop(0, dark); g.addColorStop(0.5, mid); g.addColorStop(0.82, lit); g.addColorStop(1, mid);
    c.fillStyle = g;
    c.beginPath(); c.moveTo(X - w * 0.62, G); c.quadraticCurveTo(X - w * 0.5, G - 70, X - w * 0.47, G - 220); c.bezierCurveTo(X - w * 0.36, G - 420, X - w * 0.46, T + 120, X - w * 0.5, T - 20);
    c.lineTo(X + w * 0.5, T - 20); c.bezierCurveTo(X + w * 0.4, T + 140, X + w * 0.42, G - 400, X + w * 0.47, G - 220); c.quadraticCurveTo(X + w * 0.5, G - 70, X + w * 0.62, G); c.fill();
    // (its roots: round and tapering, in the trunk's own light, each its own length and into the ground at its own place)
    const wide = c.createLinearGradient(X - w * 1.3, 0, X + w * 1.3, 0);
    for (const [at, tone] of [[0, dark], [0.36, dark], [0.52, mid], [0.68, lit], [1, mid]] as const) wide.addColorStop(at, tone);
    for (const [from, to, high, thick, dip] of [[-0.3, -1.3, 120, 25, 16], [0.32, 1.22, 132, 26, 20], [-0.22, -0.86, 150, 27, 27], [0.26, 0.8, 158, 27, 28], [-0.1, -0.42, 120, 25, 34], [0.12, 0.44, 112, 25, 32], [0.02, 0.03, 100, 26, 30]] as const) {
      const at = (u: number) => ({ x: X + w * (from + (to - from) * u ** 1.9), y: G - high + (high + dip) * (1 - (1 - u) ** 1.35), r: thick * (1 - 0.8 * u) });
      c.fillStyle = wide;
      c.beginPath(); for (let k = 0; k <= 40; k++) { const q = at(k / 40); c.moveTo(q.x + q.r, q.y); c.arc(q.x, q.y, q.r, 0, Math.PI * 2); } c.fill();
      // (the light lies along its upper side, the shade under it)
      for (const [tone, off, a, wd] of [[lit, -0.5, 0.4, 3], [dark, 0.55, 0.45, 4]] as const) { c.strokeStyle = tone; c.globalAlpha = a; c.lineWidth = wd; c.beginPath(); for (let k = 9; k <= 38; k++) { const q = at(k / 40); if (k === 9) c.moveTo(q.x + q.r * off * -Math.sign(to - 0.01), q.y); else c.lineTo(q.x + q.r * off * -Math.sign(to - 0.01), q.y); } c.stroke(); }
      c.globalAlpha = 1;
    }
    // (the bark: long uneven furrows)
    c.lineCap = 'round';
    for (let k = 0; k < 26; k++) {
      const u = own(k, 21) - 0.5, y0 = T + own(k, 22) * (G - T - 190), len = 60 + own(k, 23) * 170;
      c.strokeStyle = own(k, 24) > 0.4 ? dark : lit; c.globalAlpha = 0.28 + 0.3 * own(k, 25); c.lineWidth = 1.5 + 3 * own(k, 26);
      c.beginPath(); c.moveTo(X + u * w * 0.82, y0); c.quadraticCurveTo(X + u * w * 0.7 + 8, y0 + len / 2, X + u * w * 0.84, y0 + len); c.stroke();
    }
    c.globalAlpha = 1;
    // (the crown: clumps, the ones behind dark, each lit from the side the light is on)
    for (const [n, tone, off] of [[26, deep, 0], [30, leaf, 14], [16, rim, 26]] as const) for (let k = 0; k < n; k++) {
      const a = own(k + n, 31) * Math.PI * 2, d = Math.sqrt(own(k + n, 32)), x = X + Math.cos(a) * d * 285, y = T - 92 + Math.sin(a) * d * 128 - off * 1.6, s = (42 + 44 * own(k + n, 33)) * (off ? 0.8 : 1.1) * (off > 20 ? 0.55 : 1);
      c.fillStyle = tone; c.globalAlpha = off > 20 ? 0.5 : 0.96;
      c.beginPath(); for (let j = 0; j < 9; j++) { const b = (j / 9) * Math.PI * 2; c.moveTo(x + Math.cos(b) * s * 0.72 + s * 0.4, y + Math.sin(b) * s * 0.46); c.arc(x + Math.cos(b) * s * 0.72, y + Math.sin(b) * s * 0.46, s * 0.4, 0, Math.PI * 2); } c.rect(x - s * 0.55, y - s * 0.35, s * 1.1, s * 0.7); c.fill();
    }
    // (grass grows over where it goes into the ground: three rows, dark behind and light before, thick by the trunk and thinner out, none of them level)
    const greens = dream ? ['#143444', '#1d4a5a', '#2c6572'] : ['#25333a', '#34494c', '#4d6a62'];
    for (let row = 0; row < 3; row++) for (let k = 0; k < 74; k++) {
      const n = k + row * 97, u = (k + own(n, 41)) / 37 - 1, x = X + Math.sign(u) * Math.abs(u) ** 1.15 * w * 1.55, y = G + 8 + row * 7 + 9 * own(n, 43) - 5 * Math.cos(u * 9 + row), tall = (17 + 25 * own(n, 42)) * (1 - 0.5 * Math.abs(u)), lean = (own(n, 44) - 0.5) * 24 + u * 7, h = 3.2 + 2.4 * own(n, 46);
      c.fillStyle = greens[Math.min(2, row + (own(n, 45) > 0.78 ? 1 : 0))];
      c.beginPath(); c.moveTo(x - h, y); c.quadraticCurveTo(x - h * 0.5 + lean * 0.25, y - tall * 0.6, x + lean, y - tall); c.quadraticCurveTo(x + h * 0.9 + lean * 0.35, y - tall * 0.45, x + h, y); c.quadraticCurveTo(x, y + 5, x - h, y); c.fill();
    }
    trees.set(key, cv);
  }
  ctx.drawImage(cv, r.x - W / 2, r.top - up, W, H);
}
/** what the road winds round, always BEHIND it, its crown running out of the top of the picture; and the two on their limb. GRAY STAND-IN */
export function drawRound(ctx: CanvasRenderingContext2D, l: WalkRow, dream: boolean, t: number) {
  const r = l.round, bark = dream ? '#2c4f7e' : '#43434d', edge = dream ? '#234168' : r?.paint ? '#38274a' : '#3a3a43', leaf = dream ? '#28527f' : '#3e3e48';
  if (r?.paint) paintedTree(ctx, r, l.soft + 10, dream);
  else if (r) {
    const foot = l.soft + 10;
    ctx.fillStyle = bark;
    ctx.beginPath(); ctx.moveTo(r.x - r.w * 0.8, foot); ctx.quadraticCurveTo(r.x - r.w / 2, foot - 90, r.x - r.w / 2, foot - 220); ctx.lineTo(r.x - r.w * 0.42, r.top); ctx.lineTo(r.x + r.w * 0.42, r.top);
    ctx.lineTo(r.x + r.w / 2, foot - 220); ctx.quadraticCurveTo(r.x + r.w / 2, foot - 90, r.x + r.w * 0.8, foot); ctx.fill();
    ctx.strokeStyle = edge; ctx.lineWidth = 5;
    for (const k of [-0.25, 0.02, 0.27]) { ctx.beginPath(); ctx.moveTo(r.x + r.w * k, foot - 30); ctx.quadraticCurveTo(r.x + r.w * (k + 0.06), (foot + r.top) / 2, r.x + r.w * k * 0.9, r.top + 60); ctx.stroke(); }
    ctx.fillStyle = leaf;
    for (const [dx, dy, s] of [[-210, 10, 120], [-90, -50, 150], [60, -70, 165], [205, -5, 125], [0, -170, 170]]) { ctx.beginPath(); ctx.ellipse(r.x + dx, r.top + dy, s, s * 0.62, 0, 0, Math.PI * 2); ctx.fill(); }
  }
  const q = l.talk;
  if (!q) return;
  ctx.fillStyle = edge;
  ctx.beginPath(); ctx.roundRect(q.x - 26, q.y, 170, 11, 5); ctx.fill();
  // (Dot herself, wings folded, looking at the road; a small round bird until her picture is in)
  const she = drawDotFrame(ctx, 'perch', q.x, q.y - 21, 0.5, -1);
  if (!she) {
  ctx.save(); ctx.translate(q.x * 2, 0); ctx.scale(-1, 1);
  // (a small round bird, and one light beside her)
  ctx.fillStyle = '#7fb59a'; ctx.beginPath(); ctx.ellipse(q.x, q.y - 13, 12, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(q.x + 6, q.y - 28 + Math.sin(t * 9) * 0.8, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#33483f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(q.x + 13, q.y - 28); ctx.lineTo(q.x + 25, q.y - 30); ctx.stroke();
  ctx.fillStyle = '#1b2420'; ctx.beginPath(); ctx.arc(q.x + 8, q.y - 30, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  }
  ctx.fillStyle = 'rgba(255, 226, 130, 0.25)'; ctx.beginPath(); ctx.arc(q.x + 44, q.y - 16, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffeaa0'; ctx.beginPath(); ctx.arc(q.x + 44, q.y - 16, 4.5, 0, Math.PI * 2); ctx.fill();
}

/** the lights of a road, laid once: no two alike, none in a hole. The floor's own row, close and nearly level, big ones and small; a second, thinner and
 *  dimmer, hangs under it. The two at each end of a stretch are big and stand on the line, so an end is an end */
interface Fly { s: number; /** where on the road, its hang and its own height in it */ x: number; y: number; dy: number; r: number; lit: number; /** 0..1, its own number */ n: number; end: boolean }
const laid = new WeakMap<Road, Fly[]>();
const own = (k: number, q: number): number => Math.abs(Math.sin(k * 12.9898 + q * 78.233) * 43758.5453) % 1;
export function roadFlies(r: Road): Fly[] {
  const had = laid.get(r);
  if (had) return had;
  const out: Fly[] = [], cuts = [0, ...r.holes.flatMap((h) => [h.a, h.b]), r.len];
  let k = 0;
  for (let i = 0; i + 1 < cuts.length; i += 2) {
    const a = cuts[i], z = cuts[i + 1], n = Math.max(2, Math.round((z - a - 6) / 15));
    for (let j = 0; j <= n; j++, k++) {
      const end = j < 2 || j > n - 2, big = end || own(k, 1) > 0.42;
      out.push({ x: 0, y: 0, s: a + 3 + ((z - a - 6) * (j + (end ? 0 : (own(k, 2) - 0.5) * 0.7))) / n, dy: end ? 0 : (own(k, 3) - 0.4) * 7, r: big ? 5 + own(k, 4) * 1.4 : 2.8 + own(k, 4) * 1.2, lit: big ? 1 : 0.62, n: own(k, 5), end });
      if (!end && own(k, 6) > 0.55) out.push({ x: 0, y: 0, s: a + 3 + ((z - a - 6) * (j + 0.5)) / n, dy: 10 + own(k, 7) * 9, r: 1.8 + own(k, 8) * 1.1, lit: 0.42, n: own(k, 9), end: false });
    }
  }
  for (const f of out) { const q = onRoad(r, f.s); f.x = q.x; f.y = q.y + sagAt(r, f.s) + 5 + f.dy; }
  laid.set(r, out);
  return out;
}
/** one light, soft all the way out: made once, in gold and in the amber of the last before a hole, stamped at any size */
const R = 48;
let gold: HTMLCanvasElement | null = null, amber: HTMLCanvasElement | null = null;
function softLight(halo: string, core: string): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = cv.height = R * 2;
  const c = cv.getContext('2d')!, g = c.createRadialGradient(R, R, 0, R, R, R);
  for (const [at, rgb, a] of [[0, '255, 252, 232', 1], [0.17, core, 0.96], [0.25, halo, 0.5], [0.45, halo, 0.2], [0.72, halo, 0.06], [1, halo, 0]] as const) g.addColorStop(at, `rgba(${rgb}, ${a})`);
  c.fillStyle = g;
  c.fillRect(0, 0, R * 2, R * 2);
  return cv;
}
/** its bright middle is about `r` across the half */
function stamp(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, a: number, last = false) {
  gold ??= softLight('255, 206, 104', '255, 243, 196');
  amber ??= softLight('255, 158, 72', '255, 226, 172');
  const q = r * 4.6;
  ctx.globalAlpha = Math.max(0, Math.min(1, a));
  ctx.drawImage(last ? amber : gold, x - q, y - q, q * 2, q * 2);
}
/** the shimmer a stretch lies in, unbroken from end to end: only a hole is dark */
const lanes = new WeakMap<Road, Path2D>();
function lane(r: Road): Path2D {
  const had = lanes.get(r);
  if (had) return had;
  const p = new Path2D(), cuts = [0, ...r.holes.flatMap((h) => [h.a, h.b]), r.len];
  for (let i = 0; i + 1 < cuts.length; i += 2) {
    const z = cuts[i + 1] - 6;
    for (let s = cuts[i] + 6, first = true; ; s = Math.min(z, s + 24), first = false) {
      const q = onRoad(r, s), y = q.y + sagAt(r, s) + 6;
      if (first) p.moveTo(q.x, y); else p.lineTo(q.x, y);
      if (s >= z) break;
    }
  }
  lanes.set(r, p);
  return p;
}
function shimmer(ctx: CanvasRenderingContext2D, r: Road, a: number) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [w, k] of [[24, 0.1], [9, 0.2]] as const) { ctx.strokeStyle = `rgba(255, 214, 120, ${k * a})`; ctx.lineWidth = w; ctx.stroke(lane(r)); }
}
export function drawRoad(ctx: CanvasRenderingContext2D, r: Road, w: WalkRun, t: number, form: number, view: { x: number; w: number }) {
  const me = onRoad(r, w.s), sinking = w.phase === 'sink' || w.phase === 'down', flies = roadFlies(r);
  // (the hole he comes to next: the last light before it blinks, slowly, so the hole is seen by more than what is missing)
  const next = w.phase === 'walk' || w.phase === 'look' ? r.holes.find((h) => w.s < (w.air >= 0 ? h.a : h.b - WALK.foot)) : undefined, wink = 0.5 + 0.5 * Math.sin(t * 5.2);
  const last = next ? flies.reduce<Fly | null>((b, f) => (f.end && f.s < next.a && (!b || f.s > b.s) ? f : b), null) : null;
  // (he has been woken: they start, flicker, and are gone each its own way)
  const gone = w.phase === 'startle' ? Math.min(1, w.t / WALK.startle) : 0, jump = gone > 0 ? (0.45 + 0.55 * Math.sin(w.t * 46)) * (1 - gone ** 3) : 1;
  ctx.save();
  shimmer(ctx, r, Math.max(0, form * 2 - 1) * Math.max(0, jump) * (1 - gone));
  for (const l of flies) {
    if (l.x < view.x - 40 || l.x > view.x + view.w + 40) continue;
    // (they come in from where they hung, one after another along the way)
    const f = Math.max(0, Math.min(1, form * 2.2 - (l.s / r.len) * 1.2)), e = 1 - (1 - f) ** 3, far = 1 - e, a = l.n * 40;
    // (they make room for his feet and shine under them; behind him they go on shining a moment)
    const d = l.s - w.s, on = w.air < 0 && !sinking && w.phase !== 'look' && gone === 0, foot = on && Math.abs(d) < 34 ? 1 - Math.abs(d) / 34 : 0, trod = on ? Math.max(0, d > 0 ? 1 - d / 34 : 1 + d / 130) : 0;
    const x = l.x + far * 70 * Math.sin(a) + 1.6 * Math.sin(t * 1.3 + a), y = l.y + (l.end ? 0.6 : 2) * Math.sin(t * (1.5 + l.n) + a) + foot * 5 - far * (30 + 50 * Math.abs(Math.cos(a * 2.3)));
    const mark = l === last && f >= 1, blink = l.end ? 1 : 0.82 + 0.18 * Math.sin(t * (2 + 2 * l.n) + a), lit = Math.min(1, l.lit * blink + trod * 0.5);
    if (mark) stamp(ctx, x, y, 7 + 6.5 * wink, 0.5 + 0.5 * wink, true); else if (gone > 0) stamp(ctx, x + Math.cos(a * 3) * 90 * gone ** 2, y + Math.sin(a * 5) * 70 * gone ** 2, l.r * 1.12, lit * Math.max(0, 0.5 + 0.5 * Math.sin(w.t * 46 + a)) * (1 - gone ** 2)); else stamp(ctx, x, y, l.r * 1.12 + 1.6 * trod, lit * (0.45 + 0.55 * e));
  }
  // (a miss: a handful of them under him, all the way down)
  if (sinking) for (let k = -3; k <= 3; k++) {
    const x = me.x + k * 11, y = me.y + w.sunk + 4 + k * k * -0.9 + 2 * Math.sin(t * 3 + k);
    stamp(ctx, x, y, 6.6, 1);
  }
  ctx.restore();
}
/** the end: the road lets go of its shape, from its foot up; each light rises past him and stays, a star */
export function drawStars(ctx: CanvasRenderingContext2D, r: Road, t: number, now: number) {
  const C = WALK.close, top = Math.min(...r.pts.map((q) => q.y)), x0 = Math.min(...r.pts.map((q) => q.x)), x1 = Math.max(...r.pts.map((q) => q.x));
  // (the same lights that were his road)
  for (const l of roadFlies(r)) {
    const u = Math.max(0, Math.min(1, (t - C.wait - C.rise * (l.s / r.len)) / C.up)), e = u * u * (3 - 2 * u), a = l.n, b = own(l.s, 11), k = l.n * 40;
    // (scattered over the sky above the last of the road, wider than it was)
    const y0 = l.y, x = l.x + (x0 - 120 + (x1 - x0 + 330) * a - l.x) * e + 16 * Math.sin(u * 7 + k) * (1 - u) * u * 4, y = y0 + (top - 125 - 470 * b - y0) * e, tw = 0.65 + 0.35 * Math.sin(now * (1.3 + a) + k);
    stamp(ctx, x, y, l.r * 1.12 + (0.9 - 1.8 * b) * e, (1 - (1 - tw) * e) * (l.lit + (1 - l.lit) * 0.5 * e));
  }
  ctx.globalAlpha = 1;
}
/** his eyelid, over the open eye his walk is painted with, till his walk asleep is painted (the lead's list) */
export function drawLid(ctx: CanvasRenderingContext2D, x: number, y: number, dir: number, air: boolean) {
  ctx.save();
  ctx.translate(x + dir * (air ? 14.5 : 9.5), y - (air ? 64.5 : 73));
  ctx.fillStyle = '#4a2c1c';
  ctx.beginPath(); ctx.arc(0, 0, 5.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8cfae'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, -2, 4.6, 0.35, Math.PI - 0.35); ctx.stroke();
  ctx.restore();
}
