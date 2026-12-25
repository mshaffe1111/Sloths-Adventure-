/**
 * swoopArt — the treetops he flies over (swoop.ts; ENG-SWIM). GRAY STAND-INS, code-drawn, to be painted if the flying is fun: one picture a wave, baked once, stamped.
 */
import { bedsOn, crestsOf, SWOOP_ENDS, treetopsOf, type Crest, type SwoopRow, type Treetops } from './swoop.ts';
import { hemReady, layBehind, layGaps, layHem } from './swoopTops.ts';
import { farReady, paintWindow, sheStands } from './swoopFar.ts';
import { glow } from './swoopGlow.ts';
import { greatReady, paintBed, paintGreat } from './swoopGreat.ts';
import { paintSleeper, sleepersReady, type Kin } from './swoopSleepers.ts';

/** px of picture over the highest leaf; how far down it goes under the deepest dip; its sharpness; how far a clump sits from the next */
const OVER = 70, UNDER = 520, DENSITY = 0.8, EVERY = 38;
interface Pic { c: HTMLCanvasElement; x0: number; x1: number; y0: number; y1: number }
let baked = new WeakMap<SwoopRow, Pic[]>();
const DEEP = '#10161c';
/** the dark inside the painted wood */
const NIGHT = [9, 15, 28] as const, INSIDE = 28;
/** how dark the wood is so far (px) under the line from crown to crown */
const DARK = [[0, 0], [91, 0.03], [260, 0.3], [468, 0.5], [780, 0.62], [1300, 0.74]] as const, GRID = 6;
/** THE LOWEST LEAVES OF A VALLEY LIE IN THE MOON (W8-PITCH-2 and the lead, 12-25: in gray there was a clear line, in paint nobody saw where he would hit, or when to open; and upright a third of the phone was black).
 *  The dark keeps off them: whole for `keeps` px under the line he hits, gone `fades` px deeper, `dim` of it even there. And the moon lays a light of its own on them, `lit` px down: `moon` on a side, `floor` more where it
 *  runs level (that is where he would hit), the more the deeper; nothing at a crown, which is light anyway, however deep it lies (the last bed got a white patch) */
