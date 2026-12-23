/**
 * pieces/headPiece — THE HEAD on the piece hook (headRoll.ts has the rule; direct/lay.ts Beat.heads lays it): Pokey comes down on it and it opens one eye; from there his thumb
 * leans, and it goes that way on the NEXT floor. He trots on top by himself, whatever it does; a hop is his own hop, and it is under him when he comes down. A bar he does
 * not hop has him off: he sits, it waits, and has him up again (no heart). The view holds this floor and where the next one begins. Gray. `log` is the play written down.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { sound } from '../audio.ts';
import { PHYS } from '../physics.ts';
import { drawBar, drawBreath, drawHead, drawLamps, drawPlug, drawPost } from '../headArt.ts';
import { Ball, HEAD, type HeadEvent, type HeadLaid } from '../headRoll.ts';

/** (`done`: it has come to its end, and he is his own again: it is a stone to stand on) */
export type HeadOn = 'waits' | 'on' | 'hop' | 'off' | 'up' | 'done';
export interface HeadLog { t: number; what: HeadEvent | 'on' | 'over' | 'bar' | 'home' | 'plug'; k: number }
const WIDE = 84, TALL = 89;
interface Bit { x: number; y: number; vx: number; vy: number; s: number; t: number }

export class HeadPiece implements StagePiece {
  readonly kind = 'head';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  ball: Ball;
  on: HeadOn = 'waits';
  readonly log: HeadLog[] = [];
  private readonly top: Platform;
  private readonly roofs: Platform[];
  private readonly plug?: Platform;
  private t = 0; private offT = 0; private sits = NaN; private from = { x: 0, y: 0 };
  private open: [number, number] = [0, 0]; /** where its eyes are drawn (-1 to 1) */ look = 0; private press = 0; private oh = 0; private rumble = 0;
  private free = false; private ran = 0;
  private bits: Bit[] = [];
  /** the bar of this floor: he is over it now; it is behind him, or has had him */
  private over = false; private met = -1;

  constructor(readonly row: HeadLaid, platforms: readonly Platform[], private readonly easy: boolean) {
    this.ball = new Ball(row, easy);
    this.top = platforms.find((p) => p.id === row.id)!;
    this.plug = platforms.find((p) => p.id === row.plug);
    this.roofs = platforms.filter((p) => p !== this.top && p.id !== row.plug && p.type === 'solid' && !p.broken);
  }
  ducks(): boolean { return this.on === 'on' || this.on === 'hop'; }
  private say(what: HeadLog['what'], host: PieceHost) { this.log.push({ t: host.t, what, k: this.ball.k }); }

