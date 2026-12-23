/**
 * pieces/dugHallPiece — THE HALL HE DUG (dugHall.ts, ENG-W6LIGHTS): as it stands now, drawn, and made to fall. Gray rock where he did not dig, his own claw marks along every
 * side he can hold. A hall that falls (`falls`): he steps on the sill, all holds still for a breath while his dig is scratched over it square by square in his order, and it
 * falls out; a thin bay cracks, and goes a breath after his tread with what stands on it. NAMED STAND-INS, code-drawn, for a toy. The holding on is the engine's (dugMove).
 */
import { sound } from '../audio.ts';
import type { PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Collectible, Platform, PlayerState } from '../types.ts';
import { BAY, colAt, dugBlocks, dugCols, fallen, FALLS, leftOf, rockAt, rowAt, SILL, thinOf, topOf, without, type DugHall } from '../dugHall.ts';

const GRAY = { rock: '#6d7278', deep: '#565b61', line: '#2b2f33', back: '#a9afb3', mark: 'rgba(214, 220, 222, 0.75)', cut: 'rgba(240, 236, 214, 0.9)', door: '#e8d59a' } as const;
/** he is held to this share of his pace while it falls (a hair, not nothing: nothing in the engine divides by it) */
const HELD = 1e-4;
/** the moments a line may wait on: it is about to fall, it has, a bay went under him, the road had to be opened (never, says the check) */
export const DUG_MOMENTS = { breath: 'dug:breath', fell: 'dug:fell', bay: 'dug:bay', opened: 'dug:opened' } as const;

export class DugHallPiece implements StagePiece {
  readonly kind = 'dugHall';
  readonly layers: readonly PieceLayer[] = ['back', 'world'];
  /** the hall now: the engine holds this same one */
  readonly hall: DugHall;
  /** whole: it has not fallen; breath: he is on the sill; fall: it goes; open: it is his */
  mode: 'whole' | 'breath' | 'fall' | 'open' = 'open';
  t = 0;
  private blocks: ReturnType<typeof dugBlocks> = [];
  /** his dig as it fell (thin bays there), and the thin bays: since he trod on each (s, -1: not yet), gone or not */
  private his: DugHall;
  readonly thin = new Map<number, { t: number; gone: boolean }>();
  /** what falls, as pictures: a square's left and top, since when */
  private readonly drops: Array<{ x: number; y: number; t: number }> = [];
  private readonly things: Array<{ c: number; it: Collectible; vy: number; down: boolean }> = [];
  /** the highest he was since he last stood or held (px), for what a fall costs */
  private high = NaN;
  private hurt = false;
  opened = false;

  constructor(private readonly stage: GeneratedStage, private readonly easy: boolean) {
    this.hall = { ...stage.dug! };
    this.his = this.hall;
    if (this.hall.falls) {
      this.mode = 'whole';
      this.hall.falls.stands?.forEach((what, c) => { const x = leftOf(this.hall, c) + BAY.w / 2, it = what ? stage.collectibles.find((q) => Math.abs(q.x - x) < 1 && Math.abs(q.y - (this.hall.y - 34)) < 1) : undefined; if (it) this.things.push({ c, it, vy: 0, down: false }); });
    }
    this.lay();
  }
  private get breath(): number { return this.easy ? FALLS.breath.easy : FALLS.breath.normal; }
  /** all holds still, and he with it */
  get holds(): boolean { return this.mode === 'breath' || this.mode === 'fall'; }
  /** his thumb does nothing for that long (engine.ts) */
  still(inp: { up: boolean; down: boolean; jumpPressed: boolean; punchPressed: boolean; kickPressed: boolean }, p: PlayerState): number {
    inp.up = inp.down = inp.jumpPressed = inp.punchPressed = inp.kickPressed = false;
    p.vx = 0;
    return HELD;
  }
  /** its rock as the stage's solid blocks, now */
  private lay() {
    this.blocks = dugBlocks(this.hall);
    const ids = this.hall.blocks;
    if (!ids) return;
    const own = ids.map((id) => this.stage.platforms.find((q) => q.id === id) as Platform);
    own.forEach((q, k) => { const b = this.blocks[k]; if (b) Object.assign(q, { x: b.x, y: b.y, width: b.w, height: b.h, broken: false }); else q.broken = true; });
  }
  private set(rows: readonly string[]) { this.hall.rows = rows; this.lay(); }
  /** the squares that were rock and are not: they fall as pictures */
  private letFall(from: readonly string[], to: readonly string[]) {
    from.forEach((q, r) => [...q].forEach((s, c) => { if (s === '#' && to[r][c] === '.') this.drops.push({ x: leftOf(this.hall, c), y: topOf(this.hall, r), t: 0 }); }));
    for (const q of this.things) if (!q.down && to[1][q.c] === '.') q.down = true;
  }