const EDGE = { keeps: 34, fades: 150, dim: 0.05, moon: 0.42, floor: 0.5, level: 1.6, lit: 88 } as const;
function bake(r: SwoopRow): Pic[] {
  const c = crestsOf(r), T = treetopsOf(r), out: Pic[] = [];
  const clumps: Array<{ x: number; y: number; s: number; k: number }> = [];
  for (let x = c[0].x - SWOOP_ENDS - 1420, k = 0, far = 0; x < c[c.length - 1].x + c[c.length - 1].flat[1] + 2020; x += 2) { const s = T.slope(x); far += 2 * Math.hypot(1, s); if (far >= EVERY) { far = 0; clumps.push({ x, y: T.at(x), s, k: k++ }); } }
  const cuts = [c[0].x - SWOOP_ENDS - 1300, ...c.map((q) => q.x), c[c.length - 1].x + c[c.length - 1].flat[1] + 1900];
  // (how deep each picture goes; and where two meet, the higher of the two feet: to there both go down into one dark, or the deeper one showed its crowns beside the other's end)
  const foot = cuts.slice(1).map((x1, i) => { let lo = -1e9; for (let x = cuts[i]; x <= x1 + (hemReady() ? 700 : 0); x += 10) lo = Math.max(lo, T.at(x)); return lo + UNDER; }), meet = cuts.map((_, i) => Math.min(foot[i - 1] ?? 1e9, foot[i] ?? 1e9));
  for (let i = 0; i < cuts.length - 1; i++) {
    const x0 = cuts[i], x1 = cuts[i + 1]; let hi = 1e9;
    for (let x = x0; x <= x1; x += 10) hi = Math.min(hi, T.at(x));
    // (the wood before the first hill goes down as deep as what comes after it: its foot was dark where the next picture's was not, a seam from top to bottom)
    const y0 = hi - OVER, y1 = foot[i], pic = document.createElement('canvas');
    pic.width = Math.ceil((x1 - x0) * DENSITY); pic.height = Math.ceil((y1 - y0) * DENSITY);
    const g = pic.getContext('2d')!;
    g.scale(DENSITY, DENSITY); g.translate(-x0, -y0);
    if (hemReady()) layBehind(g, T, c, x0, x1);
    g.fillStyle = hemReady() ? `rgb(${NIGHT.join()})` : DEEP; g.beginPath(); g.moveTo(x0 - 5, y1);
    // (in paint the dark keeps so far from the edge whichever way it lies, measured across it: straight down, it stood as black nicks between the leaves of a steep side and left the foot of a dip open)
    const inside = (x: number): number => { let y = -1e9; for (let u = -INSIDE; u <= INSIDE; u += 4) y = Math.max(y, T.at(x + u) + Math.sqrt(INSIDE * INSIDE - u * u)); return y; };
    for (let x = x0 - 5; x <= x1 + 5; x += 5) g.lineTo(x, hemReady() ? inside(x) : T.at(x) + 14);
    g.lineTo(x1 + 5, y1); g.fill();
    if (hemReady()) {
      layHem(g, T, c[0].x - SWOOP_ENDS - 1420, x0, x1, DENSITY);
      // (the moon stands over the wood: its crowns are light, its dips dark, down to one same dark: measured from the line from crown to crown, so that two pictures meet with no seam)
      const p = c[i - 1] ?? c[0], q = c[i] ?? c[c.length - 1], [r0, g0, b0] = NIGHT, i_ = i;
      // (both, the dark and the moon, are worked out on a coarse grid, a dot every GRID px, and laid on smoothly: strip by strip they took longer than the whole wood)
      const w = Math.ceil((x1 - x0) / GRID) + 2, h = Math.ceil((y1 - y0) / GRID) + 2, shade = document.createElement('canvas'), moon = document.createElement('canvas'); shade.width = moon.width = w; shade.height = moon.height = h;
      const sg = shade.getContext('2d')!, mg = moon.getContext('2d')!, S = sg.createImageData(w, h), M = mg.createImageData(w, h); let up = h, low = -1;
      for (let i = 0; i < w; i++) {
        const x = x0 + (i - 0.5) * GRID, y = p.y + (q.y - p.y) * Math.max(0, Math.min(1, (x - p.x) / Math.max(1, q.x - p.x))), top = T.at(x), s = Math.abs(T.slope(x)), m = 1 / Math.hypot(1, s), far = EDGE.lit / Math.max(0.35, m);
        const off = [-48, -24, 0, 24, 48].reduce((n, d) => n + (T.crown(x + d) ? 0 : 0.2), 0), deep = Math.max(0, Math.min(1, (top - y - 60) / 260)) * off * (EDGE.moon * Math.min(1, m * 1.6) + EDGE.floor * Math.max(0, 1 - s / EDGE.level));
        const end = meet[i_] + (meet[i_ + 1] - meet[i_]) * Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));
        for (let j = 0, k = 1; j < h; j++) {
          const Y = y0 + (j - 0.5) * GRID, at = Y - y, d = Y - top, o = (j * w + i) * 4, u = Math.max(0, Math.min(1, (d * m - EDGE.keeps) / EDGE.fades)); while (k < DARK.length - 1 && at > DARK[k][0]) k++;
          const [a0, v0] = DARK[k - 1], [a1, v1] = DARK[k], a = (v0 + (v1 - v0) * Math.max(0, Math.min(1, (at - a0) / (a1 - a0)))) * (EDGE.dim + (1 - EDGE.dim) * u * u * (3 - 2 * u)), z = Math.max(0, Math.min(1, (Y - end + 210) / 200)), l = d < -40 || d > far ? 0 : (1 - Math.max(0, d) / far) ** 1.4 * deep;
          S.data[o] = r0; S.data[o + 1] = g0; S.data[o + 2] = b0; S.data[o + 3] = (1 - (1 - a) * (1 - z)) * 255; M.data[o] = 112; M.data[o + 1] = 128; M.data[o + 2] = 140; M.data[o + 3] = l * 255; if (l > 0.01) { up = Math.min(up, j); low = Math.max(low, j); }
        }
      }
      sg.putImageData(S, 0, 0); mg.putImageData(M, 0, 0); g.globalCompositeOperation = 'source-atop'; g.drawImage(shade, x0 - GRID, y0 - GRID, w * GRID, h * GRID);
      // (the moon brings the leaves themselves out, light for light, their darks stay dark; cut to the leaves first: laid straight on, it lay on the sky beside them too)
      if (low >= up) {
        const cut = document.createElement('canvas'), k = cut.getContext('2d')!, t = Math.max(0, Math.floor((up - 2) * GRID * DENSITY)); cut.width = pic.width; cut.height = Math.min(pic.height, Math.ceil((low + 2) * GRID * DENSITY)) - t;
        k.drawImage(moon, -GRID * DENSITY, -GRID * DENSITY - t, w * GRID * DENSITY, h * GRID * DENSITY); k.globalCompositeOperation = 'destination-in'; k.drawImage(pic, 0, -t);
        g.save(); g.resetTransform(); g.globalCompositeOperation = 'color-dodge'; g.drawImage(cut, 0, t); g.restore(); cut.width = 0;
      }
      shade.width = moon.width = 0; g.globalCompositeOperation = 'source-over'; layGaps(g, T, c, x0, x1);
      out.push({ c: pic, x0, x1, y0, y1 }); continue;
    }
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
  return out;
}
/** THE SAME WOOD IS BAKED ONCE, however often he starts again: each start lays a row of its own, so it is known by what is in it. The last one is held loosely: with its level gone it goes too */
let before: { key: string; row: WeakRef<SwoopRow> } | null = null;
function woodOf(r: SwoopRow): Pic[] {
  const hem = hemReady(); if (hem && !hemmed) { hemmed = true; baked = new WeakMap(); before = null; } // (the leaves are in: it is baked again, in paint)
  const had = baked.get(r); if (had) return had;
  const key = JSON.stringify(r), old = before?.key === key ? before.row.deref() : undefined, pics = (old && baked.get(old)) ?? bake(r);
  baked.set(r, pics); before = { key, row: new WeakRef(r) }; return pics;
}
export const warmTreetops = (r: SwoopRow): void => { if (typeof document !== 'undefined' && hemReady()) woodOf(r); }; // (the crowns not in yet: baked at the first draw, never a stand-in first and then again)
let hemmed = false;
export function drawTreetops(ctx: CanvasRenderingContext2D, r: SwoopRow, v: { x: number; y: number; w: number; h: number }): void {
  for (const q of woodOf(r)) {
    if (q.x1 < v.x || q.x0 > v.x + v.w) continue;
    ctx.drawImage(q.c, q.x0, q.y0, q.x1 - q.x0 + 0.5, q.y1 - q.y0);
    if (q.y1 < v.y + v.h) { ctx.fillStyle = hemmed ? `rgb(${NIGHT.join()})` : DEEP; ctx.fillRect(q.x0, q.y1 - 3, q.x1 - q.x0 + 0.5, v.y + v.h - q.y1 + 4); }
  }
}

