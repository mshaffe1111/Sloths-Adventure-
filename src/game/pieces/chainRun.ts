/** pieces/chainRun — the chain of monkeys as it runs (chain.ts has the rule), a part of the troop's piece (troopPiece.ts): who is on, who reaches, and how it is drawn in gray */
import { CHAIN, beatOf, chainAt, chainThrow, nearHer, waitsAt, type ChainRow } from '../chain.ts';
import { TROOP, type Fly } from '../troop.ts';
import { drawMonkey } from '../troopArt.ts';
import { sound } from '../audio.ts';

export class ChainRun {
  phase: number;
  /** how many have grabbed on (the first, who has the bough, not counted), and how long the chain is now */
  on = 0;
  n = 1;
  /** the one whose turn it is reaches for him */
  asks = false;
  /** a flick a little too soon, kept till this time; one with nobody there: he waves a hand at nothing (s left) */
  private kept = 0;
  private waves = 0;
  private up = 0;
  constructor(readonly m: { x: number; y: number }, readonly row: ChainRow, dir: number) { this.phase = dir > 0 ? 0 : Math.PI; }
  get full(): boolean { return this.on >= this.row.joins.length && this.n >= this.on + 1; }
  get w(): number { return (Math.PI * 2) / beatOf(this.on + 1); }
  /** his hands */
  at(): { x: number; y: number; a: number } { const q = chainAt(this.phase, this.n); return { x: this.m.x + q.x, y: this.m.y + q.y, a: q.a }; }
  throwIn(s: number): Fly { return chainThrow(this.m, this.row, this.phase + this.w * s, this.n); }
  /** true: she has him now */
  step(dt: number, flick: boolean, t: number): boolean {
    this.phase = (this.phase + this.w * dt) % (Math.PI * 2);
    this.n = Math.min(this.on + 1, this.n + dt / CHAIN.joins);
    this.waves = Math.max(0, this.waves - dt);
    const turn = this.on < this.row.joins.length && this.n >= this.on + 1, near = (s: number) => turn && nearHer(this.row, this.on, this.phase + this.w * s);
    this.asks = [0, 0.1, 0.2, 0.3, TROOP.sees].some(near);
    this.up += ((this.asks ? 1 : 0) - this.up) * Math.min(1, dt * 14);
    if (flick && turn && !near(0)) { this.kept = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35].some(near) ? t + TROOP.keeps + 0.08 : 0; if (!this.kept) { this.waves = 0.4; sound.playUiBack(); } }
    if (turn && near(0) && (flick || t < this.kept)) { this.on++; this.kept = 0; this.asks = false; this.up = 0; sound.playVineGrab(); sound.playBounce(); return true; }
    return false;
  }
  /** a hand put out at nothing, 0..1 */
  get reaching(): number { return this.waves > 0 ? Math.sin((this.waves / 0.4) * Math.PI) : 0; }
  draw(ctx: CanvasRenderingContext2D, p: { x: number; y: number }, t: number, has: boolean) {
    const k = CHAIN.size;
    ctx.fillStyle = '#4a4a55'; ctx.fillRect(this.m.x - 95, this.m.y - 18, 190, 18);
    // those who wait, each on her own small bough
    this.row.joins.forEach((s, i) => {
      const w = waitsAt(this.row, i), x = this.m.x + w.x + s * 44, y = this.m.y + w.y - CHAIN.link, next = has && i === this.on;
      ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
      if (i < this.on) { ctx.fillStyle = '#4a4a55'; ctx.fillRect(-74, -13, 148, 13); }
      else drawMonkey(ctx, { x: 0, y: 0 }, { a: (next ? this.up * s * -0.42 : 0) + 0.05 * Math.sin(t * 1.3 + i * 2), up: next ? this.up : 0, open: true, lx: p.x - x, ly: p.y - y - 100, long: next ? this.up * 26 : 0, rest: -26, t, i });
      ctx.restore();
    });
    if (has || this.on) this.links(ctx, chainJoints(this.m, this.phase, this.n), t, this.on < 1 ? undefined : (() => { const s = this.row.joins[this.on - 1], w = waitsAt(this.row, this.on - 1); return { x: this.m.x + w.x + s * 44, y: this.m.y + w.y - CHAIN.link }; })());
    else { ctx.save(); ctx.translate(this.m.x, this.m.y); ctx.scale(k, k); drawMonkey(ctx, { x: 0, y: 0 }, { a: 0.05 * Math.sin(t * 1.3), up: 0, open: true, lx: p.x - this.m.x, ly: p.y - this.m.y - 100, rest: -26, t, i: 9, bare: true }); ctx.restore(); }
  }
  /** the chain itself along its joints; the last one of them still comes over from where she hung (`from`) */
  private links(ctx: CanvasRenderingContext2D, j: ReturnType<typeof chainJoints>, t: number, from?: { x: number; y: number }) {
    j.forEach((q, i) => {
      const u = i === j.length - 1 && from ? Math.min(1, Math.max(0, this.n - Math.floor(this.n - 1e-6))) : 1, x = from && u < 1 ? from.x + (q.x - from.x) * u : q.x, y = from && u < 1 ? from.y + (q.y - from.y) * u : q.y;
      drawLink(ctx, x, y, q.a, t, i, this.asks ? 1 : 0);
    });
  }
}
/** the joints of the chain from the bough down: each one's feet, and how she hangs */
export function chainJoints(m: { x: number; y: number }, f: number, n: number): Array<{ x: number; y: number; a: number }> {
  return Array.from({ length: Math.ceil(n - 1e-6) }, (_, i) => { const q = chainAt(f, i), a = chainAt(f, i + 1).a; return { x: m.x + q.x, y: m.y + q.y, a }; });
}
export function drawLink(ctx: CanvasRenderingContext2D, x: number, y: number, a: number, t: number, i: number, wide: number) {
  ctx.save(); ctx.translate(x, y); ctx.scale(CHAIN.size, CHAIN.size);
  drawMonkey(ctx, { x: 0, y: 0 }, { a, up: wide, has: true, open: true, lx: Math.sin(a) + 0.4 * Math.sin(t * 2 + i), ly: 1, rest: 0, t, i, bare: true });
  ctx.restore();
}