  step(dt: number, host: PieceHost) {
    const p = host.player, b = this.ball, lean = host.steer ?? 0;
    this.t += dt;
    for (const q of this.bits) { q.t += dt; q.vy += 900 * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
    while (this.bits.length && this.bits[0].t > 0.8) this.bits.shift();
    this.press = Math.max(0, this.press - dt * 4.5); this.oh = Math.max(0, this.oh - dt * 1.6);

    // is he on it: he has come down on its top; or a hop has left it
    const stands = p.grounded && host.standingOnId === this.row.id;
    if (this.on === 'waits') { if (stands || (Math.abs(p.x - b.x) < WIDE / 2 + 12 && p.vy >= 0 && p.y > b.top - 4 && p.y < b.top + 40)) { sound.playStoneHears(); this.mount(host); } else this.draws(host); }
    else if (this.on === 'on' && !stands && p.vy < -60) this.on = 'hop';
    else if (this.on === 'hop' && p.vy >= 0 && (stands || p.y >= b.top - 2)) { this.on = 'on'; this.press = Math.max(this.press, 0.35); }

    if (b.ended && this.on === 'on' && (this.offT += dt) > 0.7) this.on = 'done';
    const x0 = b.x, riding = this.on === 'on' || this.on === 'hop';
    // (the thumb that ran him onto it is no lean yet: it sleeps till he lets go and leans, or has leaned on for a second)
    if (!lean) this.free = true; else if (riding && b.asleep) this.ran += dt;
    for (const e of b.step(dt, riding && (this.free || this.ran > 1) ? lean : 0, this.on === 'off' || this.on === 'up')) {
      this.say(e, host);
      if (e === 'lean') sound.playStoneHears();
      else if (e === 'land') { this.press = 1; this.oh = 0.8; this.over = false; host.shake(0.2); sound.playRock(); this.dust(b.x, b.y + HEAD.r, 8); }
      else if (e === 'bump') { this.press = 0.6; this.oh = 1; host.shake(0.16); sound.playLand(1); this.dust(b.x - this.row.path[b.k].way * HEAD.r, b.y + 10, 5); }
      else if (e === 'goes' || e === 'turns') sound.playPuzzle('lift');
    }
    // (out goes the stopper, stone by stone)
    if (this.plug && !this.plug.broken && b.k === 0 && (b.x - this.row.path[0].x) * this.row.path[0].way + HEAD.r > HEAD.open - 8) { this.plug.broken = true; this.say('plug', host); host.shake(0.3); sound.playCrumble(); for (let y = 0; y < HEAD.plug.high; y += 60) this.dust(this.plug.x + HEAD.plug.wide / 2, this.plug.y + y + 60, 3); }
    this.top.x = b.x - WIDE / 2; this.top.y = b.top;
    this.rumble -= Math.abs(b.x - x0);
    if (this.rumble < 0 && !b.air && Math.abs(b.vx) > 40) { this.rumble = 52; sound.playLand(0.14); }

    // and he with it: the engine's own step has him over its middle, whatever it does under him
    if (riding) {
      if (this.on === 'on') { p.y = b.top; p.vy = 0; p.grounded = true; }
      else {
        // (a floor over him is a roof)
        if (p.vy < 0) for (const q of this.roofs) if (p.x > q.x - 8 && p.x < q.x + q.width + 8 && q.y < p.y - TALL && q.y + q.height > p.y - TALL - 8) { p.vy = 0; break; }
      }
      const vx = (b.x - x0) / dt; p.vx = Math.abs(vx) < 12 ? 0 : vx; p.x = b.x - p.vx * dt;
      if (lean) p.facing = lean > 0 ? 1 : -1; else if (b.vx) p.facing = b.vx > 0 ? 1 : -1;
      this.bar(host);
    } else if (this.on === 'off') {
      this.offT += dt;
      if (p.grounded) { p.vx = 0; p.x = this.sits = Number.isNaN(this.sits) ? p.x : this.sits; }
      if (this.offT > HEAD.sits) { this.on = 'up'; this.offT = 0; this.from = { x: p.x, y: p.y }; sound.playBounce(); }
    } else if (this.on === 'up') {
      this.offT += dt; const u = Math.min(1, this.offT / HEAD.up);
      p.x = this.from.x + (b.x - this.from.x) * u; p.y = this.from.y + (b.top - this.from.y) * u - 54 * Math.sin(u * Math.PI); p.vx = p.vy = 0; p.grounded = false;
      if (u >= 1) { this.mount(host); this.say('home', host); }
    }
    // its eyes: one opens as he comes down on it; both, once he has leaned; and they go where he leans at once
    const shut = this.t % HEAD.blink < 0.14, want = this.on === 'waits' || this.on === 'done' ? [0, 0] : b.asleep ? [this.t % 5 < 1.6 ? 0.55 : 0, 0] : [shut ? 0 : 1, shut ? 0 : 1];
    for (const i of [0, 1]) this.open[i] += (want[i] - this.open[i]) * Math.min(1, dt * (shut ? 30 : 9));
    this.look += (b.look - this.look) * Math.min(1, dt * 16);
    if (Math.abs(p.y - b.y) < 900) this.view(host);
  }
  /** it sleeps, and he comes down near it: over its middle by the time his feet are at its top (the way of every platform he is meant to land on) */
  private draws(host: PieceHost) {
    const p = host.player, b = this.ball, h = b.top - p.y, d = b.x - p.x; if (p.grounded || p.vy < 0 || h <= 0 || Math.abs(d) > HEAD.draw.near) return;
    const g = PHYS.gravDown, t = Math.max(1 / 30, (Math.sqrt(p.vy * p.vy + 2 * g * h) - p.vy) / g); p.vx = Math.max(-HEAD.draw.most, Math.min(HEAD.draw.most, d / t));
  }
  private mount(host: PieceHost) { this.on = 'on'; this.offT = 0; this.press = 0.5; this.say('on', host); const p = host.player; p.y = this.ball.top; p.vy = 0; p.grounded = true; }
  /** the bar over this floor's open way: it goes under; he is over it, or it has him off */
  private bar(host: PieceHost) {
    const b = this.ball, f = this.row.path[b.k], p = host.player;
    if (b.air || !f?.bar || this.met === b.k) return;
    const d = Math.abs(b.x - (f.x + f.way * f.bar));
    if (d < HEAD.bar.near) {
      if (b.top - p.y >= HEAD.bar.feet) { this.over = true; return; }
      if (this.over) return;
      this.met = b.k; this.on = 'off'; this.offT = 0; this.sits = NaN; this.oh = 1; p.vx = -Math.sign(b.vx || 1) * HEAD.off.x; p.vy = -HEAD.off.y; p.x -= Math.sign(b.vx || 1) * 16; p.grounded = false; host.shake(0.2); sound.playBounce(); this.say('bar', host);
    } else if (this.over) { this.over = false; this.met = b.k; this.say('over', host); }
  }
  private dust(x: number, y: number, n: number) { for (let i = 0; i < n; i++) this.bits.push({ x: x + (i - n / 2) * 15, y: y - 3, vx: (i - n / 2) * 46, vy: -90 - (i % 3) * 55, s: 5 + (i % 3) * 3, t: 0 }); }
  /** this floor whole, and where it comes down on the next one: if that one goes back, its open end is in the picture; if it goes on, its lamps run out of it that way */
  private view(host: PieceHost) {
    const b = this.ball, v = host.view, f = this.row.path[Math.min(b.k + (b.air ? 1 : 0), this.row.path.length - 1)], a = f.x - f.way * (HEAD.shut + 20), c = f.x + f.way * (HEAD.open + HEAD.past + HEAD.r);
    host.frame(b.ended ? { x0: b.x - 160, x1: b.x + 380, y0: b.top - 130, y1: b.y + HEAD.r + 60 } : { x0: Math.min(a, c), x1: Math.max(a, c), y0: b.top - 120, y1: b.y + HEAD.r + (v.h > v.w ? 480 : 345) });
  }
  respawn() { if (this.plug) this.plug.broken = false; this.free = false; this.ran = 0; this.ball = new Ball(this.row, this.easy); this.on = 'waits'; this.met = -1; this.over = false; this.top.x = this.ball.x - WIDE / 2; this.top.y = this.ball.top; }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const b = this.ball, v = host.view, y0 = v.y - 200, y1 = v.y + v.h / v.zoom + 300;
    if (layer === 'world') {
      this.row.path.forEach((f, k) => { if (f.y < y0 || f.y > y1) return; const up = k ? f.y - this.row.path[k - 1].y : 300; drawPost(ctx, f.x - f.way * (HEAD.shut + HEAD.r + 15), f.y, up - HEAD.slab); drawLamps(ctx, f.x, f.y, f.way, k - b.k, this.t); });
      if (this.plug && !this.plug.broken) drawPlug(ctx, this.plug.x, this.plug.y, HEAD.plug.wide, HEAD.plug.high);
      drawHead(ctx, b.x, b.y, b.turn, this.open, this.look, this.press, this.oh);
      if (b.out >= 0 && !b.ended) drawBreath(ctx, b.x, b.y, b.out, b.look || 1);
      return;
    }
    this.row.path.forEach((f, k) => { if (f.bar && f.y > y0 && f.y < y1) drawBar(ctx, f.x + f.way * f.bar, f.y - 2 * HEAD.r - 38, k ? this.row.path[k - 1].y + HEAD.slab : f.y - 300); });
    ctx.fillStyle = '#b9b9c1'; for (const q of this.bits) { ctx.globalAlpha = Math.max(0, 1 - q.t / 0.8); ctx.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s); } ctx.globalAlpha = 1;
  }
}
export const HEAD_PIECE: PieceKind = { id: 'head', start: (stage, host) => (stage.heads?.length ? new HeadPiece(stage.heads[0], stage.platforms, host.easy) : null) };