  step(dt: number, host: PieceHost) {
    const h = this.hall, p = host.player, f = h.falls;
    this.t += dt;
    for (const d of this.drops) d.t += dt;
    while (this.drops.length && this.drops[0].t > 2) this.drops.shift();
    this.fallCost(host);
    if (!f) return;
    // (what stood on a bay that went goes down with it, and is lost: the price of greed)
    for (const q of this.things) if (q.down && !q.it.collected) { q.vy += 1500 * dt; q.it.y += q.vy * dt; if (rockAt(h, q.c, rowAt(h, q.it.y + 30)) || q.it.y > topOf(h, h.rows.length)) q.it.collected = true; }
    if (this.mode === 'whole') {
      if (p.grounded && Math.abs(p.y - h.y) < 4 && p.x > leftOf(h, SILL) + 60 && p.x < leftOf(h, SILL + 1) + 60) { this.mode = 'breath'; this.t = 0; host.moment?.(DUG_MOMENTS.breath); }
      return;
    }
    if (this.holds) {
      // (all of it in view, before he can move on)
      host.frame({ x0: p.x - 60, x1: leftOf(h, dugCols(h)), y0: h.y - 170, y1: topOf(h, h.rows.length) });
      host.show();
      if (this.mode === 'breath' && this.t >= this.breath) {
        const g = fallen(h);
        this.opened = g.opened;
        if (g.opened) host.moment?.(DUG_MOMENTS.opened);
        this.mode = 'fall'; this.t = 0;
        this.letFall(h.rows, g.hall.rows);
        this.his = g.hall;
        this.set(g.hall.rows);
        for (const c of thinOf(this.hall)) this.thin.set(c, { t: -1, gone: false });
        host.shake(0.5); sound.playCrumble();
        host.moment?.(DUG_MOMENTS.fell);
      } else if (this.mode === 'fall' && this.t >= FALLS.fall) { this.mode = 'open'; this.t = 0; }
      return;
    }
    // the thin bays
    for (const [c, q] of this.thin) {
      if (q.gone) continue;
      if (q.t < 0) { if (p.grounded && Math.abs(p.y - h.y) < 4 && p.x > leftOf(h, c) - 14 && p.x < leftOf(h, c + 1) + 14) { q.t = 0; sound.playRockWarn(); } continue; }
      if ((q.t += dt) < this.breath) continue;
      q.gone = true;
      const next = without(this.hall, [c]).rows;
      this.letFall(this.hall.rows, next);
      this.set(next);
      host.shake(0.25); sound.playCrumble();
      host.moment?.(DUG_MOMENTS.bay);
    }
  }
  /** a fall of more than three rows, inside the hall, costs a heart on Normal */
  private fallCost(host: PieceHost) {
    const p = host.player, h = this.hall, held = p.grounded || !!p.hanging || !!p.climbing, inside = p.x > h.x0 && p.x < leftOf(h, dugCols(h));
    if (!held) { this.high = Number.isNaN(this.high) ? p.y : Math.min(this.high, p.y); return; }
    if (p.grounded && inside && p.y > h.y + 4 && !this.easy && p.y - this.high > FALLS.most) this.hurt = true;
    this.high = NaN;
  }
  hurts(host: PieceHost): PieceHurt | null { if (!this.hurt) return null; this.hurt = false; return { amount: 1, fromX: host.player.x, hold: true }; }
  /** put back: the hall stays as he dug it; its thin bays are whole again, and cracked */
  respawn() {
    this.high = NaN; this.hurt = false; this.drops.length = 0;
    if (this.mode === 'breath') { this.mode = 'whole'; return; }
    if (this.mode === 'fall') this.mode = 'open';
    if (!this.thin.size) return;
    for (const q of this.thin.values()) { q.t = -1; q.gone = false; }
    this.set(this.his.rows);
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const h = this.hall, v = host.view, x0 = v.x - 20, x1 = v.x + v.w / v.zoom + 20, y0 = v.y - 20, y1 = v.y + v.h / v.zoom + 20, n = dugCols(h), foot = topOf(h, h.rows.length), right = leftOf(h, n);
    if (x1 < h.x0 || x0 > right) return;
    if (layer === 'back') {
      ctx.fillStyle = GRAY.back; ctx.fillRect(Math.max(h.x0, x0), Math.max(h.y, y0), Math.min(right, x1) - Math.max(h.x0, x0), Math.max(0, Math.min(foot, y1) - Math.max(h.y, y0)));
      this.drawDoor(ctx);
      return;
    }
    ctx.fillStyle = GRAY.rock;
    for (const b of this.blocks) if (b.x < x1 && b.x + b.w > x0 && b.y < y1 && b.y + b.h > y0) ctx.fillRect(b.x, b.y - (b.y > h.y ? 1 : 0), b.w, b.h + 1);
    ctx.fillStyle = GRAY.deep;
    ctx.fillRect(h.x0, foot, right - h.x0, 400);
    // the edge, side by side, and the marks of his claws on it
    ctx.lineCap = 'round';
    for (let r = 0; r < h.rows.length; r++) for (let c = 0; c < n; c++) {
      if (rockAt(h, c, r)) continue;
      const X = leftOf(h, c), Y = topOf(h, r);
      if (X > x1 || X + BAY.w < x0 || Y > y1 || Y + BAY.h < y0) continue;
      ctx.strokeStyle = GRAY.line; ctx.lineWidth = 5; ctx.beginPath();
      if (rockAt(h, c, r + 1)) { ctx.moveTo(X, Y + BAY.h); ctx.lineTo(X + BAY.w, Y + BAY.h); }
      if (r > 0) { if (rockAt(h, c, r - 1)) { ctx.moveTo(X, Y); ctx.lineTo(X + BAY.w, Y); } if (rockAt(h, c - 1, r)) { ctx.moveTo(X, Y); ctx.lineTo(X, Y + BAY.h); } if (rockAt(h, c + 1, r)) { ctx.moveTo(X + BAY.w, Y); ctx.lineTo(X + BAY.w, Y + BAY.h); } }
      ctx.stroke();
      if (r === 0) continue;
      ctx.strokeStyle = GRAY.mark; ctx.lineWidth = 3; ctx.beginPath();
      if (rockAt(h, c, r - 1)) for (let k = 0; k < 4; k++) for (let i = -1; i < 2; i++) { const x = X + 44 + k * 78 + i * 8; ctx.moveTo(x, Y - 6); ctx.lineTo(x + 5, Y - 24 - (i ? 0 : 5)); }
      for (const d of [-1, 1]) if (rockAt(h, c + d, r)) { const x = d < 0 ? X : X + BAY.w; for (let k = 0; k < 2; k++) for (let i = -1; i < 2; i++) { const y = Y + 38 + k * 64 + i * 8; ctx.moveTo(x + d * 6, y); ctx.lineTo(x + d * (24 + (i ? 0 : 5)), y + 5); } }
      ctx.stroke();
    }
    this.drawCracks(ctx);
    // (his dig is scratched over the whole hall, square by square in his order: what he did in there is what comes now)
    if (this.mode === 'breath') {
      const sq = h.falls!.squares, on = Math.ceil(sq.length * Math.min(1, this.t / (this.breath * 0.8)));
      ctx.strokeStyle = GRAY.cut; ctx.lineWidth = 4; ctx.beginPath();
      for (let k = 0; k < on; k++) { const [c, r] = sq[k]; if (c === SILL && r === 1) continue; ctx.rect(leftOf(h, c) + 7, topOf(h, r) + 7, BAY.w - 14, BAY.h - 14); }
      ctx.stroke();
    }
    for (const d of this.drops) {
      const fall = 0.5 * 1500 * d.t * d.t, a = Math.max(0, 1 - Math.max(0, d.t - 0.25) / 0.7);
      if (a <= 0) continue;
      const was = ctx.globalAlpha; ctx.globalAlpha = was * a;
      ctx.fillStyle = GRAY.rock; ctx.fillRect(d.x + 3, d.y + 3 + fall, BAY.w - 6, BAY.h - 6);
      ctx.strokeStyle = GRAY.line; ctx.lineWidth = 4; ctx.strokeRect(d.x + 3, d.y + 3 + fall, BAY.w - 6, BAY.h - 6);
      ctx.globalAlpha = was;
    }
  }
  /** the thin bays: a crack across each, wider and shaking once he has trodden on it */
  private drawCracks(ctx: CanvasRenderingContext2D) {
    const h = this.hall;
    for (const [c, q] of this.thin) {
      if (q.gone) continue;
      const u = q.t < 0 ? 0 : Math.min(1, q.t / this.breath), X = leftOf(h, c) + (u ? Math.sin(q.t * 60) * 2 * (0.4 + u) : 0), Y = h.y;
      ctx.strokeStyle = GRAY.line; ctx.lineWidth = 3 + 4 * u; ctx.lineJoin = 'round'; ctx.beginPath();
      for (const [at, lean] of [[70, 1], [165, -1], [250, 1]] as const) { ctx.moveTo(X + at, Y); ctx.lineTo(X + at + 16 * lean, Y + 30); ctx.lineTo(X + at - 6 * lean, Y + 62); ctx.lineTo(X + at + 14 * lean, Y + 96 + 40 * u); }
      ctx.stroke();
    }
  }
  /** the low door, in the wall of its square: seen once the hall has fallen */
  private drawDoor(ctx: CanvasRenderingContext2D) {
    const h = this.hall, d = h.falls?.door;
    if (!d || rockAt(h, d.c, d.r)) return;
    const x = leftOf(h, d.c) + BAY.w - 92, y = topOf(h, d.r + 1);
    ctx.fillStyle = GRAY.line; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 66); ctx.quadraticCurveTo(x + 36, y - 118, x + 72, y - 66); ctx.lineTo(x + 72, y); ctx.fill();
    ctx.fillStyle = GRAY.door; ctx.beginPath(); ctx.moveTo(x + 8, y); ctx.lineTo(x + 8, y - 62); ctx.quadraticCurveTo(x + 36, y - 104, x + 64, y - 62); ctx.lineTo(x + 64, y); ctx.fill();
  }
}
export const DUG_HALL_PIECE: PieceKind = { id: 'dugHall', start: (stage: GeneratedStage, host) => (stage.dug ? new DugHallPiece(stage, host.easy) : null) };
