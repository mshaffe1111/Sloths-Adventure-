/**
 * pieces/firePiece — FIRE ALONG A LINE on the piece hook (fireLine.ts has the rules; ENG-W9FIRE). `Fires` runs and draws any number of them, for this piece's rows (direct/lay.ts Beat.fires) and for
 * any other piece that throws one (pieces/lampRoadPiece.ts). A touch puts the coal out: a heart, on Easy a bump; and he is never bumped into anything. It names no stage.
 */
import { sound } from '../audio.ts';
import { inCanopy, paintWarn } from '../canopyPaint.ts';
import { drawEmber, drawEmberShadow, drawGlow, Sparks } from '../emberArt.ts';
import { FIRE, fireAsks, fireTouches, fireGlow, fireY, newFire, stepFire, type Fire, type FireHim, type FireRow, type FireThrow } from '../fireLine.ts';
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
  constructor(private readonly tells?: (q: Fire, what: FireEvent, host: PieceHost) => void, /** one has had him: none touches him for so long after (s) */ private readonly spares = 0, /** he runs to meet them: each is out itself so long before it can be at him (s; FIRE.clear) */ private readonly early = 0) {}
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
    if (this.stood && !p.grounded && host.t - this.bumped > 0.3) this.offAt = host.t; /* (a hop of his own: no bump) */ this.stood = p.grounded;
    const side = p.hanging ? -1 : p.grounded ? 1 : 0; if (side && this.side && side !== this.side) { this.turnsAt = [this.turnsAt[1], this.turnsAt[2], host.t]; if (this.soonest(this.side, host) === Infinity && this.soonest(side, host) < FIRE.keeps) this.wrongAt = host.t; for (const q of this.list) if (q.spec.side === this.side && !q.past && (p.x - q.x) * Math.sign(q.vx) > 0) q.answered = true; } if (side) this.side = side;
    // (spared: he blinks, and they go through where he is)
    this.calm = Math.max(0, this.calm - dt); if (this.calm > 0) p.invincibleTimer = Math.max(p.invincibleTimer, this.calm);
    for (const q of this.list) {
      // (he is going round his branch: none has him till he is there. And one that reaches him while his press is on its way waits for it a moment)
      const near = q.phase === 'fly' && !q.hit && !q.past && !q.spec.leaps && this.calm <= 0, turns = !!host.turning, pulls = p.clawStill === undefined && !!host.pulling, hops = !p.grounded && p.vy < 0 && p.clawStill === undefined && !p.hanging && host.t - this.offAt < FIRE.late.hop, saved = turns || (!!q.pulls && (q.spec.kind === 'high' ? !!him.ducking : !p.grounded && p.vy < 0));
      // (and so where down is a pull (pullThumb.ts): a pull waits for its duck, and a flick for its hop)
      if (near && q.spec.kind === 'low' && hops && q.late === undefined && fireTouches(q.x + q.vx * dt, q.y, him, q.spec)) { q.late = Infinity; q.pulls = true; } // (he has just left the ground for it: a flick begun in time counts, however short; READ-2, 12-28: 24 px, 0.16 s before, was hit twice)
      if (near && q.late === undefined && !turns && ((host.pressing && p.clawStill !== undefined === (q.spec.side < 0)) || (pulls && p.grounded && !him.ducking)) && fireTouches(q.x + q.vx * dt, q.y, him, q.spec)) { q.late = 0; q.pulls = pulls; }
      else if (q.late !== undefined && q.late < Infinity) q.late = saved ? Infinity : q.late + dt;
      const waits = q.late !== undefined && (q.late === Infinity || q.late < FIRE.late[host.easy || (q.pulls && q.spec.kind === 'low') ? 'easy' : 'normal'] || (!!host.pressing && q.late < FIRE.late.lies)), over = !waits && q.late !== undefined && !q.hit;
      if (this.early && q.phase === 'glow' && q.t >= FIRE.gleam && !q.spec.leaps) { const way = Math.sign(p.x - q.x), inS = (Math.abs(p.x - q.x) - FIRE.r - FIRE.half) / Math.max(1, (q.vx - p.vx) * way); if (p.vx * way < -60 && inS <= this.early && inS > this.early - FIRE.near) q.t = Infinity; }
      let ev = stepFire(q, dt, this.calm > 0 || turns || waits ? { ...him, y: Infinity } : him, host.easy);
      if (ev === 'past' && waits && q.late! < Infinity) { q.past = false; ev = null; } // (not decided yet)
      if (over && this.calm <= 0 && ev !== 'touch') { q.hit = true; q.phase = 'gone'; ev = 'touch'; } // (it did not come: it had him)
      if (!ev) continue;
      if (ev === 'out') this.say('out', () => sound.playWhoosh());
      else if (ev === 'end') this.sparks.burst(q.x, q.y, 8, 120);
      else if (ev === 'touch') {
        const away = q.x > p.x ? -1 : 1; this.calm = this.spares; this.bumped = host.t;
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
  /** the next one that comes at him where he stands, or would were he down again, is a high one */
  wantsDuck(host: PieceHost): boolean { const p = host.player; return fireAsks(this.list, { ...this.body(host), y: p.grounded ? p.y : host.platforms.reduce((m, f) => (!f.broken && p.x > f.x && p.x < f.x + f.width && f.y >= p.y - 4 ? Math.min(m, f.y) : m), Infinity), vx: 0, grounded: true, ducking: false }, 1.4, host.easy)?.act === 'duck'; }
  /** one glows or comes along the side of the branch he is on, and would be at him within so long (s) */
  hot(host: PieceHost, soon: number = FIRE.hot): boolean { const p = host.player; return this.list.some((q) => { if (q.phase === 'gone' || q.past || q.hit || q.spec.leaps || (q.spec.side < 0) !== !!p.hanging) return false; if (q.late !== undefined && q.late < Infinity) return true; /* (it is at him, and waits for his thumb: a press that is held is a tap now too; READ-2, 12-28: it flew on through him, was not counted, and the hold never became one) */ const way = Math.sign(p.x - q.x), d = Math.abs(p.x - q.x) - FIRE.r - FIRE.half; return way === Math.sign(q.vx) && Math.abs(fireY(q.spec) - (p.hanging ? p.y - 71 : p.y - FIRE.r)) < 30 && d / Math.max(1, (q.vx - p.vx) * way) + (q.phase === 'glow' ? Math.max(0, fireGlow(host.easy, q.spec) - q.t) : 0) < soon; }); }
  /** so long till this one is at him, at his pace now (s); Infinity: it has gone by, or never comes */
  private till(q: Fire, host: PieceHost): number { const p = host.player; if (q.phase === 'gone' || q.past || q.hit || q.spec.leaps) return Infinity; const way = Math.sign(p.x - q.x), d = Math.abs(p.x - q.x) - FIRE.r - FIRE.half; return d < 0 ? 0 : way !== Math.sign(q.vx) ? Infinity : d / Math.max(1, (q.vx - p.vx) * way) + (q.phase === 'glow' ? Math.max(0, fireGlow(host.easy, q.spec) - q.t) : 0); }
  /** the soonest on that side (s) */
  private soonest(side: 1 | -1, host: PieceHost): number { return this.list.reduce((m, q) => (q.spec.side === side ? Math.min(m, this.till(q, host)) : m), Infinity); }
  /** a turn to side `to` now would bring him into one that has yet to go by him there: he has turned out of its way already, or his tap is about the next one, that comes on his own side after it. Asked every step as long as his tap is kept */
  bars(host: PieceHost, to: 1 | -1): boolean {
    if (this.calm > 0) return false; const next = this.soonest(-to as 1 | -1, host), goes = this.list.some((q) => { if (q.spec.side !== to) return false; const t = this.till(q, host); return t < FIRE.keeps && ((!!q.answered && !!q.spec.minds) || t < next && next < Infinity); }), on = host.t - this.barred < 0.1; if (!goes) return false;
    if (!on && next < Infinity && !this.list.some((q) => q.spec.row && q.phase !== 'gone') && (host.t - this.turnsAt[0] < FIRE.hasty || host.t - this.wrongAt < FIRE.wrong)) return false; this.barred = host.t; return true;
  }
  private barred = -9;
  /** when he last turned: the last three times (s) */
  private turnsAt = [-9, -9, -9];
  /** ... and into the way of one, though none came where he was (s) */
  private wrongAt = -9;
  /** one glows or comes along the top of this branch, towards him, and he is on his way to it: on the rock just before it, or in the air over it. A tap now is about that one */
  before(host: PieceHost, roots: ReadonlyArray<{ x0: number; x1: number; y: number; off?: boolean }>): boolean { const p = host.player; return this.list.some((q) => q.phase !== 'gone' && !q.past && !q.hit && !q.spec.leaps && q.spec.side > 0 && (p.x - q.x) * Math.sign(q.vx) > 0 && roots.some((r) => !r.off && Math.abs(r.y - q.spec.y) < 2 && p.x > r.x0 - FIRE.before && p.x < r.x1 + 20 && Math.abs(p.y - r.y) < 130)); }
  private side: 1 | -1 | 0 = 0;
  /** when he last left the ground (s) */
  private offAt = -9;
  private stood = true;
  private bumped = -9;
  clear() { this.barred = this.wrongAt = -9; this.calm = 0; this.list = []; this.hurt = null; this.down = false; }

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
