/**
 * pieces/golemPiece — THE GOLEM (golemFight.ts, DIRECT-65), on ENG-W7DIG's giant whose hand does what he did (copyHandPiece.ts), whose rules and drawing it leaves as they are: it only watches
 * what lands, and adds the rune, the wave and what costs a heart. A level that lays `fight` beside `copies` has this one hand and not two (pieces/index.ts). NAMED STAND-INS, code-drawn.
 */
import { sound } from '../audio.ts';
import { heartRow } from '../heartRow.ts';
import { COPY, type CopyRow } from '../copyHand.ts';
import { GolemFight, RUNE, type FightRow, type Landed } from '../golemFight.ts';
import { GolemHoles, HOLES } from '../golemHoles.ts';
import type { PieceHost, PieceHurt, PieceKind, PieceLayer } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { COPY_HAND_PIECE, CopyHandPiece } from './copyHandPiece.ts';

const C = { asleep: '#4f5663', lit: '#5ee0d0', glow: '#5ee0d033', dark: '#191b21', wave: '#e8ecf2', bits: '#c3c9d2' };
interface Bit { x: number; y: number; vx: number; vy: number; t: number }
/** (two things of the hand's own piece that have no door: how he lies as he rides a slab down, and its arm, drawn again over the storey under the floor) */
interface Inside { roll: { vx: number; up: boolean }; drawArm(ctx: CanvasRenderingContext2D, host: PieceHost): void }

