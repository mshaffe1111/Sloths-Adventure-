/**
 * emberArt — HOW FIRE LOOKS WHILE IT IS GRAY (ENG-W9FIRE; World 9's sketches): a coal, its shadow, the light in the dark before it comes, and its sparks. All drawn by code, for a gray toy: the paint
 * comes when the levels are judged. A coal is told from a stone by its SHAPE and its movement, not only by its color: a cracked round lump with a tongue of flame that streams away behind it.
 */
import { inEmber, paintEmber, paintGlow } from './emberPaint.ts';
export const EMBER = { rock: '#3a2c2a', crack: '#ffb347', heart: '#ffe9a8', flame: '#f5792a', flameIn: '#ffd166', shade: 'rgba(24, 18, 22, 0.34)', glow: '255, 170, 80' } as const;

/** a coal, its middle at (x, y); `vx`, `vy`: the way it goes, its flame streams behind it; `k` 0..1: how gladly it burns; `sq`: squashed on the ground (1: round) */
export function drawEmber(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, vx: number, vy: number, t: number, k = 0.6, sq = 1): void {
  if (inEmber()) { paintEmber(ctx, x, y, r, vx, vy, t, k, sq); return; } // (in paint: ART-W6)
  const v = Math.hypot(vx, vy), a = v > 30 ? Math.atan2(-vy, -vx) : -Math.PI / 2, long = r * (1.25 + Math.min(1.7, v / 260)) * (0.75 + 0.5 * k), lick = Math.sin(t * 19) * 0.16;
  ctx.save();
  ctx.translate(x, y);
  ctx.save();
  ctx.rotate(a + lick * 0.4);
  for (const [w, l, c] of [[0.98, 1, EMBER.flame], [0.6, 0.66, EMBER.flameIn]] as const) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(0, -r * w); ctx.quadraticCurveTo(long * l * 0.6, -r * w * (0.9 + lick), r * 0.4 + long * l, r * lick * 2); ctx.quadraticCurveTo(long * l * 0.6, r * w * (0.9 - lick), 0, r * w);
    ctx.fill();
  }
  ctx.restore();
  ctx.scale(2 - sq, sq);
  ctx.rotate((x / (r * 2.4)) % (Math.PI * 2));
  ctx.fillStyle = EMBER.rock;
  ctx.beginPath();
  for (let i = 0; i < 9; i++) { const q = (i / 9) * Math.PI * 2, d = r * (i % 2 ? 0.93 : 1.04); if (i) ctx.lineTo(Math.cos(q) * d, Math.sin(q) * d); else ctx.moveTo(d, 0); }
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = k > 0.75 ? EMBER.heart : EMBER.crack; ctx.lineWidth = Math.max(2, r * (0.14 + 0.1 * k)); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-r * 0.72, -r * 0.2); ctx.lineTo(-r * 0.2, r * 0.12); ctx.lineTo(r * 0.05, -r * 0.42); ctx.lineTo(r * 0.62, -r * 0.3); ctx.moveTo(-r * 0.2, r * 0.12); ctx.lineTo(r * 0.16, r * 0.7); ctx.stroke();
  ctx.restore();
}
/** its shadow on the ground at (x, y), `k` 0..1: how near it is (small and pale while it is far) */
export function drawEmberShadow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, k: number): void {
  ctx.fillStyle = EMBER.shade;
  ctx.beginPath(); ctx.ellipse(x, y + 3, r * (0.55 + 0.75 * k), 3 + 3.5 * k, 0, 0, Math.PI * 2); ctx.fill();
}
/** light in the dark at (x, y): three soft rings, no gradient (`k` 0..1) */
export function drawGlow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, k: number): void {
  if (k <= 0) return;
  if (inEmber()) { paintGlow(ctx, x, y, r, k); return; }
  for (const [s, a] of [[1, 0.16], [0.66, 0.22], [0.36, 0.42]] as const) { ctx.fillStyle = `rgba(${EMBER.glow}, ${(a * Math.min(1, k)).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, r * s, 0, Math.PI * 2); ctx.fill(); }
}

/** sparks and rings of dust: made by an event, gone in half a second. `made` counts every burst (a test reads it: World 5 paid for dust that was never there) */
export class Sparks {
  made = 0;
  private readonly list: Array<{ x: number; y: number; vx: number; vy: number; t: number; T: number; r: number; dust: boolean }> = [];
  burst(x: number, y: number, n: number, v: number, dust = false, up = 0.4) {
    this.made++;
    for (let i = 0; i < n && this.list.length < 90; i++) { const a = (i / n) * Math.PI * 2 + (this.made % 7) * 0.4, s = v * (0.55 + ((i * 7 + this.made * 3) % 10) / 14); this.list.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * (dust ? 0.25 : 1) - v * up, t: 0, T: 0.32 + ((i * 3) % 5) * 0.05, r: dust ? 6 : 3.6, dust }); }
  }
  step(dt: number) { for (let i = this.list.length - 1; i >= 0; i--) { const q = this.list[i]; q.t += dt; if (q.t >= q.T) { this.list.splice(i, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.dust ? 120 : 620) * dt; } }
  draw(ctx: CanvasRenderingContext2D) {
    for (const q of this.list) { const u = q.t / q.T; ctx.fillStyle = q.dust ? `rgba(120, 116, 122, ${(0.5 * (1 - u)).toFixed(2)})` : u < 0.4 ? EMBER.heart : EMBER.flame; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (q.dust ? 0.8 + u : 1 - 0.7 * u), 0, Math.PI * 2); ctx.fill(); }
  }
  get live(): number { return this.list.length; }
}
/** the small leaves on a branch, from `x0` to `x1`: in a breath of `wind` they all lie over the way it goes */
export function branchLeaves(ctx: CanvasRenderingContext2D, r: { x0: number; x1: number; y: number }, x0: number, x1: number, t: number, wind: boolean) {
  ctx.strokeStyle = '#7fa06a'; ctx.fillStyle = '#7fa06a'; ctx.lineWidth = 3;
  for (let x = r.x0 + 60; x < r.x1 - 20; x += 124) { if (x < x0 || x > x1) continue; const a = wind ? -1.05 + 0.14 * Math.sin(t * 26 + x) : 0.12 * Math.sin(t * 1.7 + x), s = x + Math.sin(a) * 26, y = r.y - Math.cos(a) * 26; ctx.beginPath(); ctx.moveTo(x, r.y); ctx.quadraticCurveTo(x, r.y - 14, s, y); ctx.stroke(); ctx.beginPath(); ctx.ellipse(s, y, 9, 4.5, a - Math.PI / 2, 0, Math.PI * 2); ctx.fill(); }
}
