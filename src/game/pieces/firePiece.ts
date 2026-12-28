/**
 * pieces/firePiece — FIRE ALONG A LINE on the piece hook (fireLine.ts has the rules; ENG-W9FIRE). `Fires` runs and draws any number of them, for this piece's rows (direct/lay.ts Beat.fires) and for
 * any other piece that throws one (pieces/lampRoadPiece.ts). A touch puts the coal out: a heart, on Easy a bump; and he is never bumped into anything. It names no stage.
 */
import { sound } from '../audio.ts';
import { inCanopy, paintWarn } from '../canopyPaint.ts';
import { drawEmber, drawEmberShadow, drawGlow, Sparks } from '../emberArt.ts';
import { FIRE, fireAsks, fireTouches, fireGlow, newFire, stepFire, type Fire, type FireHim, type FireRow, type FireThrow } from '../fireLine.ts';
import type { PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';

export type FireEvent = 'glow' | 'out' | 'touch' | 'past' | 'end';
/** is there floor for him `d` px to that side, and nothing solid he would be thrown into */
export function roomBeside(host: PieceHost, d: number): boolean {
  const p = host.player, x = p.x + d, a = Math.min(p.x, x) - 24, b = Math.max(p.x, x) + 24;
  return host.platforms.some((q) => !q.broken && Math.abs(q.y - p.y) < 40 && x > q.x && x < q.x + q.width) && !host.platforms.some((q) => !q.broken && q.y < p.y - 14 && q.y + q.height > p.y - 80 && q.x < b && q.x + q.width > a);
}

export class Fires {
  list: Fire[] = [];
  readonly sparks = new Sparks();
  readonly log: Array<{ t: number; what: FireEvent; kind: FireThrow['kind']; y: number; x: number }> = [];
  /** each noise it made, by name (a test counts them) */
  readonly heard: string[] = [];
  /** on: called with what each does (a lamp waits for one at its wick) */
  constructor(private readonly tells?: (q: Fire, what: FireEvent, host: PieceHost) => void, /** one has had him: none touches him for so long after (s) */ private readonly spares = 0) {}
  /** ... so much of it is left (s) */
  calm = 0;
  private hurt: PieceHurt | null = null;
  private readonly him: FireHim = { x: 0, y: 0, vx: 0, grounded: true };

  private say(name: string, play: () => void) { this.heard.push(name); play(); }
  send(spec: FireThrow, host: PieceHost): Fire {
    const q = newFire(spec, host.easy);
    this.list.push(q); this.note(q, 'glow', host);
    return q;
  }
  private note(q: Fire, what: FireEvent, host: PieceHost) { this.log.push({ t: host.t, what, kind: q.spec.kind, y: q.y, x: q.x }); this.tells?.(q, what, host); }
  /** he ducked for one that is coming: he stays down till it is over him, thumb or none; steering, he gets up (StagePiece.ducksHim) */
  down = false;
  /** his body as fire sees it, now */
  body(host: PieceHost): FireHim { const p = host.player; return Object.assign(this.him, { x: p.x, y: p.y, vx: p.vx, grounded: p.grounded, ducking: !!p.ducking, hanging: !!p.hanging }); }

  step(dt: number, host: PieceHost) {
    this.hurt = null;
    this.sparks.step(dt);
    const him = this.body(host), p = host.player;
    // (spared: he blinks, and they go through where he is)
    this.calm = Math.max(0, this.calm - dt); if (this.calm > 0) p.invincibleTimer = Math.max(p.invincibleTimer, this.calm);
    for (const q of this.list) {
      // (he is going round his branch: none has him till he is there. And one that reaches him while his press is on its way waits for it a moment)
      const near = q.phase === 'fly' && !q.hit && !q.past && !q.spec.leaps && this.calm <= 0, turns = !!host.turning, high = q.spec.kind === 'high' && p.grounded;
      // (and so a pull down waits for its duck, where down is a pull: pullThumb.ts)
      if (near && q.late === undefined && !turns && ((host.pressing && p.clawStill !== undefined === (q.spec.side < 0)) || (high && !!host.pulling && !him.ducking)) && fireTouches(q.x + q.vx * dt, q.y, him, q.spec)) q.late = 0;
      else if (q.late !== undefined && q.late < Infinity) q.late = turns || (high && him.ducking) ? Infinity : q.late + dt;
      const waits = q.late !== undefined && (q.late === Infinity || q.late < FIRE.late[host.easy ? 'easy' : 'normal']), over = !waits && q.late !== undefined && !q.hit;
      let ev = stepFire(q, dt, this.calm > 0 || turns || waits ? { ...him, y: Infinity } : him, host.easy);
      if (ev === 'past' && waits && q.late! < Infinity) { q.past = false; ev = null; } // (not decided yet)
      if (over && this.calm <= 0 && ev !== 'touch') { q.hit = true; q.phase = 'gone'; ev = 'touch'; } // (it did not come: it had him)
      if (!ev) continue;
      if (ev === 'out') this.say('out', () => sound.playWhoosh());
      else if (ev === 'end') this.sparks.burst(q.x, q.y, 8, 120);
      else if (ev === 'touch') {
        const away = q.x > p.x ? -1 : 1; this.calm = this.spares;
        this.sparks.burst(q.x, q.y, 14, 220);
        const bump = host.easy || !!q.spec.teach;
        this.say('touch', () => sound.playHitImpact(!bump));
        if (!bump) this.hurt = { amount: 1, fromX: q.x, ...(roomBeside(host, away * 80) ? {} : { hold: true }) };
        else if (p.hanging) host.shake(0.2);
        else host.toss?.(FIRE.bumpY, roomBeside(host, away * 80) ? away * FIRE.bumpX : 0);
      }
      this.note(q, ev, host);
    }
    // (a thumb that PULLED him down has said it all: he stays for one that only glows yet, and though the other thumb steers)
    const pulled = !!host.pulled, stays = !host.steer || pulled, ask = p.grounded && (p.ducking || this.down) && stays ? fireAsks(this.list, { ...him, vx: pulled ? 0 : him.vx, ducking: false }, pulled ? FIRE.pulled : FIRE.stays, pulled ? host.easy : undefined) : null;
    this.down = ask?.act === 'duck' || (this.down && stays && this.list.some((q) => q.phase === 'fly' && q.spec.kind === 'high' && !q.past && Math.abs(q.x - p.x) < 60));
    if (this.list.some((q) => q.phase === 'gone')) this.list = this.list.filter((q) => q.phase !== 'gone');
  }
  hurts(): PieceHurt | null { return this.hurt; }
  clear() { this.calm = 0; this.list = []; this.hurt = null; this.down = false; }

  /** under him: its shadow and its light on the ground before it */
  drawUnder(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const v = host.view;
    for (const q of this.list) {
      if (q.spec.side < 0) continue; // (one that runs along an underside lights nothing under it: its light on the wood was a stain in the open air; READ-2, 12-27)
      if (q.phase !== 'fly' || q.x < v.x - 80 || q.x > v.x + v.w + 80) continue;
      // (on the ground that is under it: it may fly at the height of a stone, over the floor beside it)
      const under = (x: number) => host.platforms.reduce((m, f) => (!f.broken && x > f.x && x < f.x + f.width && f.y > q.y ? Math.min(m, f.y) : m), Infinity), lit = q.x + Math.sign(q.vx) * 74, a = under(q.x), b = under(lit);
      if (a < Infinity) drawEmberShadow(ctx, q.x, a, FIRE.r, Math.max(0.3, 1.05 - (a - q.y) / 160));
      if (b < Infinity) { ctx.fillStyle = 'rgba(255, 190, 110, 0.4)'; ctx.beginPath(); ctx.ellipse(lit, b + 3, 34, 4.5, 0, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  /** over him: the glow in the dark, the coal, its sparks */
  drawOver(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const v = host.view;
    for (const q of this.list) {
      if (q.phase === 'glow') { const gx = Math.max(v.x + 26, Math.min(v.x + v.w - 26, q.x)), gk = q.t / fireGlow(host.easy, q.spec); drawGlow(ctx, gx, q.y, 66, 0.35 + gk * 0.75); if (inCanopy()) paintWarn(ctx, gx, q.y, gk, host.t); continue; }
      if (q.x > v.x - 90 && q.x < v.x + v.w + 90) drawEmber(ctx, q.x, q.y, FIRE.r, q.vx * 1.5, 0, host.t, 0.8);
      else if (q.x > v.x + v.w && q.vx < 0) { drawGlow(ctx, v.x + v.w - 26, q.y, 66, 1); if (inCanopy()) paintWarn(ctx, v.x + v.w - 26, q.y, 1, host.t); }
      else if (q.x < v.x && q.vx > 0) { drawGlow(ctx, v.x + 26, q.y, 66, 1); if (inCanopy()) paintWarn(ctx, v.x + 26, q.y, 1, host.t); }
    }
    this.sparks.draw(ctx);
  }
  guideDangers(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) { for (const q of this.list) out.push({ x0: q.x - 120, y0: q.y - 24, x1: q.x + 24, y1: q.y + 24 }); }
}

/** the rows a level lays */
export class FirePiece implements StagePiece {
  readonly kind = 'fire';
  readonly neverOnEasy = true as const;
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly fires = new Fires();
  /** when each was last sent, and whether he has left it since */
  private readonly sent: number[];
  private readonly near: boolean[];
  constructor(readonly rows: readonly FireRow[]) { this.sent = rows.map(() => -Infinity); this.near = rows.map(() => false); }
  step(dt: number, host: PieceHost) {
    const x = host.player.x;
    this.rows.forEach((r, i) => {
      const go = Math.sign(r.to - r.from), d = (x - r.from) * go, near = d > 0 && d <= r.ahead;
      if (near && (!this.near[i] || (r.again !== undefined && host.t - this.sent[i] >= r.again))) { this.sent[i] = host.t; this.fires.send({ ...r, side: r.side ?? 1 }, host); }
      this.near[i] = near;
    });
    this.fires.step(dt, host);
  }
  hurts() { return this.fires.hurts(); }
  ducksHim() { return this.fires.down; }
  respawn() { this.fires.clear(); this.near.fill(false); this.sent.fill(-Infinity); }
  guideDangers(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) { this.fires.guideDangers(out); }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) { if (layer === 'world') this.fires.drawUnder(ctx, host); else this.fires.drawOver(ctx, host); }
}
export const FIRE_PIECE: PieceKind = { id: 'fire', start: (stage) => (stage.fires?.length ? new FirePiece(stage.fires) : null) };