export class GolemPiece extends CopyHandPiece {
  readonly fight: GolemFight;
  readonly holes: GolemHoles | null;
  private readonly slab: Platform[];
  /** the second ring's floor: its slabs, what lies of each below (low tiers, broken till it has fallen), the heap */
  private readonly floors: Platform[] = [];
  private readonly fallen: Platform[][] = [];
  private readonly heap: Platform | null = null;
  /** the big wave: where it is (px), null: not on its way. The second round's light, coming up (0..1) */
  private sweep: number | null = null;
  private dawn = 0;
  /** he feels about in the hole he has made: which, for how long yet (s) */
  private feels: { i: number; t: number } | null = null;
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
    const U = row.under;
    this.holes = U ? new GolemHoles(U, host.easy) : null;
    if (U) {
      const on = (x0: number, x1: number, y0: number, y1: number) => host.platforms.filter((q) => q.type === 'solid' && q.x >= x0 - 1 && q.x + q.width <= x1 + 1 && q.y >= y0 - 1 && q.y <= y1 + 1);
      for (let i = 0; i < HOLES.n; i++) {
        this.floors.push(...on(U.x + i * U.w, U.x + (i + 1) * U.w, F, F));
        this.fallen.push(on(U.x + i * U.w, U.x + (i + 1) * U.w, F + U.deep - 40, F + U.deep - 2));
      }
      this.heap = on(U.heap.x0, U.heap.x1, F - U.heap.h, F - U.heap.h)[0] ?? null;
      for (const q of [...this.fallen.flat(), ...(this.heap ? [this.heap] : [])]) q.broken = true;
    }
  }
  step(dt: number, host: PieceHost) {
    const it = this.it, due = [...it.todo], oofs = it.count.oofs, p = host.player, H = this.holes, two = this.fight.part === 'two', F0 = this.room.floor;
    // (what he did down there comes down on the slab over it where the hand cannot get in: his print goes up to that slab for the last of its breath)
    const below = new Set(due.filter((q) => q.y > F0 + 60 || this.wasDown.has(q)));
    this.wasDown = below;
    if (two && H) for (const q of due) if (below.has(q) && q.at - it.t < COPY.goes + dt) q.y = H.fromAbove(q.k, q.x) ? F0 : F0 + this.fight.row.under!.deep;
    super.step(dt, host);
    // (what has left the list has landed, in its order; he can be hit by one of them at the most)
    const landed: Landed[] = due.filter((q) => !it.todo.includes(q)).map((q) => ({ k: q.k, x: q.x, f: q.f, hit: false, did: q.t, at: it.t }));
    if (landed.length && it.count.oofs > oofs) (landed.find((q) => Math.abs(q.x - p.x) < COPY.hits + 8) ?? landed[0]).hit = true;
    this.hurt = null;
    this.pulse += dt;
    this.view(host);
    heartRow.keepAway(!this.fight.hearts && !this.fight.down);
    if (H) this.stepUnder(dt, host, H, two ? due.filter((q) => !it.todo.includes(q)).map((q, k) => ({ k: q.k, x: q.x, hit: landed[k].hit, down: below.has(q), did: q.t, at: it.t })) : []);
    const f = this.fight, F = this.room.floor;
    for (const e of f.step(dt, landed, { x: p.x, feet: F - p.y, safe: p.invincibleTimer > 0 || (it.rolled > 0 && !landed.some((q) => q.hit)) })) {
      this.told.push({ t: it.t, what: e.what === 'hurt' ? `${e.free ? 'rolled over' : 'A HEART'} by the ${e.by}` : e.what });
      if (e.what === 'crack' || e.what === 'over') { sound.playCrumble(); host.shake(e.what === 'over' ? 0.9 : 0.5); this.puff(f.wall - f.row.side * 14, F - f.row.high, e.what === 'over' ? 14 : 6); }
      else if (e.what === 'slab') { for (const q of this.slab) q.broken = true; sound.playCrumble(); this.puff((f.row.slab.x0 + f.row.slab.x1) / 2, F - 20, 10); }
      else if (e.what === 'hurt') {
        if (e.by === 'wave') this.tumble(f.row.side < 0 ? 1 : -1, 160);
        if (!e.free) this.hurt = { amount: 1, fromX: e.x, hold: true };
      }
    }
    const foot = F + (this.dawn > 0 ? f.row.under!.deep : 0) - 3;
    for (const b of this.bits) { b.t -= dt; b.x += b.vx * dt; b.vy += 700 * dt; b.y = Math.min(foot, b.y + b.vy * dt); }
    if (this.bits.length) this.bits = this.bits.filter((b) => b.t > 0);
  }
  private wasDown: ReadonlySet<unknown> = new Set();
  private shut = false;
  /** both storeys, once there are two; before, no more than the floor he plays on */
  private view(host: PieceHost) {
    const f0 = this.fight, R = this.room, U = f0.row.under;
    if (!U) return;
    // (the second round's flag stands where the big wave sets him down: shut till then)
    if (!this.shut) { this.shut = true; host.savePlace?.(f0.row.side < 0 ? U.heap.x1 + 22 : U.heap.x0 - 22, R.floor, 'shut'); }
    const p = host.player, two = this.fight.part === 'two' || this.fight.part === 'after';
    host.focus({ x0: Math.min(p.x - 30, R.x0), x1: Math.max(p.x + 30, R.x1), y0: two ? R.floor - 150 : R.floor - 900, y1: R.floor + (two ? U.deep + 44 : 44) });
  }
  private stepUnder(dt: number, host: PieceHost, H: GolemHoles, landed: Parameters<GolemHoles['step']>[1]) {
    const f = this.fight, U = f.row.under!, F = this.room.floor, p = host.player, it = this.it, away = f.row.side < 0 ? 1 : -1;
    if (f.part === 'broken' && this.sweep === null && f.over >= RUNE.falls + RUNE.sweep.after) { this.sweep = f.wall; it.todo.length = it.prints.length = 0; sound.playRock(); host.shake(0.6); }
    if (f.part === 'broken' && this.sweep !== null) {
      this.sweep += away * RUNE.sweep.v * dt;
      const end = away > 0 ? U.heap.x1 + 22 : U.heap.x0 - 22, to = Math.abs(this.sweep - f.wall) > Math.abs(end - f.wall) ? end : this.sweep;
      if (!p.climbing && p.y > F - RUNE.sweep.h - 30 && (p.x - to) * away < 0) { p.x = to; p.vx = away * RUNE.sweep.v; if (to === end) p.vx = 0; }
      if (to === end && Math.abs(this.sweep - end) > 40) {
        for (const q of this.slab) q.broken = true;
        if (this.heap) this.heap.broken = false;
        this.sweep = null;
        f.part = 'two';
        f.hearts = false;
        host.savePlace?.(end, F, 'open');
        this.told.push({ t: it.t, what: 'round two' });
      }
      return;
    }
    if (f.part === 'after') { this.dawn = Math.min(1, this.dawn + dt * 2); return; }
    if (f.part !== 'two') return;
    this.dawn = Math.min(1, this.dawn + dt * 2);
    for (const e of H.step(dt, landed, { x: p.x, down: p.y > F + 60, safe: p.invincibleTimer > 0 })) {
      this.told.push({ t: it.t, what: e.what === 'hurt' ? `${e.free ? 'rolled over' : 'A HEART'} by the ${e.by}` : 'i' in e ? `${e.what} ${e.i + 1}` : e.what });
      if (e.what === 'slab') { this.floors[e.i].broken = true; sound.playCrumble(); host.shake(0.6); this.puff(H.mid(e.i), F + 10, 12); this.feels = { i: e.i, t: 4 };
        // (standing on it still, he rides it down, on his back: he is not thrown clear)
        if (this.limp && p.y < F + 8 && Math.abs(p.x - H.mid(e.i)) < U.w) { (this as unknown as Inside).roll = { vx: (H.mid(e.i) - p.x) * 3, up: false }; p.vx = 0; p.vy = 40; } }
      else if (e.what === 'lies') { for (const q of this.fallen[e.i]) q.broken = false; sound.playRock(); this.puff(H.mid(e.i), F + U.deep - 14, 8); }
      else if (e.what === 'bits') { for (const q of this.fallen[e.i]) q.broken = true; sound.playCrumble(); this.puff(H.mid(e.i), F + U.deep - 14, 12); }
      else if (e.what === 'place') { sound.playCrumble(); this.puff(H.mid(e.i), F + U.deep - 50, 10); }
      else if (e.what === 'tock') sound.playRock();
      else if (e.what === 'done') f.part = 'after';
      else if (e.what === 'hurt') { if (e.by === 'slab') this.tumble(p.x < e.x ? -1 : 1, 160); if (!e.free) this.hurt = { amount: 1, fromX: e.x, hold: true }; }
    }
    // HE FEELS ABOUT in the hole he has made, in to the elbow, till there is something to do
    if (this.feels && ((this.feels.t -= dt) <= 0 || it.todo.length)) this.feels = null;
    if (this.feels) {
      it.landedAt = it.t;
      const k = Math.min(1, (4 - this.feels.t) * 3) * Math.min(1, this.feels.t * 3);
      Object.assign(it.hand, { x: H.mid(this.feels.i) + Math.sin((4 - this.feels.t) * 2.4) * 34 * k, y: F + (U.deep - 60) * k, up: 0, act: 'walk', walk: this.pulse * 6 });
    }
  }
  /** THE SLAB IS WALKED UP ON, not hopped on: its low tiers let him through at the floor, so his feet are set on the one he walks into, and the engine's own floors hold him there */
  rock(host: PieceHost) {
    const p = host.player, F = this.room.floor;
    if (p.climbing) return;
    const H = this.holes, down = p.y > F + 60;
    // A HOLE IS A HOLE: it is hardly wider than he is, and the next slab's lip took him up again (a foot on it, or its hoist). With his middle over one he goes down it, clear of both
    if (H && this.fight.part === 'two' && p.vy >= 0 && p.y >= F - 1 && !down) {
      const i = H.at(p.x), x0 = H.row.x + i * H.row.w, x1 = x0 + H.row.w;
      if (!H.whole[i] && p.x > x0 + 8 && p.x < x1 - 8) { p.x = Math.max(x0 + 24, Math.min(x1 - 24, p.x)); if (p.y < F + 17) p.y = F + 17; return; }
    }
    // (under a slab that is whole his head stops at it)
    if (down && p.vy < 0) { if (H?.whole[H.at(p.x)] && p.y - 84 < F + 34) { p.y = F + 34 + 84; p.vy = 0; } return; }
    const base = down ? F + (this.fight.row.under?.deep ?? 0) : F, low = down ? this.fallen.flat() : this.slab;
    if (p.vy < 0 || p.y <= base - 60 || p.y > base + 12) return;
    const top = low.reduce((a, q) => (!q.broken && p.x >= q.x && p.x <= q.x + q.width ? Math.min(a, q.y) : a), base);
    if (p.y > top) { p.y = top; p.vy = 0; }
  }
  private puff(x: number, y: number, n: number) { for (let k = 0; k < n; k++) this.bits.push({ x: x + (k - n / 2) * 8, y, vx: (k - n / 2) * 34, vy: -120 - 50 * (k % 3), t: 0.8 }); }
  hurts(): PieceHurt | null { return this.hurt; }
  respawn() {
    super.respawn();
    this.it.todo.length = this.it.prints.length = 0;
    this.fight.again();
    if (this.fight.slab === 'whole' && this.fight.part !== 'two' && this.fight.part !== 'after') for (const q of this.slab) q.broken = false;
    this.feels = null;
    if (this.holes && this.fight.part === 'two') { this.holes.again(); for (const q of this.floors) q.broken = false; for (const q of this.fallen.flat()) q.broken = true; }
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    if (layer === 'world') { super.draw(ctx, layer, host); if (this.dawn > 0) { this.drawUnder(ctx, host); ctx.save(); ctx.lineCap = ctx.lineJoin = 'round'; (this as unknown as Inside).drawArm(ctx, host); ctx.restore(); } this.drawRune(ctx); } else { this.drawWaves(ctx); super.draw(ctx, layer, host); }
  }
  /** the rune, edge on in its wall: three rings, the outer one the first. Asleep it is stone, awake it glows */
  private drawRune(ctx: CanvasRenderingContext2D) {
    const f = this.fight, F = this.room.floor, x = f.wall - f.row.side * 8, y = F - f.row.high, beat = 0.5 + 0.5 * Math.sin(this.pulse * 3);
    ctx.save();
    ctx.lineCap = 'round';
    const ring = (cx: number, cy: number, r: number, flat: number, w: number, c: string) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(cx, cy, r * flat, r, 0, 0, 7); ctx.stroke(); };
    if (f.awake && !f.down) { ctx.fillStyle = C.glow; ctx.beginPath(); ctx.ellipse(x, y, 34 + 6 * beat, 62 + 8 * beat, 0, 0, 7); ctx.fill(); }
    for (let i = 2; i >= 1; i--) ring(x, y, 46 - i * 14, 0.42, 5, f.awake ? '#3b8f88' : C.asleep);
    if (!f.down) ring(x, y, 46, 0.42, 7, f.awake ? C.lit : C.asleep);
    else { const k = Math.min(1, f.over / RUNE.falls); ring(x - f.row.side * 26 * k, Math.min(F - 12, y + 460 * k * k), 46, 0.42 + 0.5 * k, 7 * (1 - 0.3 * k), C.asleep); }
    ctx.strokeStyle = C.dark; ctx.lineWidth = 4;
    const cracks = [[[-14, -36], [-4, -48], [6, -40]], [[-16, 14], [-6, 26], [4, 20]], [[8, -8], [18, 0], [10, 12]], [[-6, 38], [4, 46], [14, 36]]];
    for (let i = 0; i < Math.min(4, f.part === 'game' || f.down ? 0 : f.cracks + 1); i++) { ctx.beginPath(); cracks[i].forEach(([a, b], k) => (k ? ctx.lineTo(x + a, y + b) : ctx.moveTo(x + a, y + b))); ctx.stroke(); }
    if (f.slab === 'cracked') { const m = (f.row.slab.x0 + f.row.slab.x1) / 2; ctx.beginPath(); ctx.moveTo(m - 8, F - 28); ctx.lineTo(m + 6, F - 17); ctx.lineTo(m - 4, F - 4); ctx.moveTo(m + 6, F - 17); ctx.lineTo(m + 26, F - 9); ctx.stroke(); }
    ctx.restore();
  }
  /** the storey under the floor: dark, but for what falls in through his holes; the slabs over it, and the places to knock on */
  private drawUnder(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const H = this.holes!, U = this.fight.row.under!, R = this.room, F = R.floor, L = F + U.deep, w = U.w, wide = R.x1 - R.x0;
    ctx.save();
    ctx.globalAlpha = this.dawn;
    ctx.fillStyle = '#1d2129'; ctx.fillRect(R.x0, F, wide, U.deep);
    ctx.fillStyle = '#272c36'; for (let k = 0; k < 7; k++) ctx.fillRect(R.x0 + ((k * 83) % (wide - 60)), F + 60 + ((k * 47) % 170), 58, 3);
    // (the light falls on just what he reaches)
    for (let i = 0; i < HOLES.n; i++) if (!H.whole[i]) {
      ctx.fillStyle = '#ffd98a2e'; ctx.beginPath(); ctx.moveTo(U.x + i * w, F); ctx.lineTo(U.x + (i + 1) * w, F); ctx.lineTo(Math.min(U.x + HOLES.n * w, U.x + (i + 2) * w), L); ctx.lineTo(Math.max(U.x, U.x + (i - 1) * w), L); ctx.fill();
      ctx.fillStyle = '#ffd98a'; ctx.fillRect(Math.max(U.x, U.x + (i - 1) * w), L, (Math.min(HOLES.n, i + 2) - Math.max(0, i - 1)) * w, 4);
    }
    for (const i of H.places) {
      const x = H.mid(i), y = L - 52, on = H.lit(i) && !H.broken[i] && !H.lying[i], beat = 0.5 + 0.5 * Math.sin(this.pulse * 3 + i);
      if (on) { ctx.fillStyle = C.glow; ctx.beginPath(); ctx.arc(x, y, 30 + 4 * beat, 0, 7); ctx.fill(); }
      ctx.strokeStyle = H.broken[i] ? '#0f1217' : on ? C.lit : '#3f4753'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, 19, 0.7, 5.6); ctx.stroke();
      ctx.lineWidth = 4; ctx.beginPath(); if (H.broken[i]) { ctx.moveTo(x - 9, y - 9); ctx.lineTo(x + 8, y + 9); ctx.moveTo(x + 9, y - 6); ctx.lineTo(x - 6, y + 8); } else ctx.arc(x, y, 7, 0, 7); ctx.stroke();
    }
    ctx.fillStyle = '#777f8c'; ctx.fillRect(R.x0, L + 4, wide, 200);
    const slab = (x: number, y: number) => { ctx.fillStyle = '#a0a8b4'; ctx.strokeStyle = '#3a3f49'; ctx.lineWidth = 2; ctx.beginPath(); ctx.rect(x + 1, y, w - 2, 34); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + w * 0.35, y); ctx.lineTo(x + w * 0.5, y + 14); ctx.lineTo(x + w * 0.42, y + 34); ctx.moveTo(x + w * 0.5, y + 14); ctx.lineTo(x + w * 0.75, y + 22); ctx.stroke(); };
    for (let i = 0; i < HOLES.n; i++) {
      if (H.whole[i]) slab(U.x + i * w, F);
      if (H.lying[i]) { ctx.fillStyle = '#a0a8b4'; ctx.strokeStyle = '#3a3f49'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(U.x + i * w + 2, L); ctx.lineTo(U.x + i * w + 14, L - 28); ctx.lineTo(U.x + (i + 1) * w - 14, L - 28); ctx.lineTo(U.x + (i + 1) * w - 2, L); ctx.fill(); ctx.stroke(); }
    }
    for (const q of H.falling) slab(U.x + q.i * w, F + (U.deep - 34) * (1 - q.t / HOLES.fall) ** 2);
    ctx.fillStyle = '#777f8c'; if (U.x > R.x0) ctx.fillRect(R.x0, F, U.x - R.x0, 34); ctx.fillRect(U.x + HOLES.n * w, F, R.x1 - U.x - HOLES.n * w, 34);
    ctx.fillStyle = '#323742'; const v = host.view; ctx.fillRect(v.x - 60, F, R.x0 - v.x + 60, U.deep + 200); ctx.fillRect(R.x1, F, v.x + v.w + 60 - R.x1, U.deep + 200);
    ctx.restore();
  }
  private drawWaves(ctx: CanvasRenderingContext2D) {
    const F = this.room.floor, { h, half } = RUNE.wave;
    ctx.save();
    ctx.fillStyle = C.wave;
    for (const w of this.fight.waves) { const k = 1 - 0.75 * Math.max(0, w.wait) / RUNE.wave.swells; ctx.globalAlpha = w.free ? 0.6 : 1; ctx.beginPath(); ctx.moveTo(w.x - half, F); ctx.quadraticCurveTo(w.x + w.d * 4 * k, F - h * 2.1 * k, w.x + half, F); ctx.fill(); }
    if (this.sweep !== null) { const x = this.sweep, H = RUNE.sweep.h; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.moveTo(x - 60, F); ctx.quadraticCurveTo(x - 6, F - H * 2.2, x + 34, F - 8); ctx.lineTo(x + 40, F); ctx.fill(); }
    ctx.fillStyle = C.bits;
    for (const b of this.bits) { ctx.globalAlpha = Math.min(1, b.t * 2); ctx.beginPath(); ctx.arc(b.x, b.y, 4.5, 0, 7); ctx.fill(); }
    ctx.restore();
  }
}
/** one hand on a stage: a level that lays a fight has the one that fights */
export const GOLEM_HAND_PIECE: PieceKind = { id: COPY_HAND_PIECE.id, start: (stage, host) => (stage.copies && stage.fight ? new GolemPiece(stage.copies, stage.fight, host) : COPY_HAND_PIECE.start(stage, host)) };
