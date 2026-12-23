/**
 * pieces/golemPiece — THE GOLEM (golemFight.ts, DIRECT-65), on ENG-W7DIG's giant whose hand does what he did (copyHandPiece.ts), whose rules and drawing it leaves as they are: it only watches
 * what lands, and adds the rune, the wave and what costs a heart. A level that lays `fight` beside `copies` has this one hand and not two (pieces/index.ts). NAMED STAND-INS, code-drawn.
 */
import { sound } from '../audio.ts';
import { COPY, type CopyRow } from '../copyHand.ts';
import { GolemFight, RUNE, type FightRow, type Landed } from '../golemFight.ts';
import type { PieceHost, PieceHurt, PieceKind, PieceLayer } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { COPY_HAND_PIECE, CopyHandPiece } from './copyHandPiece.ts';

const C = { asleep: '#4f5663', lit: '#5ee0d0', glow: '#5ee0d033', dark: '#191b21', wave: '#e8ecf2', bits: '#c3c9d2' };
interface Bit { x: number; y: number; vx: number; vy: number; t: number }
/** (two things of the hand's own piece that have no door yet; asked of ENG-W7DIG, 12-23: a `tumble(way)`, and a floor read live) */
interface Inside { roll: { vx: number; up: boolean }; it: { ground: (x: number) => number } }

export class GolemPiece extends CopyHandPiece {
  readonly fight: GolemFight;
  private readonly slab: Platform[];
  private readonly room: CopyRow;
  private hurt: PieceHurt | null = null;
  private pulse = 0;
  private bits: Bit[] = [];

