/**
 * riseArt — the look of the rising heat (riseHeat.ts, ENG-W5G): NAMED STAND-INS in gray, till World 9's paint. Thin crust is pale, cracked and holds a dot of light; plain rock is dark and whole. The heat
 * is light that climbs: it fills a hole from below, then stands in it; out of a chimney it is a white rush.
 */
import { CEIL } from './ceilingStone.ts';
import { RISE, fullOf, linesOf, openAt, type RiseRow, type RiseRun } from './riseHeat.ts';
type G = CanvasRenderingContext2D;
const C = { rock: '#55555f', rockTop: '#77777f', under: '#3a3a43', thin: '#a9a9b2', thinTop: '#c9c9d0', thinUnder: '#7d7d87', crack: '#6a6a74', joint: '#2c2c33', new: '#26262b', back: '#43434c', back2: '#4b4b55', heat: '#fff6dc' } as const;
const DEEP = 12;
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
        ctx.fillStyle = thin ? C.thin : C.rock; ctx.fillRect(a, y, w, RISE.thick);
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
export function drawHeat(ctx: G, row: RiseRow, ys: readonly number[], run: RiseRun, easy: boolean, t: number): void {
  const full = fullOf(run, easy), a0 = ctx.globalAlpha;
  for (const q of linesOf(run)) {
    const x = row.x + (q.c + 0.5) * RISE.w, foot = ys[q.top - q.n], roof = ys[q.top + 1], high = roof === undefined || ys[q.top] - roof >= RISE.high;
    const head = q.n > 1 ? (roof === undefined ? ys[q.top] - 420 : roof + RISE.thick) : high ? ys[q.top] - RISE.hang - 70 : roof + RISE.thick;
    if (full < 1) {
      // (on its way: a glow that climbs into the hole)
      const h = (foot - ys[q.top] + 6) * full;
      const g = ctx.createLinearGradient(0, foot, 0, foot - h); g.addColorStop(0, 'rgba(255,246,220,0.55)'); g.addColorStop(1, 'rgba(255,246,220,0)');
      ctx.fillStyle = g; ctx.fillRect(x - RISE.half, foot - h, RISE.half * 2, h);
      continue;
    }
    const strong = q.n > 1, tall = foot - head, g = ctx.createLinearGradient(0, foot, 0, head);
    g.addColorStop(0, `rgba(255,246,220,${strong ? 0.75 : 0.42})`); g.addColorStop(0.75, `rgba(255,246,220,${strong ? 0.6 : 0.26})`); g.addColorStop(1, `rgba(255,246,220,${strong || !high ? 0.35 : 0})`);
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
/** the round puff that goes up out of a new hole */
export function drawPuffs(ctx: G, puffs: ReadonlyArray<{ x: number; y: number; t: number }>): void {
  for (const q of puffs) { const u = q.t / 1.3; ctx.save(); ctx.globalAlpha *= 0.8 * (1 - u); ctx.strokeStyle = C.heat; ctx.lineWidth = 9 * (1 - u * 0.5); ctx.beginPath(); ctx.ellipse(q.x, q.y - 130 * u, 24 + 30 * u, 13 + 14 * u, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
}
export const TALL = CEIL.tall;