type View = { x: number; y: number; w: number; h: number };
/** THE PLAIN GRAY SKETCH (the stage laid `gray`, pieces/grayPiece.ts; the lead, 12-24: nothing goes to Matt with a stand-in on a painted ground): flat tones on its flat night, no paint */
export const SKETCH = { hill: '#5c5c66', rim: '#8e8e9a', trunk: '#73737f', far: '#2a2a31', moon: '#a4a4ae' } as const;
/** the moon a plain disc, drifting slowly back past him; `along` 0 at the start, 1 at the end */
export function sketchMoon(ctx: CanvasRenderingContext2D, v: View, along: number): void {
  const up = v.h > v.w, r = up ? v.w * 0.24 : v.h * 0.24;
  ctx.fillStyle = SKETCH.moon; ctx.beginPath(); ctx.arc(v.x + v.w * (up ? 0.62 - 0.56 * along : 0.34 - 0.3 * along), v.y + v.h * (up ? 0.33 : 0.3), r, 0, 7); ctx.fill();
}
/** the treetops as plain hills, the same outline */
export function sketchHills(ctx: CanvasRenderingContext2D, T: Treetops, v: View, /** they begin here (x) */ from = -Infinity): void {
  const x0 = Math.max(from, Math.floor((v.x - 20) / 10) * 10), x1 = v.x + v.w + 20, low = v.y + v.h + 20;
  if (x1 <= x0) return;
  ctx.beginPath(); ctx.moveTo(x0, low); for (let x = x0; x <= x1; x += 10) ctx.lineTo(x, Math.min(low, T.at(x))); ctx.lineTo(x1, low); ctx.closePath(); ctx.fillStyle = SKETCH.hill; ctx.fill();
  ctx.beginPath(); for (let x = x0; x <= x1; x += 10) { const y = T.at(x) + 3; if (x === x0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.strokeStyle = SKETCH.rim; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke();
}
/** somebody asleep, his feet at (x, y): a ball that breathes. `woke` under 0: asleep; else so long awake (s), eyes on `at`. `shove` over 0: that long since they shoved */
export function drawSleeper(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, woke: number, shove: number, at: number, /** one eye open, 0 to 1 (swoopSleepers.ts peekAt) */ peeks = 0, /** him on his belly, 1 now to 0 gone */ sat = 0, /** his place in the family: in paint; none: the gray one */ kin?: Kin): void {
  if (kin && sleepersReady()) return paintSleeper(ctx, x, y, t, woke, shove, at, peeks, sat, kin);
  const awake = woke >= 0, br = awake ? 0 : Math.sin(t * 1.7 + x * 0.05), up = awake ? Math.min(1, woke / 0.12) : 0, push = shove > 0 && shove < 0.3 ? Math.sin((shove / 0.3) * Math.PI) : 0, d = Math.sign(at - x) || 1;
  ctx.save(); ctx.translate(x + d * 16 * push, y + 5); ctx.scale(1 + 0.03 * br - 0.08 * up + 0.2 * sat, 1 - 0.05 * br + 0.24 * up + 0.12 * push - 0.34 * sat);
  ctx.fillStyle = '#8c98a3'; ctx.strokeStyle = '#2b353e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, -21, 27, 22, 0, 0, 7); ctx.fill(); ctx.stroke();
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 15, -40, 7, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#c3ccd4'; ctx.beginPath(); ctx.ellipse(0, -19, 17, 13, 0, 0, 7); ctx.fill();
  if (awake) for (const s of [-1, 1]) { ctx.fillStyle = '#fff6c9'; ctx.beginPath(); ctx.arc(s * 8, -26, 6.5, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#151b20'; ctx.beginPath(); ctx.arc(s * 8 + d * 2.2, -26, 2.8, 0, 7); ctx.fill(); }
  else { ctx.lineWidth = 2.4; for (const s of [-1, 1]) { if (peeks > 0.1 && s === d) { ctx.fillStyle = '#fff6c9'; ctx.beginPath(); ctx.ellipse(s * 8, -26, 5.5, 5.5 * peeks, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#151b20'; ctx.beginPath(); ctx.ellipse(s * 8 + d * 1.6, -25, 2.4, 2.4 * peeks, 0, 0, 7); ctx.fill(); continue; } ctx.beginPath(); ctx.arc(s * 8, -27, 4.5, 0.25, Math.PI - 0.25); ctx.stroke(); } }
  ctx.restore();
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
let shade: HTMLCanvasElement | null = null;
/** HIS SHADOW IN PAINT: it darkens the leaves themselves and nothing else, to the last tip of them, and never the air beside a steep side (the lead, 12-24: cut off flat it showed). The wood round
 *  the place is taken out of its baked picture, a soft patch laid into it, and it is put back. False: not baked yet */
export function paintOwnShadow(ctx: CanvasRenderingContext2D, r: SwoopRow, T: Treetops, x: number, h: number, open = 1): boolean {
  const pics = baked.get(r); if (!pics || !hemmed) return false;
  const W = 240, H = 170, k = Math.max(0.25, 1 - h / 700), s = T.slope(x), n = Math.hypot(1, s), y = T.at(x), x0 = Math.round(x - W / 2 - (s / n) * 20), y0 = Math.round(y - 60);
  if (!shade) { shade = document.createElement('canvas'); shade.width = W; shade.height = H; }
  const g = shade.getContext('2d')!; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
  for (const q of pics) if (q.x1 > x0 && q.x0 < x0 + W) {
    const a = Math.max(q.x0, x0), b = Math.min(q.x1 + 0.5, x0 + W), t = Math.max(q.y0, y0), u = Math.min(q.y1, y0 + H); if (b <= a || u <= t) continue;
    const kx = q.c.width / (q.x1 - q.x0), ky = q.c.height / (q.y1 - q.y0); g.drawImage(q.c, (a - q.x0) * kx, (t - q.y0) * ky, (b - a) * kx, (u - t) * ky, a - x0, t - y0, b - a, u - t);
  }
  g.globalCompositeOperation = 'source-atop'; g.translate(x - x0 - (s / n) * 10, y - y0 + 10 / n); g.rotate(Math.atan(s)); g.scale((24 + 46 * k) * (0.6 + 0.7 * open), 16 + 18 * k);
  glow(g, 'his shadow', [[0, 3, 7, 16, 1], [0.55, 3, 7, 16, 0.8], [1, 3, 7, 16, 0]], 0, 0, 1, 1, 0.3 + 0.42 * k); // (baked once: it was a gradient made anew in every frame)
  ctx.drawImage(shade, x0, y0); return true;
}
/** his own small shadow, right under him: small and pale when he is high, broad and dark when he is near (`h` px over the leaves) */
export function drawOwnShadow(ctx: CanvasRenderingContext2D, T: Treetops, x: number, h: number, /** how far his leaf is open */ open = 1): void {
  const k = Math.max(0.25, 1 - h / 700), g = ctx.globalAlpha;
  ctx.globalAlpha = g * (0.25 + 0.45 * k); ctx.fillStyle = '#05080c';
  layShadow(ctx, T, x, (18 + 42 * k) * (0.55 + 0.75 * open), (u) => 4 + (7 + 13 * k) * Math.sqrt(Math.max(0, 1 - u * u)));
  ctx.globalAlpha = g;
}
/** one beat of her wings every so often (s); heard too, swoopPiece.ts */
export const BEATS = 2.4;
/** THE SECOND SHADOW on the leaves at x, `high` px under the one who throws it. ONE WHOLE SHAPE, never bent to the leaves (the lead and W8-PITCH-2, 12-24: bent it read as a crack): two wings,
 *  spread along the slope and tilted with it as a whole while he should hold; folded, a slim dart with its head down the slope when he should let go. Its edge is moonlit, and once in a while
 *  the wings beat, so the eye knows it lives. Where the leaves lie under the picture it lies flat along the picture's foot: it is never out of sight */
export function drawBigShadow(ctx: CanvasRenderingContext2D, T: Treetops, x: number, high: number, open: number, t: number, v: View, /** in paint: the wood she lies on */ wood?: SwoopRow): void {
  const R = 95, a = T.at(x - R), b = T.at(x + R), lean = Math.max(-1.05, Math.min(1.05, Math.atan2(b - a, 2 * R))), on = (T.at(x) * 2 + a + b) / 4 + 50 * Math.cos(lean), foot = v.y + v.h - 50, tilt = lean * Math.max(0, 1 - Math.max(0, on - foot) / 90), k = Math.max(0.78, 1 - high / 2200);
  const q = (t % BEATS) / 0.6, beat = q < 1 ? Math.sin(q * Math.PI) ** 2 : 0, o = 0.2 + 0.8 * open * (1 - 0.45 * beat), shut = 1 - open, down = lean >= 0 ? 1 : -1;
  if (wood && glint(ctx, wood, x - Math.sin(tilt) * 50, Math.min(on, foot), (c) => { c.rotate(tilt + down * shut * (Math.PI / 2)); c.scale(GLINT.size * k * (0.95 + 0.2 * shut), GLINT.size * k * (0.9 + 0.3 * shut)); wings(c, o); })) return;
  ctx.save();
  // (in on the leaves, not out over the air beside them)
  ctx.translate(x - Math.sin(tilt) * 50, Math.min(on, foot));
  ctx.rotate(tilt + down * shut * (Math.PI / 2)); ctx.scale(k * (0.95 + 0.2 * shut), k * (0.9 + 0.3 * shut)); ctx.lineJoin = 'round';
  wings(ctx, o);
  const g = ctx.globalAlpha;
  ctx.globalAlpha = g * 0.22; ctx.strokeStyle = '#a9c4de'; ctx.lineWidth = 16; ctx.stroke();
  ctx.globalAlpha = g * 0.84; ctx.fillStyle = '#020407'; ctx.fill(); ctx.globalAlpha = g * 0.95;
  ctx.strokeStyle = '#9db6cf'; ctx.lineWidth = 4; ctx.stroke();
  ctx.restore();
}
/** IT HAS TO BE SEEN TO BE FOLLOWED, on leaves as dark as itself (the lead, 12-24: "the leaves glint in the moonlight round her outline"): round her the wood's own leaves shine out, softly to nothing, and never
 *  the air beside them. The same baked wood once more, cut out by a soft round in a small canvas of its own and laid on itself with `lighter`: no clip, no blend that has to read the picture back. And she herself lies on
 *  leaves only: her outline cut out of the same wood. `path`: her outline, drawn round (0, 0) */
const GLINT = { reach: 205, sharp: 0.75, bright: [1, 0.4], /** calm and even inside, a deep blue with a fifth of the leaves through it (ART-W6 and W8-PITCH-2, 12-25: with the glint inside her too she broke up on the needles; in plain black she was a hole) */ dark: 0.8, /** so much smaller than on the gray hills: whole on the crown she lies on, both wings and her ears */ size: 0.72 } as const;
let shine: HTMLCanvasElement | null = null, round: HTMLCanvasElement | null = null;
function glint(ctx: CanvasRenderingContext2D, r: SwoopRow, x: number, y: number, path: (c: CanvasRenderingContext2D) => void): boolean {
  const tiles = baked.get(r); if (!tiles) return false;
  const { reach: R, sharp } = GLINT, side = Math.round(2 * R * sharp);
  if (!shine || !round) {
    shine = document.createElement('canvas'); round = document.createElement('canvas'); shine.width = shine.height = round.width = round.height = side;
    const m = round.getContext('2d')!, l = m.createRadialGradient(side / 2, side / 2, side * 0.2, side / 2, side / 2, side / 2); l.addColorStop(0, 'rgba(0,0,0,1)'); l.addColorStop(0.45, 'rgba(0,0,0,0.75)'); l.addColorStop(1, 'rgba(0,0,0,0)'); m.fillStyle = l; m.fillRect(0, 0, side, side);
  }
  const c = shine.getContext('2d')!, leaves = () => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, side, side); c.setTransform(sharp, 0, 0, sharp, (R - x) * sharp, (R - y) * sharp); for (const q of tiles) if (q.x1 > x - R && q.x0 < x + R && q.y1 > y - R && q.y0 < y + R) c.drawImage(q.c, q.x0, q.y0, q.x1 - q.x0, q.y1 - q.y0); };
  leaves(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-in'; c.drawImage(round, 0, 0);
  // (round her only, never inside her)
  c.setTransform(sharp, 0, 0, sharp, R * sharp, R * sharp); c.globalCompositeOperation = 'destination-out'; path(c); c.fillStyle = '#000'; c.fill();
  const g = ctx.globalAlpha; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const b of GLINT.bright) { ctx.globalAlpha = g * b; ctx.drawImage(shine, x - R, y - R, 2 * R, 2 * R); }
  leaves(); c.globalCompositeOperation = 'source-in'; c.translate(x, y); path(c); c.fillStyle = '#050d20'; c.fill();
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = g * GLINT.dark; ctx.drawImage(shine, x - R, y - R, 2 * R, 2 * R); ctx.restore(); return true;
}
/** THE BIG ONE IS A BAT (the lead, 12-24; in 8-10 she says so): one half of its outline from between the ears to the tail, spread and folded, x out from its middle, its head up the page */
const BAT = {
  // (a small round head, two small points set apart: ART-W6's outline of her, swoopFar.ts sheStands; upright ears on a broad cape would be somebody else)
  top: -64, ear: [[6.4, -62.6], [16.6, -74], [15.8, -63]], cheek: [14.4, -51], neck: [12.4, -40.4],
  /** the wing's wrist, its pointed tip, the fingers' ends along the lower edge, the tail */
  spread: { wrist: [64, -70], tip: [152, -8], fingers: [[106, 24], [66, 32], [30, 38]], tail: [0, 58] },
  folded: { wrist: [23, -47], tip: [14.6, 69], fingers: [[9.4, 70], [6, 74.6], [3, 78.5]], tail: [0, 76] },
  /** folded, the skin lies round her: this is how far out it is pulled on its way from wrist to tip */
  cape: [33, -4],
} as const;
/** the outline of the bat: `open` 1 its wings spread, 0.2 and less folded along it */
function wings(ctx: CanvasRenderingContext2D, open: number): void {
  const k = Math.max(0, Math.min(1, (open - 0.2) / 0.8)), at = (a: readonly number[], b: readonly number[]): [number, number] => [b[0] + (a[0] - b[0]) * k, b[1] + (a[1] - b[1]) * k], S = BAT.spread, F = BAT.folded;
  const wrist = at(S.wrist, F.wrist), tip = at(S.tip, F.tip), ends = [...S.fingers.map((q, i) => at(q, F.fingers[i])), at(S.tail, F.tail)];
  ctx.beginPath();
  for (const s of [1, -1]) {
    const to = (x: number, y: number) => ctx.lineTo(s * x, y), bow = (cx: number, cy: number, x: number, y: number) => ctx.quadraticCurveTo(s * cx, cy, s * x, y);
    ctx.moveTo(0, BAT.top); to(BAT.ear[0][0], BAT.ear[0][1]); to(BAT.ear[1][0], BAT.ear[1][1]); to(BAT.ear[2][0], BAT.ear[2][1]);
    bow(BAT.cheek[0] + 3, BAT.cheek[1] - 4, BAT.cheek[0], BAT.cheek[1]); bow(BAT.neck[0] + 4, BAT.neck[1] - 2, BAT.neck[0], BAT.neck[1]);
    bow((BAT.neck[0] + wrist[0]) / 2, (BAT.neck[1] + wrist[1]) / 2 + 9 * k, wrist[0], wrist[1]);
    { const [bx, by] = at([S.wrist[0] + (S.tip[0] - S.wrist[0]) * 0.55, S.wrist[1] + (S.tip[1] - S.wrist[1]) * 0.12], BAT.cape); bow(bx, by, tip[0], tip[1]); }
    // (the skin hung between the fingers: scallops)
    let from = tip; for (const e of ends) { const mx = (from[0] + e[0]) / 2, my = (from[1] + e[1]) / 2; bow(mx + (wrist[0] - mx) * 0.2 * k, my + (wrist[1] - my) * 0.26 * k, e[0], e[1]); from = e; }
  }
}
/** a great trunk behind the last bed, the moon full on it: both their shadows fall there */
export function drawMoonStone(ctx: CanvasRenderingContext2D, x: number, y: number, v: View, flat = false, /** the crown with the bed (in paint: the hollow stands over it), and how it calls him */ c?: Crest, call = 0): void {
  if (c && !flat && greatReady()) { const [a, b] = bedsOn(c).reduce((p, q) => (q[1] - q[0] > p[1] - p[0] ? q : p)); return paintGreat(ctx, c.x + (a + b) / 2, c.y, v, call); }
  if (x + 260 < v.x || x - 260 > v.x + v.w || y + 60 < v.y) return;
  const top = Math.min(y - 900, v.y - 40);
  for (const [col, a, b, c] of flat ? [[SKETCH.trunk, 200, 140, 166]] as const : [['#3a4a5a', 232, 168, 196], ['#5a6e82', 176, 120, 142], ['#74899d', 130, 82, 100]] as const) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - a, y + 60); ctx.quadraticCurveTo(x - b, y - 120, x - c, y - 420); ctx.lineTo(x - c, top); ctx.lineTo(x + c, top); ctx.lineTo(x + c, y - 420); ctx.quadraticCurveTo(x + b, y - 120, x + a, y + 60); ctx.fill(); }
}
/** ON THE GREAT TRUNK, x: the big one comes up it as he comes to the last crest (`up` s since), beats its wings, folds, hangs itself up by its feet and waits, a pale shape: nobody lies over the
 *  bed he has to find (the lead, 12-24). `home` s after he came down, his own small shadow beside it at `his`: ITS EDGE CATCHES THE MOON, ONCE, from foot to head, and then it is gone */
export function drawHanging(ctx: CanvasRenderingContext2D, x: number, y: number, up: number, home: number, his: number, H: { readonly [k in keyof typeof HANG]: number } = HANG, /** so long after he came down she who stands behind him is gone again (s) */ leaves = H.ends - 0.5): void {
  const k = (since: number, from: number, over: number) => { const u = Math.max(0, Math.min(1, (since - from) / over)) || 0; return u * u * (3 - 2 * u); }, here = k(up, 0.15, 0.5) * (1 - k(home, H.till, H.gone));
  ctx.save();
  // (gone from up there, and then somebody stands behind him: twice as tall as he is, only a shadow)
  const stands = Number.isNaN(his) ? 0 : k(home, H.till + H.gone * 0.6, 0.7) * (1 - k(home, leaves, 0.5));
  if (stands > 0) { ctx.save(); ctx.translate(his - 25, y - 82); ctx.scale(1.08, 1.08); sheStands(ctx); ctx.fillStyle = `rgba(12, 18, 26, ${(0.55 * stands).toFixed(3)})`; ctx.fill(); ctx.restore(); }
  if (here > 0) {
    // (up the trunk with three beats, its head up; then over, head down, and folded)
    const rise = k(up, 0, H.climbs), over = k(up, H.climbs, H.turns), folds = k(up, H.climbs + H.turns * 0.6, H.up), beat = Math.sin(Math.min(up, H.climbs) * 11) * (1 - over);
    ctx.translate(x, y - 170 - 240 * rise + 70 * over); ctx.rotate(Math.PI * over); ctx.scale(1.15, 1.1);
    wings(ctx, 0.2 + (0.45 + 0.2 * beat) * (1 - folds)); ctx.globalAlpha *= here; ctx.fillStyle = `rgba(14, 20, 32, ${0.62 - 0.12 * folds})`; ctx.fill();
    // (the light on its edge, a soft long stretch of it, going down: short and bright, on a shape nobody saw, it was broken white lines down the bark, READ-1, 12-25)
    if (home > H.glint) {
      const at = 110 - 230 * Math.max(0, Math.min(1, (home - H.glint) / H.runs)), g = ctx.createLinearGradient(0, at + 110, 0, at - 110);
      g.addColorStop(0, 'rgba(226, 240, 255, 0)'); g.addColorStop(0.5, 'rgba(200, 220, 246, 0.36)'); g.addColorStop(1, 'rgba(226, 240, 255, 0)');
      ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
    }
  }
  ctx.restore();
}
export const HANG = { climbs: 0.9, turns: 0.5, up: 0.5, glint: 0.8, runs: 1.6, till: 2.7, gone: 0.5, ends: 4.3 } as const;
/** and with the way off after it (the lead, 12-24: he waits 1.5 s at most, then the leaf) */
export const HANGS_SHORT = { ...HANG, glint: 0.25, runs: 0.8, till: 1, gone: 0.4, ends: 1.4 } as const;
/** THE LAST GAP is the brightest thing down there and shows how wide it is: the moon falls into it, on the leaves between the sleepers and up in a pale shaft */
export function drawGap(ctx: CanvasRenderingContext2D, c: Crest, v: View, /** it calls him: 1 bright, 0 as ever, under 0 dim */ call = 0, flat = true): void {
  if (!flat && greatReady()) return; // (in paint the hollow is lit: swoopGreat.ts)
  const [a, b] = bedsOn(c).reduce((p, q) => (q[1] - q[0] > p[1] - p[0] ? q : p)), x0 = c.x + a, x1 = c.x + b;
  if (x1 < v.x || x0 > v.x + v.w || c.y - 420 > v.y + v.h) return;
  ctx.save();
  const g = ctx.createLinearGradient(0, c.y, 0, c.y - 420); g.addColorStop(0, `rgba(255, 246, 214, ${(0.5 + 0.45 * call).toFixed(3)})`); if (call > 0) g.addColorStop(0.6, `rgba(255, 246, 214, ${(0.2 + 0.45 * call).toFixed(3)})`); g.addColorStop(1, 'rgba(255, 246, 214, 0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, c.y); ctx.lineTo(x0 + 26, c.y - 420); ctx.lineTo(x1 + 26, c.y - 420); ctx.lineTo(x1, c.y); ctx.fill();
  ctx.restore();
}
/** and on the leaves themselves, over them: a bright pillow from sleeper to sleeper */
export function drawBedLight(ctx: CanvasRenderingContext2D, c: Crest, call = 0, flat = true): void {
  const [a, b] = bedsOn(c).reduce((p, q) => (q[1] - q[0] > p[1] - p[0] ? q : p));
  if (!flat && greatReady()) return paintBed(ctx, c.x + a, c.x + b, c.y, call);
  ctx.save();
  if (call > 0) for (const [w, h] of [[34, 40], [16, 22]]) { ctx.fillStyle = `rgba(255, 236, 160, ${(0.3 * call).toFixed(3)})`; ctx.beginPath(); ctx.roundRect(c.x + a - w, c.y + 4 - h, b - a + 2 * w, 2 * h, h); ctx.fill(); }
  if (call < 0) ctx.globalAlpha *= 1 + 0.75 * call;
  ctx.fillStyle = '#fff3c4'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(c.x + a + 3, c.y - 7, b - a - 6, 22, 11); ctx.fill(); ctx.stroke(); ctx.restore();
}
/** A LIT WINDOW in a tree behind the highest crown, somebody walking up and down in it: eleven steps, a turn, eleven back. Seen from the wave before, and only from high up: `on` px along
 *  from that wave's crown he is `high` px over it. It is what a high swoop is for */
export function drawWindow(ctx: CanvasRenderingContext2D, c: Crest, on: number, high: number, t: number, flat = false): void {
  const k = Math.max(0, Math.min(1, (high - 40) / 80)) * Math.max(0, Math.min(1, (on + 160) / 120)) * Math.max(0, Math.min(1, (760 - on) / 160));
  const step = 11 * 0.5, u = (t % (2 * step)) / step, walk = u < 1 ? u : 2 - u, g = ctx.globalAlpha;
  if (!flat && farReady()) return paintWindow(ctx, c.x - 330, c.y - 130, k, t);
  ctx.save(); ctx.translate(c.x - 330, c.y - 130);
  // (the far tree it is in, always there)
  ctx.fillStyle = flat ? SKETCH.far : '#141d2b'; ctx.beginPath(); ctx.moveTo(-62, 900); ctx.quadraticCurveTo(-48, 60, -78, -70); ctx.quadraticCurveTo(0, -150, 78, -70); ctx.quadraticCurveTo(48, 60, 66, 900); ctx.fill();
  if (k <= 0) { ctx.restore(); return; }
  ctx.globalAlpha = g * k;
  ctx.fillStyle = 'rgba(255, 205, 110, 0.16)'; ctx.beginPath(); ctx.arc(0, 0, 70, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, 48, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.roundRect(-30, -24, 60, 46, 14); ctx.fill();
  ctx.fillStyle = '#4a3420'; ctx.beginPath(); ctx.ellipse(-18 + 36 * walk, 9, 6, 13, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(-18 + 36 * walk, -8 - Math.abs(Math.sin(t * Math.PI * 2)) * 1.5, 6, 0, 7); ctx.fill();
  ctx.strokeStyle = '#2b2018'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-30, -24, 60, 46, 14); ctx.stroke();
  ctx.restore();
}
