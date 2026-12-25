/**
 * pieces/risePiece — EVERY HOLE LETS THE HEAT IN on the piece hook (9-2; ENG-W5G; riseHeat.ts has the rule, riseArt.ts the look, direct/lay.ts Beat.rises lays it). It stops his head at each crust, breaks it,
 * floats him and throws him. His paws on a hole's edge are ceilingStone.ts's own. It never hurts him, and names no stage. `log`: what happened and when, for the tests.
 */
import { sound } from '../audio.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Platform } from '../types.ts';
import { PHYS } from '../physics.ts';
import { CEIL, holdHim, newPaws, pawsOn, type CeilingStone, type Paws } from '../ceilingStone.ts';
import { breakAt, breaks, fullOf, heatAt, linesOf, newRise, openAt, RISE, riseV, riseYs, stepRise, type RiseRow, type RiseRun } from '../riseHeat.ts';
import { drawBack, drawBits, drawCrusts, drawHeat, drawPuffs, type Bit } from '../riseArt.ts';

export interface RiseLaid { row: RiseRow; /** each floor's cells: the middle, and its two rims, by platform id */ ids: Array<Array<{ mid: number; rims: [number, number] }>> }
export function layRise(row: RiseRow, put: (p: { x: number; y: number; width: number; height: number }) => number): RiseLaid {
  const ys = riseYs(row), rim = (RISE.w - RISE.hole) / 2;
  return { row, ids: row.floors.map((f, i) => [...f.cells].map((_, c) => { const x = row.x + c * RISE.w, one = (a: number, width: number) => put({ x: a, y: ys[i + 1], width, height: RISE.thick }); return { mid: one(x + rim, RISE.hole), rims: [one(x, rim), one(x + RISE.w - rim, rim)] }; })) };
}
export const RISE_MOMENTS = { hole: 'rise:hole', floats: 'rise:floats', line: 'rise:line', thrown: 'rise:thrown', short: 'rise:short' } as const;
export type RiseWhat = 'hole' | 'bump' | 'floats' | 'thrown' | 'shut' | 'blows' | 'fell';
const OPEN: CeilingStone = { kind: 'o', phase: 'open', t: 0, bump: -1, blink: 0 }, SHUT: CeilingStone = { kind: 'p', phase: 'shut', t: 0, bump: -1, blink: 0 };

export class RisePiece implements StagePiece {
  readonly kind = 'rise';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly run: RiseRun;
  readonly ys: number[];
  readonly log: Array<{ t: number; what: RiseWhat; f: number; c: number; n?: number }> = [];
  /** he is being thrown by a chimney, or has just come out over its new floor */
  thrown = false;
  /** the highest floor he has stood on, and the one he stands on */
  best = 0; at = 0;
  private readonly mids: Platform[][];
  private was: { x: number; y: number } | null = null;
  private stood = -Infinity;
  private paws: Paws = newPaws();
  private dt = 1 / 30;
  private floated = false;
  /** how long one hole's heat has held him with nothing to break over it (s) */
  private hung = 0;
  private readonly bump = new Map<string, number>();
  private bits: Bit[] = [];
  private puffs: Array<{ x: number; y: number; t: number }> = [];
  private readonly sides: Array<[boolean, boolean]>;
  constructor(readonly laid: RiseLaid, stage: GeneratedStage) {
    this.ys = riseYs(laid.row);
    this.run = newRise(laid.row.floors.length);
    this.mids = laid.ids.map((f) => f.map((q) => stage.platforms.find((p) => p.id === q.mid) as Platform));
    const w = laid.row.x + laid.row.floors[0].cells.length * RISE.w, at = (x: number, y: number) => stage.platforms.some((q) => x > q.x && x < q.x + q.width && Math.abs(q.y - y) < 6) && !stage.platforms.some((q) => x > q.x && x < q.x + q.width && q.y < y - 6 && q.y + q.height > y - CEIL.tall);
    this.sides = this.ys.map((y) => [at(laid.row.x - 12, y), at(w + 12, y)]);
  }
  private get row() { return this.laid.row; }
  private midX(c: number) { return this.row.x + (c + 0.5) * RISE.w; }
  private stones(f: number): CeilingStone[] { return this.laid.ids[f - 1].map((_, c) => (openAt(this.run, f, c) ? OPEN : SHUT)); }
  private place() { this.mids.forEach((q, i) => q.forEach((p, c) => { p.broken = openAt(this.run, i + 1, c); })); }

