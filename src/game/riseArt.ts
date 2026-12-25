/**
 * riseArt — the look of the rising heat (riseHeat.ts, ENG-W5G): NAMED STAND-INS in gray, till World 9's paint. Thin crust is pale, cracked and holds a dot of light; plain rock is dark and whole. The heat
 * is light that climbs: it fills a hole from below, then stands in it; out of a chimney it is a white rush.
 */
import { CEIL } from './ceilingStone.ts';
import { RISE, fullOf, heatFoot, linesOf, openAt, type RiseRow, type RiseRun } from './riseHeat.ts';
type G = CanvasRenderingContext2D;
const C = { rock: '#55555f', rockTop: '#77777f', under: '#3a3a43', thin: '#a9a9b2', thinTop: '#c9c9d0', thinUnder: '#7d7d87', crack: '#6a6a74', joint: '#2c2c33', new: '#26262b', last: '#8b8b95', back: '#43434c', back2: '#4b4b55', heat: '#fff6dc' } as const;
const DEEP = 12;
/** how far beside the shaft's middle the treetops stand that the ring sits down on (px) */
export const TREES = 430;
/** a bit that flies as a crust breaks */
export interface Bit { x: number; y: number; vx: number; vy: number; s: number; t: number }
export function drawCrusts(ctx: G, row: RiseRow, ys: readonly number[], run: RiseRun, bump: ReadonlyMap<string, number>, y0: number, y1: number): void {
  for (let f = 1; f < ys.length; f++) {
    const Y = ys[f];
    if (Y > y1 + 40 || Y < y0 - 40) continue;
    [...row.floors[f - 1].cells].forEach((k, c) => {
      const x = row.x + c * RISE.w, hole = openAt(run, f, c), b = bump.get(`${f}:${c}`) ?? 0, y = Y - Math.sin(Math.min(1, b) * Math.PI) * 5, thin = k === 't';
      const slab = (a: number, w: number) => {
        ctx.fillStyle = thin ? C.thinUnder : C.under; ctx.beginPath(); ctx.moveTo(a, y + RISE.thick); ctx.lineTo(a + w, y + RISE.thick); ctx.lineTo(a + w - 4, y + RISE.thick + DEEP); ctx.lineTo(a + 4, y + RISE.thick + DEEP); ctx.fill();
        ctx.fillStyle = k === 'k' ? C.last : thin ? C.thin : C.rock; ctx.fillRect(a, y, w, RISE.thick);
        ctx.fillStyle = thin ? C.thinTop : C.rockTop; ctx.fillRect(a, y, w, 6);
      };
      const rim = (RISE.w - RISE.hole) / 2, shut = run.shuts.find((q) => q.f === f && q.c === c);
      if (hole) {
        slab(x, rim); slab(x + RISE.w - rim, rim);
        // (crusting over: it grows in from both sides, dark and new)
        if (shut) { const u = Math.min(1, shut.t / RISE.close), w = (RISE.hole / 2) * u; ctx.fillStyle = C.new; ctx.fillRect(x + rim, y + 3, w, RISE.thick - 8); ctx.fillRect(x + RISE.w - rim - w, y + 3, w, RISE.thick - 8); }
        return;
      }
      slab(x, RISE.w);
      if (shut) { ctx.fillStyle = C.new; ctx.globalAlpha *= 1 - shut.t / RISE.close; ctx.fillRect(x + rim, y + 3, RISE.hole, RISE.thick - 8); ctx.globalAlpha /= Math.max(0.001, 1 - shut.t / RISE.close); }
      if (thin) {
        ctx.strokeStyle = C.crack; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.beginPath();
        const m = x + RISE.w / 2; ctx.moveTo(m - 40, y + 9); ctx.lineTo(m - 16, y + 17); ctx.lineTo(m - 4, y + 10); ctx.lineTo(m + 15, y + 21); ctx.lineTo(m + 42, y + 13); ctx.moveTo(m - 4, y + 10); ctx.lineTo(m - 8, y + RISE.thick); ctx.moveTo(m + 15, y + 21); ctx.lineTo(m + 13, y + RISE.thick); ctx.stroke();
      }
      ctx.fillStyle = C.joint; ctx.fillRect(x - 1, y + 6, 2, RISE.thick - 6);
    });
  }
}
/** the shaft's own back wall: dark, so that the heat, which is light, is what he sees */
export function drawBack(ctx: G, row: RiseRow, ys: readonly number[]): void {
  const w = row.floors[0].cells.length * RISE.w, top = ys[ys.length - 1];
  ctx.fillStyle = C.back; ctx.fillRect(row.x, top + 4, w, ys[0] - top - 4);
  ctx.fillStyle = C.back2; for (let c = 1; c < row.floors[0].cells.length; c++) ctx.fillRect(row.x + c * RISE.w - 1, top + RISE.thick, 2, ys[0] - top - RISE.thick);
}
/** the heat in every line of holes, behind him */
export function drawHeat(ctx: G, row: RiseRow, ys: readonly number[], run: RiseRun, easy: boolean, t: number, cork: 'comes' | 'stuck' | null = null): void {
  const full = cork === 'comes' ? 0 : fullOf(run, easy), a0 = ctx.globalAlpha;
  for (const q of linesOf(run)) {
    const x = row.x + (q.c + 0.5) * RISE.w, foot = heatFoot(ys, q), roof = ys[q.top + 1], high = roof === undefined || ys[q.top] - roof >= RISE.high;
    const head = cork && q.n > 1 ? ys[q.top] + 40 : q.n > 1 ? (roof === undefined ? ys[q.top] - 420 : roof + RISE.thick) : high ? ys[q.top] - RISE.hang - 70 : roof + RISE.thick;
    if (full < 1) {
      // (on its way: a glow that climbs into the hole)
      const h = (foot - ys[q.top] + 6) * full;
      const g = ctx.createLinearGradient(0, foot, 0, foot - h); g.addColorStop(0, 'rgba(255,246,220,0.55)'); g.addColorStop(1, 'rgba(255,246,220,0)');
      ctx.fillStyle = g; ctx.fillRect(x - RISE.half, foot - h, RISE.half * 2, h);
      continue;
    }
    const strong = q.n > 1, tall = foot - head, g = ctx.createLinearGradient(0, foot, 0, head);
    g.addColorStop(0, `rgba(255,246,220,${strong ? 0.75 : 0})`); if (!strong) g.addColorStop(0.2, 'rgba(255,246,220,0.42)'); g.addColorStop(0.75, `rgba(255,246,220,${strong ? 0.6 : 0.26})`); g.addColorStop(1, `rgba(255,246,220,${strong || !high ? 0.35 : 0})`);
    ctx.fillStyle = g; ctx.fillRect(x - RISE.half, head, RISE.half * 2, tall);
    ctx.fillStyle = C.heat;
    // (what climbs in it: slow and round out of one hole, long and fast in a chimney)
    const n = strong ? 14 : 8, v = strong ? 900 : 190;
    for (let i = 0; i < n; i++) {
      const u = ((t * v) / tall + i / n + (i % 3) * 0.07) % 1, px = x + (((i * 47) % 97) / 97 - 0.5) * RISE.half * 1.7 + (strong ? 0 : 5 * Math.sin(t * 3 + i)), y = foot - u * tall, fade = Math.min(1, u * 6, (1 - u) * 5);
      ctx.globalAlpha = a0 * fade * (strong ? 0.95 : 0.8);
      if (strong) ctx.fillRect(px - 2.5, y, 5, 54); else { ctx.beginPath(); ctx.arc(px, y, 4 + (i % 3) * 1.5, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.globalAlpha = a0;
  }
}
export function drawBits(ctx: G, bits: readonly Bit[]): void {
  for (const b of bits) { ctx.save(); ctx.globalAlpha *= Math.max(0, 1 - b.t / 0.7); ctx.translate(b.x, b.y); ctx.rotate(b.t * 9 + b.s); ctx.fillStyle = C.thin; ctx.fillRect(-b.s / 2, -b.s / 2, b.s, b.s * 0.7); ctx.restore(); }
}
/** the floor round a hole that blows: it glows, further and further out */
export function drawGlow(ctx: G, row: RiseRow, ys: readonly number[], run: RiseRun, reach: number, t: number): void {
  if (reach <= 0) return;
  const w = row.floors[0].cells.length * RISE.w;
  for (let f = 1; f < ys.length; f++) {
    const c = run.holes[f];
    if (c < 0) continue;
    const m = row.x + (c + 0.5) * RISE.w, a = Math.max(row.x, m - reach), b = Math.min(row.x + w, m + reach), Y = ys[f];
    for (const [x0, x1] of [[a, m - RISE.hole / 2], [m + RISE.hole / 2, b]]) {
      if (x1 <= x0) continue;
      ctx.fillStyle = '#ffd9a8'; ctx.fillRect(x0, Y, x1 - x0, 7);
      ctx.save(); ctx.globalAlpha *= 0.5; ctx.strokeStyle = C.heat; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let x = Math.ceil(x0 / 34) * 34 + 8; x < x1 - 6; x += 34) { const u = (t * 0.9 + x * 0.013) % 1; ctx.globalAlpha = 0.55 * Math.sin(u * Math.PI); ctx.beginPath(); ctx.moveTo(x, Y - 6 - u * 16); ctx.quadraticCurveTo(x + 6, Y - 13 - u * 16, x, Y - 20 - u * 16); ctx.quadraticCurveTo(x - 6, Y - 27 - u * 16, x, Y - 34 - u * 16); ctx.stroke(); }
      ctx.restore();
    }
  }
}
/** the cork: a cross ocelot, round as a pillow, in gray: ears, two slits, a mouth turned down; stuck, he swells and shakes */
export function drawCat(ctx: G, q: { phase: string; t: number; x: number; y: number; vy: number }, sticks: number, t: number): void {
  if (q.phase === 'none') return;
  const u = q.phase === 'stuck' ? Math.min(1, q.t / sticks) : 0, big = 1 + 0.14 * u * u, shake = u > 0.3 ? Math.sin(t * 60) * 3 * u : 0, spin = q.phase === 'flies' ? q.t * 7 : q.phase === 'comes' ? 0.12 * Math.sin(t * 5) : 0;
  ctx.save(); ctx.translate(q.x + shake, q.y - 34); ctx.rotate(q.phase === 'sits' ? 0 : spin); ctx.scale(big, big * (q.phase === 'flies' ? 1.15 : 1));
  ctx.fillStyle = '#d8d2c2'; ctx.strokeStyle = '#26262b'; ctx.lineWidth = 3.5;
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 40, -20); ctx.lineTo(d * 34, -50); ctx.lineTo(d * 12, -34); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0, 0, 56, 38, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#a39c8a'; for (const [x, y] of [[-38, 8], [40, 4], [-28, 22], [30, 22], [-46, -6], [46, -10]]) { ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill(); }
  ctx.lineCap = 'round'; ctx.lineWidth = 4;
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 24, -14); ctx.lineTo(d * 9, -7); ctx.stroke(); ctx.fillStyle = '#26262b'; ctx.beginPath(); ctx.arc(d * 15, -2, 3.5 + 2 * u, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-9, 16); ctx.quadraticCurveTo(0, 8, 9, 16); ctx.stroke();
  ctx.restore();
}
/** what comes back from above, in its order: a sausage, a square, a ring that is nearly one */
export const SMOKES = ['sausage', 'square', 'egg'] as const;
export interface Smoke { kind: (typeof SMOKES)[number]; x: number; y: number; t: number }
/** one shape of smoke about (0, 0) */
function smoke(ctx: G, kind: Smoke['kind'] | 'ring', k: number): void {
  ctx.strokeStyle = '#f1f0ea'; ctx.lineWidth = 15 * k; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
  if (kind === 'sausage') { ctx.lineWidth = 24 * k; ctx.moveTo(-34 * k, 6 * k); ctx.quadraticCurveTo(0, -12 * k, 34 * k, 6 * k); } else if (kind === 'square') ctx.rect(-32 * k, -24 * k, 64 * k, 48 * k);
  else if (kind === 'egg') { ctx.moveTo(-36 * k, 6 * k); ctx.bezierCurveTo(-40 * k, -34 * k, 12 * k, -34 * k, 36 * k, -6 * k); ctx.bezierCurveTo(44 * k, 22 * k, -26 * k, 34 * k, -36 * k, 6 * k); } else ctx.ellipse(0, 0, 58 * k, 22 * k, 0, 0, Math.PI * 2);
  // (a dark edge under it: the last ones float over the pale sky)
  const w = ctx.lineWidth, light = ctx.strokeStyle; ctx.lineWidth = w + 7; ctx.strokeStyle = '#80808b'; ctx.stroke(); ctx.lineWidth = w; ctx.strokeStyle = light; ctx.stroke();
}
export function drawSmoke(ctx: G, all: readonly Smoke[], t: number): void {
  for (const q of all) { const u = q.t / 4; ctx.save(); ctx.globalAlpha *= 0.85 * Math.min(1, u * 5, (1 - u) * 3); ctx.translate(q.x + 8 * Math.sin(t * 1.3), q.y + 170 * u); ctx.rotate(0.08 * Math.sin(t * 1.7)); smoke(ctx, q.kind, 0.85 + 0.25 * u); ctx.restore(); }
}
/** the last floor's crack, round; the ring that comes down on it, just as round; and with him in it, up and away to sit down on the trees */
export function drawThick(ctx: G, row: RiseRow, ys: readonly number[], q: { c: number; t: number; phase: string } | null, him: { x: number; y: number }, t: number): void {
  const Y = ys[ys.length - 1];
  if (!row.floors[row.floors.length - 1].cells.includes('k')) return;
  // (the treetops it will sit down on)
  { const m = row.x + 0.5 * row.floors[0].cells.length * RISE.w + TREES; ctx.fillStyle = '#b4b4bd'; for (const [dx, r] of [[-70, 58], [0, 78], [74, 60]]) { ctx.beginPath(); ctx.arc(m + dx, Y - RISE.out + 98, r, 0, Math.PI * 2); ctx.fill(); } }
  if (!q) return;
  const x = row.x + (q.c + 0.5) * RISE.w;
  if (q.phase === 'crack' || q.phase === 'lies') { ctx.save(); ctx.strokeStyle = C.heat; ctx.globalAlpha *= q.phase === 'lies' ? 1 : 0.5 + 0.3 * Math.sin(t * 9); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 58, Y + 6); ctx.lineTo(x - 50, Y + RISE.thick); ctx.moveTo(x + 58, Y + 6); ctx.lineTo(x + 50, Y + RISE.thick); ctx.moveTo(x - 20, Y + RISE.thick); ctx.lineTo(x - 6, Y + 12); ctx.lineTo(x + 14, Y + 20); ctx.stroke(); ctx.restore(); }
  if (q.phase === 'lifts') { ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = C.heat; ctx.fillRect(x - RISE.half, Y - RISE.out, RISE.half * 2, ys[ys.length - 2] - Y + RISE.out); ctx.restore(); }
  const u = Math.min(1, q.t / RISE.ring), at = q.phase === 'crack' ? [x + 26 * Math.sin((1 - u) * 5), Y - 8 - 330 * (1 - u) ** 1.4] : q.phase === 'lies' ? [x, Y - 8] : q.phase === 'lifts' ? [x, Math.min(Y - 8, him.y - 40)] : null;
  if (at) { ctx.save(); ctx.translate(at[0], at[1]); smoke(ctx, 'ring', 1); ctx.restore(); return; }
  // (off it goes, very proud, and sits down on the treetops)
  const v = Math.min(1, q.t / 3.2), rx = x + (row.x + 0.5 * row.floors[0].cells.length * RISE.w + TREES - x) * v, ry = Y - RISE.out - 40 - 90 * Math.sin(v * Math.PI) + 60 * v;
  ctx.save(); ctx.translate(rx, ry + (v >= 1 ? 3 * Math.sin(t * 2) : 0)); ctx.scale(1 + 0.5 * v, 1 + 0.5 * v); smoke(ctx, 'ring', 1); ctx.restore();
}
/** the round puff that goes up out of a new hole */
export function drawPuffs(ctx: G, puffs: ReadonlyArray<{ x: number; y: number; t: number }>): void {
  for (const q of puffs) { const u = q.t / 1.3; ctx.save(); ctx.globalAlpha *= 0.8 * (1 - u); ctx.strokeStyle = C.heat; ctx.lineWidth = 9 * (1 - u * 0.5); ctx.beginPath(); ctx.ellipse(q.x, q.y - 130 * u, 24 + 30 * u, 13 + 14 * u, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
}
export const TALL = CEIL.tall;