  constructor(copies: CopyRow, row: FightRow, host: PieceHost) {
    super(copies, host.easy, host);
    this.room = copies;
    this.fight = new GolemFight(row, copies, host.easy);
    const F = copies.floor;
    this.slab = host.platforms.filter((q) => q.type === 'solid' && q.y < F && q.y > F - 60 && q.x >= row.slab.x0 - 1 && q.x + q.width <= row.slab.x1 + 1);
    (this as unknown as Inside).it.ground = (x) => this.slab.reduce((a, q) => (!q.broken && x >= q.x && x <= q.x + q.width ? Math.min(a, q.y) : a), F);
  }
  step(dt: number, host: PieceHost) {
    const it = this.it, due = [...it.todo], oofs = it.count.oofs, p = host.player;
    super.step(dt, host);
    // (what has left the list has landed, in its order; he can be hit by one of them at the most)
    const landed: Landed[] = due.filter((q) => !it.todo.includes(q)).map((q) => ({ k: q.k, x: q.x, f: q.f, hit: false, did: q.t, at: it.t }));
    if (landed.length && it.count.oofs > oofs) (landed.find((q) => Math.abs(q.x - p.x) < COPY.hits + 8) ?? landed[0]).hit = true;
    this.hurt = null;
    this.pulse += dt;
    const f = this.fight, F = this.room.floor;
    for (const e of f.step(dt, landed, { x: p.x, feet: F - p.y, safe: p.invincibleTimer > 0 || (it.rolled > 0 && !landed.some((q) => q.hit)) })) {
      this.told.push({ t: it.t, what: e.what === 'hurt' ? `${e.free ? 'rolled over' : 'A HEART'} by the ${e.by}` : e.what });
      if (e.what === 'crack' || e.what === 'over') { sound.playCrumble(); host.shake(e.what === 'over' ? 0.9 : 0.5); this.puff(f.wall - f.row.side * 14, F - f.row.high, e.what === 'over' ? 14 : 6); }
      else if (e.what === 'slab') { for (const q of this.slab) q.broken = true; sound.playCrumble(); this.puff((f.row.slab.x0 + f.row.slab.x1) / 2, F - 20, 10); }
      else if (e.what === 'hurt') {
        if (e.by === 'wave') this.tumble(f.row.side < 0 ? 1 : -1);
        if (!e.free) this.hurt = { amount: 1, fromX: e.x, hold: true };
      }
    }
    for (const b of this.bits) { b.t -= dt; b.x += b.vx * dt; b.vy += 700 * dt; b.y = Math.min(F - 3, b.y + b.vy * dt); }
    if (this.bits.length) this.bits = this.bits.filter((b) => b.t > 0);
  }
  /** THE SLAB IS WALKED UP ON, not hopped on: its low tiers let him through at the floor, so his feet are set on the one he walks into, and the engine's own floors hold him there */
  rock(host: PieceHost) {
    const p = host.player, F = this.room.floor;
    if (p.climbing || p.vy < 0 || p.y <= F - 60 || p.y > F + 12) return;
    const top = this.slab.reduce((a, q) => (!q.broken && p.x >= q.x && p.x <= q.x + q.width ? Math.min(a, q.y) : a), F);
    if (p.y > top) { p.y = top; p.vy = 0; }
  }
  /** on his back, that way: as under the hand */
  private tumble(way: 1 | -1) {
    this.it.rolled = COPY.roll;
    (this as unknown as Inside).roll = { vx: way * 160, up: true };
    sound.playHitImpact(false);
  }
  private puff(x: number, y: number, n: number) { for (let k = 0; k < n; k++) this.bits.push({ x: x + (k - n / 2) * 8, y, vx: (k - n / 2) * 34, vy: -120 - 50 * (k % 3), t: 0.8 }); }
  hurts(): PieceHurt | null { return this.hurt; }
  respawn() {
    super.respawn();
    this.it.todo.length = this.it.prints.length = 0;
    this.fight.again();
    if (this.fight.slab === 'whole') for (const q of this.slab) q.broken = false;
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    if (layer === 'world') { super.draw(ctx, layer, host); this.drawRune(ctx); } else { this.drawWaves(ctx); super.draw(ctx, layer, host); }
  }
  /** the rune, edge on in its wall: three rings, the outer one the first. Asleep it is stone, awake it glows */
  private drawRune(ctx: CanvasRenderingContext2D) {
    const f = this.fight, F = this.room.floor, x = f.wall - f.row.side * 8, y = F - f.row.high, beat = 0.5 + 0.5 * Math.sin(this.pulse * 3);
    ctx.save();
    ctx.lineCap = 'round';
    const ring = (cx: number, cy: number, r: number, flat: number, w: number, c: string) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(cx, cy, r * flat, r, 0, 0, 7); ctx.stroke(); };
    if (f.awake && f.part !== 'broken') { ctx.fillStyle = C.glow; ctx.beginPath(); ctx.ellipse(x, y, 34 + 6 * beat, 62 + 8 * beat, 0, 0, 7); ctx.fill(); }
    for (let i = 2; i >= 1; i--) ring(x, y, 46 - i * 14, 0.42, 5, f.awake ? '#3b8f88' : C.asleep);
    if (f.part !== 'broken') ring(x, y, 46, 0.42, 7, f.awake ? C.lit : C.asleep);
    else { const k = Math.min(1, f.over / RUNE.falls); ring(x - f.row.side * 26 * k, Math.min(F - 12, y + 460 * k * k), 46, 0.42 + 0.5 * k, 7 * (1 - 0.3 * k), C.asleep); }
    ctx.strokeStyle = C.dark; ctx.lineWidth = 4;
    const cracks = [[[-14, -36], [-4, -48], [6, -40]], [[-16, 14], [-6, 26], [4, 20]], [[8, -8], [18, 0], [10, 12]], [[-6, 38], [4, 46], [14, 36]]];
    for (let i = 0; i < Math.min(4, f.part === 'game' || f.part === 'broken' ? 0 : f.cracks + 1); i++) { ctx.beginPath(); cracks[i].forEach(([a, b], k) => (k ? ctx.lineTo(x + a, y + b) : ctx.moveTo(x + a, y + b))); ctx.stroke(); }
    if (f.slab === 'cracked') { const m = (f.row.slab.x0 + f.row.slab.x1) / 2; ctx.beginPath(); ctx.moveTo(m - 8, F - 28); ctx.lineTo(m + 6, F - 17); ctx.lineTo(m - 4, F - 4); ctx.moveTo(m + 6, F - 17); ctx.lineTo(m + 26, F - 9); ctx.stroke(); }
    ctx.restore();
  }
  private drawWaves(ctx: CanvasRenderingContext2D) {
    const F = this.room.floor, { h, half } = RUNE.wave;
    ctx.save();
    ctx.fillStyle = C.wave;
    for (const w of this.fight.waves) { ctx.globalAlpha = w.free ? 0.6 : 1; ctx.beginPath(); ctx.moveTo(w.x - half, F); ctx.quadraticCurveTo(w.x + w.d * 4, F - h * 2.1, w.x + half, F); ctx.fill(); }
    ctx.fillStyle = C.bits;
    for (const b of this.bits) { ctx.globalAlpha = Math.min(1, b.t * 2); ctx.beginPath(); ctx.arc(b.x, b.y, 4.5, 0, 7); ctx.fill(); }
    ctx.restore();
  }
}
/** one hand on a stage: a level that lays a fight has the one that fights */
export const GOLEM_HAND_PIECE: PieceKind = { id: COPY_HAND_PIECE.id, start: (stage, host) => (stage.copies && stage.fight ? new GolemPiece(stage.copies, stage.fight, host) : COPY_HAND_PIECE.start(stage, host)) };