  step(dt: number, host: PieceHost) {
    const p = host.player, was = fullOf(this.run, host.easy);
    const inIt = (f: number, c: number) => Math.abs(p.x - this.midX(c)) < RISE.hole / 2 + CEIL.half && p.y > this.ys[f] + 1 && p.y - CEIL.tall < this.ys[f] + RISE.thick;
    for (const q of stepRise(this.run, dt, inIt)) this.say(host, 'shut', q.f, q.c);
    if (was < 1 && fullOf(this.run, host.easy) >= 1) { const l = linesOf(this.run); this.say(host, 'blows', 0, l.length, Math.max(0, ...l.map((q) => q.n))); if (l.some((q) => q.n > 1)) sound.playWhoosh(); else if (l.length) sound.playHiss(1); }
    for (const [k, v] of this.bump) { if (v + dt * 5 >= 1) this.bump.delete(k); else this.bump.set(k, v + dt * 5); }
    for (const b of this.bits) { b.t += dt; b.vy += 1500 * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
    this.bits = this.bits.filter((b) => b.t < 0.7);
    for (const q of this.puffs) q.t += dt;
    this.puffs = this.puffs.filter((q) => q.t < 1.3);
    if (p.grounded) {
      const f = this.ys.findIndex((y) => Math.abs(p.y - y) < 4);
      if (f >= 0 && p.x > this.row.x - 30 && p.x < this.row.x + this.mids[0].length * RISE.w + 30) { if (f < this.at) this.say(host, 'fell', f, this.at - f); this.at = f; this.best = Math.max(this.best, f); }
      this.stood = p.y; this.paws = newPaws(); this.thrown = false; this.floated = false; this.hung = 0;
    }
    // THE HEAT HAS HIM
    const h = p.climbing || p.hanging ? null : heatAt(this.row, this.ys, this.run, p.x, p.y, host.easy);
    // (nothing over it that his head can break: it tires of him)
    if (h && h.n === 1 && !h.last && this.ys[h.top] - p.y > 8 && !breaks(this.row, h.top + 1, h.c, false)) this.hung += dt;
    if (h && !(h.n === 1 && this.hung > RISE.tires)) {
      // (a launch, never cut short by a thumb off the glass, as a tapped jump is)
      host.toss?.(-riseV(this.row, this.ys, h, p.y, p.vy, dt));
      if (h.n > 1 && !h.last && !this.thrown) { this.thrown = true; this.say(host, 'thrown', h.top, h.c, h.n); sound.playWhoosh(); host.shake(0.15); host.moment?.(RISE_MOMENTS.thrown); }
      if (h.n === 1 && !h.last && !this.floated) { this.floated = true; this.say(host, 'floats', h.top, h.c); host.moment?.(RISE_MOMENTS.floats); }
    }
    // (the whole shaft side to side, and what is over him: the next roof, high or low)
    const w = this.mids[0].length * RISE.w, top = this.ys.length - 1;
    if (p.x > this.row.x - 60 && p.x < this.row.x + w + 20 && this.at < top) host.frame({ x0: this.row.x - 6, x1: this.row.x + w + 6, y0: Math.min(p.y - 110, this.ys[this.at + 1] - 30), y1: Math.max(p.y, this.ys[this.at]) + 50 });
    this.dt = dt; this.was = { x: p.x, y: p.y };
    this.place();
  }
  private say(host: PieceHost, what: RiseWhat, f: number, c: number, n?: number) { this.log.push({ t: host.t, what, f, c, ...(n === undefined ? {} : { n }) }); }
  private open(host: PieceHost, f: number, c: number) {
    breakAt(this.run, f, c);
    this.say(host, 'hole', f, c, linesOf(this.run).find((q) => q.c === c && q.top === f)?.n);
    const x = this.midX(c), y = this.ys[f];
    for (let i = 0; i < 10; i++) this.bits.push({ x: x - 50 + i * 11, y: y + 14, vx: (i - 4.5) * 46, vy: -260 - ((i * 53) % 190), s: 9 + ((i * 7) % 9), t: 0 });
    this.puffs.push({ x, y, t: 0 });
    sound.playKnock(); sound.playCrumble(); host.shake(0.12); host.moment?.(RISE_MOMENTS.hole);
    this.place();
  }
  /** he has moved: his head at the crusts, his paws on a hole's edge */
  rock(host: PieceHost) {
    const p = host.player, far = !this.was || Math.hypot(p.x - this.was.x, p.y - this.was.y) > 80, was = far ? { x: p.x, y: p.y } : this.was!, n = this.mids[0].length;
    if (p.climbing || p.hanging || p.x < this.row.x - 40 || p.x > this.row.x + n * RISE.w + 40) return;
    for (let f = 1; f < this.ys.length; f++) {
      const Y = this.ys[f], row = { x: this.row.x, y: Y, stones: this.row.floors[f - 1].cells }, st = this.stones(f);
      const up = this.stood > Y + RISE.thick && (this.stood <= Y + CEIL.reach || this.thrown) && !far && !(this.thrown && p.vy < 0) ? pawsOn(row, st, p, was, this.paws, this.dt, { steer: host.steer ?? 0, low: (this.row.floors[f]?.up ?? RISE.high) < RISE.high, ends: this.sides[f] }) : null;
      if (up) { p.x = up.x; p.y = up.y; p.vx = up.vx; p.vy = up.vy; if (this.paws.to !== null || up.y > Y) return; }
      const q = holdHim(row, st, p, was);
      if (!q) continue;
      const c = q.knocked;
      if (c >= 0 && breaks(this.row, f, c, this.thrown)) {
        this.open(host, f, c);
        // (thrown: through it, and out over the new floor)
        if (this.thrown) { p.x = Math.max(this.midX(c) - 38, Math.min(this.midX(c) + 38, p.x)); host.toss?.(Math.sqrt(2 * PHYS.gravUp * (p.y - Y + RISE.pop))); return; }
      } else if (c >= 0) { this.say(host, 'bump', f, c); this.bump.set(`${f}:${c}`, 0.01); sound.playKnock(); }
      p.x = q.x; p.y = q.y; p.vx = q.vx; p.vy = q.vy;
      return;
    }
  }
  respawn() { this.was = null; this.stood = -Infinity; this.thrown = false; this.paws = newPaws(); this.place(); }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view;
    if (layer === 'world') { drawBack(ctx, this.row, this.ys); drawHeat(ctx, this.row, this.ys, this.run, host.easy, host.t); drawCrusts(ctx, this.row, this.ys, this.run, this.bump, v.y, v.y + v.h); drawPuffs(ctx, this.puffs); return; }
    drawBits(ctx, this.bits);
  }
}
export const RISE_PIECE: PieceKind = { id: 'rise', start: (stage) => (stage.rises?.length ? new RisePiece(stage.rises[0], stage) : null) };
