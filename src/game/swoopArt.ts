/**
 * swoopArt — the treetops he flies over (swoop.ts; ENG-SWIM). GRAY STAND-INS, code-drawn, to be painted if the flying is fun: one picture a wave, baked once, stamped.
 */
import { bedsOn, crestsOf, SWOOP_ENDS, treetopsOf, type Crest, type SwoopRow, type Treetops } from './swoop.ts';

/** px of picture over the highest leaf; how far down it goes under the deepest dip; its sharpness; how far a clump sits from the next */
const OVER = 70, UNDER = 380, DENSITY = 0.8, EVERY = 38;
interface Pic { c: HTMLCanvasElement; x0: number; x1: number; y0: number; y1: number }
const baked = new WeakMap<SwoopRow, Pic[]>();
const DEEP = '#10161c';
function bake(r: SwoopRow): Pic[] {
  const c = crestsOf(r), T = treetopsOf(r), out: Pic[] = [];
  const clumps: Array<{ x: number; y: number; s: number; k: number }> = [];
  for (let x = c[0].x - SWOOP_ENDS - 1420, k = 0, far = 0; x < c[c.length - 1].x + c[c.length - 1].flat[1] + 2020; x += 2) { const s = T.slope(x); far += 2 * Math.hypot(1, s); if (far >= EVERY) { far = 0; clumps.push({ x, y: T.at(x), s, k: k++ }); } }
  const cuts = [c[0].x - SWOOP_ENDS - 1300, ...c.map((q) => q.x), c[c.length - 1].x + c[c.length - 1].flat[1] + 1900];
  for (let i = 0; i < cuts.length - 1; i++) {
    const x0 = cuts[i], x1 = cuts[i + 1]; let hi = 1e9, lo = -1e9;
    for (let x = x0; x <= x1; x += 10) { const y = T.at(x); hi = Math.min(hi, y); lo = Math.max(lo, y); }
    const y0 = hi - OVER, y1 = lo + UNDER, pic = document.createElement('canvas');
    pic.width = Math.ceil((x1 - x0) * DENSITY); pic.height = Math.ceil((y1 - y0) * DENSITY);
    const g = pic.getContext('2d')!;
    g.scale(DENSITY, DENSITY); g.translate(-x0, -y0);
    g.fillStyle = DEEP; g.beginPath(); g.moveTo(x0 - 5, y1);
    for (let x = x0 - 5; x <= x1 + 5; x += 5) g.lineTo(x, T.at(x) + 14);
    g.lineTo(x1 + 5, y1); g.fill();
    // the wood inside: more leaves, darker the deeper, till it is only dark (a black block took half an upright picture)
    for (let row = 0, y = hi + 90; y < y1 + 40; row++, y += 52) for (let k = Math.floor((x0 - 80) / 66); k * 66 < x1 + 80; k++) {
      const j = ((Math.imul(k * 31 + Math.round(y / 52) * 17, 2654435761) >>> 0) / 4294967296), x = k * 66 + (Math.round(y / 52) % 2) * 33 + (j - 0.5) * 26, in_ = y - T.at(x);
      if (in_ < 70) continue;
      const u = Math.max(0, 1 - (in_ - 70) / 270), a = 34 + 18 * j;
      g.fillStyle = `rgb(${16 + 17 * u}, ${22 + 23 * u}, ${28 + 27 * u})`; g.beginPath(); g.arc(x, y, a, 0, 7); g.fill();
      g.strokeStyle = `rgba(110, 138, 158, ${0.26 * u})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y, a - 2, Math.PI * 1.1, Math.PI * 1.75); g.stroke();
    }
    // three rows of clumps along the leaves (as far apart on a steep side as on a crown), the lowest and darkest first; each the same whichever wave paints it, so two pictures meet with no seam
    for (const [row, down, shade, rim] of [[2, 78, '#18212a', '#202c36'], [1, 40, '#24313b', '#31414d'], [0, 6, '#354754', '#6d8796']] as const) {
      for (const q of clumps) {
        if (q.x < x0 - 120 || q.x > x1 + 120) continue;
        const j = ((q.k * 2654435761 + row * 97) >>> 0) / 4294967296, n = Math.hypot(1, q.s), a = 24 + 13 * j + row * 6, x = q.x + (j - 0.5) * 12 - (q.s / n) * (down + a * 0.5), y = q.y + (down + a * 0.5) / n;
        g.fillStyle = shade; g.beginPath(); g.arc(x, y, a, 0, 7); g.fill();
        const up = Math.atan2(-1 / n, q.s / n);
        g.strokeStyle = rim; g.lineWidth = row ? 2 : 3; g.beginPath(); g.arc(x, y, a - 1.5, up * 0.5 - Math.PI * 0.25 - 0.95, up * 0.5 - Math.PI * 0.25 + 0.95); g.stroke();
      }
    }
    out.push({ c: pic, x0, x1, y0, y1 });
  }
  baked.set(r, out);
  return out;
}
export const warmTreetops = (r: SwoopRow): void => { if (typeof document !== 'undefined' && !baked.has(r)) bake(r); };
export function drawTreetops(ctx: CanvasRenderingContext2D, r: SwoopRow, v: { x: number; y: number; w: number; h: number }): void {
  for (const q of baked.get(r) ?? bake(r)) {
    if (q.x1 < v.x || q.x0 > v.x + v.w) continue;
    ctx.drawImage(q.c, q.x0, q.y0, q.x1 - q.x0 + 0.5, q.y1 - q.y0);
    if (q.y1 < v.y + v.h) { ctx.fillStyle = DEEP; ctx.fillRect(q.x0, q.y1 - 1, q.x1 - q.x0 + 0.5, v.y + v.h - q.y1 + 2); }
  }
}

type View = { x: number; y: number; w: number; h: number };
/** somebody asleep, his feet at (x, y): a ball that breathes. `woke` under 0: asleep; else so long awake (s), eyes on `at`. `shove` over 0: that long since they shoved */
export function drawSleeper(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, woke: number, shove: number, at: number, /** one eye open */ peeks = false, /** him on his belly, 1 now to 0 gone */ sat = 0): void {
  const awake = woke >= 0, br = awake ? 0 : Math.sin(t * 1.7 + x * 0.05), up = awake ? Math.min(1, woke / 0.12) : 0, push = shove > 0 && shove < 0.3 ? Math.sin((shove / 0.3) * Math.PI) : 0, d = Math.sign(at - x) || 1;
  ctx.save(); ctx.translate(x + d * 16 * push, y + 5); ctx.scale(1 + 0.03 * br - 0.08 * up + 0.2 * sat, 1 - 0.05 * br + 0.24 * up + 0.12 * push - 0.34 * sat);
  ctx.fillStyle = '#8c98a3'; ctx.strokeStyle = '#2b353e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, -21, 27, 22, 0, 0, 7); ctx.fill(); ctx.stroke();
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 15, -40, 7, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#c3ccd4'; ctx.beginPath(); ctx.ellipse(0, -19, 17, 13, 0, 0, 7); ctx.fill();
  if (awake) for (const s of [-1, 1]) { ctx.fillStyle = '#fff6c9'; ctx.beginPath(); ctx.arc(s * 8, -26, 6.5, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#151b20'; ctx.beginPath(); ctx.arc(s * 8 + d * 2.2, -26, 2.8, 0, 7); ctx.fill(); }
  else { ctx.lineWidth = 2.4; for (const s of [-1, 1]) { if (peeks && s === d) { ctx.fillStyle = '#fff6c9'; ctx.beginPath(); ctx.arc(s * 8, -26, 5.5, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#151b20'; ctx.beginPath(); ctx.arc(s * 8 + d * 1.6, -25, 2.4, 0, 7); ctx.fill(); continue; } ctx.beginPath(); ctx.arc(s * 8, -27, 4.5, 0.25, Math.PI - 0.25); ctx.stroke(); } }
  ctx.restore();
}
let mist: HTMLCanvasElement | null = null;
/** one soft band of mist, baked once, pulled as wide as the picture */
function mistBand(): HTMLCanvasElement {
  if (mist) return mist;
  mist = document.createElement('canvas'); mist.width = 8; mist.height = 96;
  const g = mist.getContext('2d')!, l = g.createLinearGradient(0, 0, 0, 96);
  l.addColorStop(0, 'rgba(176, 198, 220, 0)'); l.addColorStop(0.45, 'rgba(176, 198, 220, 0.55)'); l.addColorStop(1, 'rgba(176, 198, 220, 0.8)');
  g.fillStyle = l; g.fillRect(0, 0, 8, 96);
  return mist;
}
/** WHERE HE CAN COME DOWN, while it lies under the picture: its shadow on the mist along the picture's foot, the crown a dark bank, each sleeper a bump, the bed the lit gap */
export function drawMistShadow(ctx: CanvasRenderingContext2D, c: Crest, v: View): void {
  const under = c.y - (v.y + v.h), k = Math.max(0, Math.min(1, (under + 6) / 60));
  if (k <= 0 || c.x + c.flat[1] < v.x || c.x - c.flat[0] > v.x + v.w) return;
  const y = v.y + v.h - 30, g = ctx.globalAlpha;
  ctx.globalAlpha = g * k; ctx.drawImage(mistBand(), v.x, y - 62, v.w, 96);
  ctx.globalAlpha = g * k * 0.8; ctx.fillStyle = '#0b1118';
  ctx.beginPath(); ctx.roundRect(c.x - c.flat[0], y + 10, c.flat[0] + c.flat[1], 60, 12); ctx.fill();
  for (const s of c.sleepers ?? []) { ctx.beginPath(); ctx.ellipse(c.x + s, y + 12, 25, 20, 0, 0, 7); ctx.fill(); }
  const b = bedsOn(c).reduce((p, q) => (q[1] - q[0] > p[1] - p[0] ? q : p));
  ctx.globalAlpha = g * k; ctx.fillStyle = '#ffe9a3'; ctx.beginPath(); ctx.roundRect(c.x + b[0] + 6, y + 6, b[1] - b[0] - 12, 6, 3); ctx.fill();
  ctx.globalAlpha = g;
}
/** A SHADOW LIES ON THE LEAVES: laid along them to both sides of x, over a crown and down its sides, never out over the air. `half` its reach along the leaves, `deep(u)` how far down it
 *  comes at u (-1 to 1) of that */
function layShadow(ctx: CanvasRenderingContext2D, T: Treetops, x: number, half: number, deep: (u: number) => number): void {
  const N = 14, xs: number[] = [], ds: number[] = [];
  for (const s of [-1, 1]) { let at = x; for (let k = 1; k <= N; k++) { at += (s * half) / N / Math.hypot(1, T.slope(at)); if (s < 0) { xs.unshift(at); ds.unshift(-k / N); } else { xs.push(at); ds.push(k / N); } } if (s < 0) { xs.push(x); ds.push(0); } }
  ctx.beginPath();
  xs.forEach((q, i) => { const y = T.at(q) - 7; if (i) ctx.lineTo(q, y); else ctx.moveTo(q, y); });
  for (let i = xs.length - 1; i >= 0; i--) { const q = xs[i], s = T.slope(q), n = Math.hypot(1, s), d = deep(ds[i]); ctx.lineTo(q - (s / n) * d, T.at(q) + d / n); }
  ctx.closePath(); ctx.fill();
}
/** his own small shadow, right under him: small and pale when he is high, broad and dark when he is near (`h` px over the leaves) */
export function drawOwnShadow(ctx: CanvasRenderingContext2D, T: Treetops, x: number, h: number, /** how far his leaf is open */ open = 1): void {
  const k = Math.max(0.25, 1 - h / 700), g = ctx.globalAlpha;
  ctx.globalAlpha = g * (0.25 + 0.45 * k); ctx.fillStyle = '#05080c';
  layShadow(ctx, T, x, (18 + 42 * k) * (0.55 + 0.75 * open), (u) => 4 + (7 + 13 * k) * Math.sqrt(Math.max(0, 1 - u * u)));
  ctx.globalAlpha = g;
}
/** THE SECOND SHADOW on the leaves at x, `high` px under the one who throws it. ONE WHOLE SHAPE, never bent to the leaves (the lead and W8-PITCH-2, 12-24: bent it read as a crack): two wings,
 *  spread along the slope and tilted with it as a whole while he should hold; folded, a slim dart with its head down the slope when he should let go. Its edge is moonlit, and once in a while
 *  the wings beat, so the eye knows it lives. Where the leaves lie under the picture it lies flat on the mist along the picture's foot: it is never out of sight */
export function drawBigShadow(ctx: CanvasRenderingContext2D, T: Treetops, x: number, high: number, open: number, t: number, v: View): void {
  const R = 95, a = T.at(x - R), b = T.at(x + R), lean = Math.max(-1.05, Math.min(1.05, Math.atan2(b - a, 2 * R))), on = (T.at(x) * 2 + a + b) / 4 + 50 * Math.cos(lean), foot = v.y + v.h - 50, tilt = lean * Math.max(0, 1 - Math.max(0, on - foot) / 90), k = Math.max(0.78, 1 - high / 2200);
  const q = (t % 2.4) / 0.6, beat = q < 1 ? Math.sin(q * Math.PI) ** 2 : 0, o = 0.2 + 0.8 * open * (1 - 0.45 * beat), shut = 1 - open, down = lean >= 0 ? 1 : -1;
  ctx.save();
  // (in on the leaves, not out over the air beside them)
  ctx.translate(x - Math.sin(tilt) * 50, Math.min(on, foot));
  ctx.rotate(tilt + down * shut * (Math.PI / 2)); ctx.scale(k * 0.95, k * (0.86 + 0.45 * shut)); ctx.lineJoin = 'round';
  wings(ctx, o);
  const g = ctx.globalAlpha;
  ctx.globalAlpha = g * 0.22; ctx.strokeStyle = '#a9c4de'; ctx.lineWidth = 16; ctx.stroke();
  ctx.globalAlpha = g * 0.84; ctx.fillStyle = '#020407'; ctx.fill(); ctx.globalAlpha = g * 0.95;
  ctx.strokeStyle = '#9db6cf'; ctx.lineWidth = 4; ctx.stroke();
  // (its body, and the line where the wings meet it)
  ctx.beginPath(); ctx.ellipse(0, 2, 9, 48, 0, 0, 7); ctx.fillStyle = '#0d141d'; ctx.fill();
  ctx.restore();
}
/** the outline of the big one's wings, its head up the page; folding, the hind ones slip in behind the others */
function wings(ctx: CanvasRenderingContext2D, open: number): void {
  const w = 150 * open, h = Math.max(0, (open - 0.36) / 0.64);
  ctx.beginPath(); ctx.moveTo(0, -44);
  for (const s of [1, -1]) { if (s < 0) ctx.moveTo(0, -44); ctx.bezierCurveTo(s * w * 0.4, -92, s * w * 1.05, -88, s * w, -30); ctx.bezierCurveTo(s * w * 0.9, 6, s * w * 0.55, 8, s * w * 0.42, 14); ctx.bezierCurveTo(s * w * (0.3 + 0.45 * h), 30 + 6 * h, s * w * (0.12 + 0.33 * h), 46 + 38 * h, s * (2 + 4 * h + w * 0.12 * h), 52); ctx.lineTo(0, 52 - 18 * h); }
}
/** a great trunk behind the last bed, the moon full on it: both their shadows fall there */
export function drawMoonStone(ctx: CanvasRenderingContext2D, x: number, y: number, v: View): void {
  if (x + 260 < v.x || x - 260 > v.x + v.w || y + 60 < v.y) return;
  const top = Math.min(y - 900, v.y - 40);
  for (const [col, a, b, c] of [['#3a4a5a', 232, 168, 196], ['#5a6e82', 176, 120, 142], ['#74899d', 130, 82, 100]] as const) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - a, y + 60); ctx.quadraticCurveTo(x - b, y - 120, x - c, y - 420); ctx.lineTo(x - c, top); ctx.lineTo(x + c, top); ctx.lineTo(x + c, y - 420); ctx.quadraticCurveTo(x + b, y - 120, x + a, y + 60); ctx.fill(); }
}
/** the end, on the trunk: his own small shadow, and `since` s after he came down the other hangs itself up beside it, upside down. Hardly there: ONLY ITS EDGE CATCHES THE MOON, ONCE, running
 *  down it from foot to head, and then it is gone (the lead, 12-24: a black shape read as a moth cut out) */
export function drawHanging(ctx: CanvasRenderingContext2D, x: number, y: number, since: number): void {
  const H = HANG, k = (from: number, over: number) => { const u = Math.max(0, Math.min(1, (since - from) / over)); return u * u * (3 - 2 * u); }, folds = k(H.from, H.up), there = folds * (1 - k(H.till, H.gone));
  ctx.save(); ctx.fillStyle = 'rgba(12, 18, 26, 0.55)';
  ctx.beginPath(); ctx.ellipse(x - 34, y - 62, 24, 36, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x - 30, y - 106, 21, 0, 7); ctx.fill();
  if (there > 0) {
    ctx.translate(x + 66, y - 230 - 90 * (1 - folds) * (1 - folds)); ctx.rotate(Math.PI); ctx.scale(0.95, 1.15);
    wings(ctx, 0.36 + 0.64 * (1 - folds)); ctx.globalAlpha *= there; ctx.fillStyle = 'rgba(20, 30, 44, 0.2)'; ctx.fill();
    // (the light on its edge: a short bright stretch of it, going down)
    const at = 110 - 230 * Math.max(0, Math.min(1, (since - H.glint) / H.runs)), g = ctx.createLinearGradient(0, at + 46, 0, at - 46);
    g.addColorStop(0, 'rgba(226, 240, 255, 0)'); g.addColorStop(0.5, 'rgba(236, 246, 255, 1)'); g.addColorStop(1, 'rgba(226, 240, 255, 0)');
    ctx.strokeStyle = g; ctx.lineWidth = 3.2; ctx.lineJoin = 'round'; ctx.stroke();
  }
  ctx.restore();
}
export const HANG = { from: 0.9, up: 0.7, glint: 1.5, runs: 1.6, till: 3.4, gone: 0.5, ends: 5 } as const;
/** A LIT WINDOW in a tree behind the highest crown, somebody walking up and down in it: eleven steps, a turn, eleven back. Seen from the wave before, and only from high up: `on` px along
 *  from that wave's crown he is `high` px over it. It is what a high swoop is for */
export function drawWindow(ctx: CanvasRenderingContext2D, c: Crest, on: number, high: number, t: number): void {
  const k = Math.max(0, Math.min(1, (high - 40) / 80)) * Math.max(0, Math.min(1, (on + 160) / 120)) * Math.max(0, Math.min(1, (760 - on) / 160));
  const step = 11 * 0.5, u = (t % (2 * step)) / step, walk = u < 1 ? u : 2 - u, g = ctx.globalAlpha;
  ctx.save(); ctx.translate(c.x - 330, c.y - 130);
  // (the far tree it is in, always there)
  ctx.fillStyle = '#141d2b'; ctx.beginPath(); ctx.moveTo(-62, 900); ctx.quadraticCurveTo(-48, 60, -78, -70); ctx.quadraticCurveTo(0, -150, 78, -70); ctx.quadraticCurveTo(48, 60, 66, 900); ctx.fill();
  if (k <= 0) { ctx.restore(); return; }
  ctx.globalAlpha = g * k;
  ctx.fillStyle = 'rgba(255, 205, 110, 0.16)'; ctx.beginPath(); ctx.arc(0, 0, 70, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, 48, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.roundRect(-30, -24, 60, 46, 14); ctx.fill();
  ctx.fillStyle = '#4a3420'; ctx.beginPath(); ctx.ellipse(-18 + 36 * walk, 9, 6, 13, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(-18 + 36 * walk, -8 - Math.abs(Math.sin(t * Math.PI * 2)) * 1.5, 6, 0, 7); ctx.fill();
  ctx.strokeStyle = '#2b2018'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-30, -24, 60, 46, 14); ctx.stroke();
  ctx.restore();
}
