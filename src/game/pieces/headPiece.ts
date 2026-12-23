/**
 * pieces/headPiece — THE HEAD on the piece hook (headRoll.ts has the rule; direct/lay.ts Beat.heads lays it): Pokey comes down on it, it opens an eye, and from there his
 * thumb leans and it goes a breath later. He trots on top by himself; a hop is his own hop, and it rolls on under him; a slide down ducks him. A beam knocks him off: it
 * looks round, rolls back and has him up again (no heart, a few seconds). The view holds the shaft across and the next floors under him. Gray. `log` is the play written down.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { sound } from '../audio.ts';
import { drawBeam, drawCrumb, drawGong, drawHead } from '../headArt.ts';
import { Ball, HEAD, type HeadLaid } from '../headRoll.ts';

export type HeadOn = 'waits' | 'on' | 'hop' | 'off' | 'up';
export interface HeadLog { t: number; what: 'on' | 'thump' | 'wall' | 'smash' | 'gong' | 'beam' | 'over' | 'under' | 'home'; x: number; y: number }
/** the page's own switch: how late it goes (s); unset: the row's */
export const HEAD_LATE: { now: number | null } = { now: null };
const BODY = { tall: 82, duck: 46, half: 13 } as const, WIDE = 84;
interface Bit { x: number; y: number; vx: number; vy: number; s: number; t: number; c: string }

export class HeadPiece implements StagePiece {
  readonly kind = 'head';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  ball: Ball;
  on: HeadOn = 'waits';
  readonly log: HeadLog[] = [];
  private readonly top: Platform;
  private readonly solids: Platform[];
  private t = 0; private offT = 0; private sits = NaN; private upFrom = { x: 0, y: 0 };
  private open = 0; private look = 0; private press = 0; private oh = 0; private shut = 1; private rumble = 0;
  private readonly rung: number[];
  private bits: Bit[] = [];
  private readonly met = new Set<number>();
  private best = -Infinity;

  constructor(readonly row: HeadLaid, platforms: readonly Platform[], private readonly easy: boolean) {
    this.ball = this.fresh();
    this.top = platforms.find((p) => p.id === row.id)!;
    this.solids = platforms.filter((p) => p !== this.top && p.type === 'solid' && p.height >= 50);
    this.rung = (row.gongs ?? []).map(() => 99);
  }
  ducks(): boolean { return this.on === 'on' || this.on === 'hop'; }
  private fresh(): Ball { return new Ball(this.row, this.easy, HEAD_LATE.now ?? HEAD.late[this.easy ? 'easy' : 'normal']); }
  private say(what: HeadLog['what'], host: PieceHost) { this.log.push({ t: host.t, what, x: Math.round(this.ball.x), y: Math.round(this.ball.y) }); }

  step(dt: number, host: PieceHost) {
    const p = host.player, b = this.ball, lean = host.steer ?? 0, was = this.on;
    this.t += dt; this.shut = this.t % HEAD.blink < 0.14 ? 0 : 1;
    this.rung.forEach((_, i) => { this.rung[i] += dt; });
    for (const q of this.bits) { q.t += dt; q.vy += 1500 * dt; q.x += q.vx * dt; const y = q.y; q.y += q.vy * dt; if (q.vy > 0) for (const f of this.solids) if (q.x > f.x && q.x < f.x + f.width && y <= f.y && q.y > f.y) { q.y = f.y - 1; q.vy *= -0.35; q.vx *= 0.6; break; } }
    if (this.bits.length && this.bits[0].t > 1.1) this.bits.shift();
    this.press = Math.max(0, this.press - dt * 5); this.oh = Math.max(0, this.oh - dt * 1.8);

    // is he on it: he has come down on its top, or a hop has left it
    const over = Math.abs(p.x - b.x) < WIDE / 2 + 12, stands = p.grounded && host.standingOnId === this.row.id;
    if (this.on === 'waits' || this.on === 'off') { if (stands || (this.on === 'waits' && over && p.vy >= 0 && p.y > b.top - 4 && p.y < b.top + 40)) this.mount(host); }
    else if (this.on === 'on' && !stands && p.vy < -60) this.on = 'hop';
    else if (this.on === 'hop' && (stands || (p.vy >= 0 && p.y >= b.top - 2))) { this.on = 'on'; this.press = Math.max(this.press, 0.3); }

    // it goes
    const x0 = b.x, y0 = b.top, riding = this.on === 'on' || this.on === 'hop';
    let go: number | undefined;
    if (this.on === 'waits') go = 0;
    else if (this.on === 'off') { this.offT += dt; const d = p.x - b.x; go = this.offT < HEAD.looks ? 0 : Math.sign(d) * Math.min(HEAD.home, 60 + Math.abs(d) * 3); 
      // (dazed: his thumb does nothing till it has him; and wherever he has got to, it has him in the end)
      if (p.grounded) { p.vx = 0; p.x = this.sits = Number.isNaN(this.sits) ? p.x : this.sits; } else this.sits = NaN;
      if ((this.offT > HEAD.looks && p.grounded && Math.abs(d) < HEAD.near && Math.abs(p.y - (b.y + HEAD.r)) < 60) || this.offT > HEAD.most) { this.on = 'up'; this.offT = 0; this.upFrom = { x: p.x, y: p.y }; sound.playBounce(); } }
    else if (this.on === 'up') { this.offT += dt; go = 0; }
    for (const e of b.step(dt, riding ? lean : 0, this.solids, go)) {
      this.say(e.what, host);
      if (e.what === 'thump') { this.press = 1; this.oh = 0.9; host.shake(Math.min(0.34, 0.1 + e.v / 4200)); sound.playRock(); this.dust(b.x, b.y + HEAD.r, 7); }
      else if (e.what === 'wall') { this.oh = 0.6; host.shake(Math.min(0.2, e.v / 1700)); sound.playLand(Math.min(1, e.v / 300)); this.dust(b.x + Math.sign(e.v) * HEAD.r, b.y, 3); }
      else if (e.what === 'gong') { this.rung[e.at] = 0; this.oh = 1; host.shake(0.18); sound.playPuzzle('bell' as never); }
      else { const c = this.row.crumbs![e.at]; host.shake(c.kind === 'wall' ? 0.2 : 0.06); if (c.kind === 'wall') { sound.playCrumble(); sound.playRock(); } else sound.playCrumble(); for (let i = 0; i < (c.kind === 'wall' ? 16 : 7); i++) this.bits.push({ x: c.x, y: c.floor - (c.kind === 'wall' ? 12 + i * 11 : 20), vx: b.vx * (0.5 + 0.09 * (i % 7)) + (i % 5) * 24 - 48, vy: -160 - (i % 6) * 70, s: c.kind === 'wall' ? 9 + (i % 4) * 2 : 6 + (i % 3) * 2, t: 0, c: c.kind === 'wall' ? '#cfc6b6' : '#c98b5e' }); }
    }
    this.top.x = b.x - WIDE / 2; this.top.y = b.top;
    this.rumble -= Math.abs(b.x - x0);
    if (this.rumble < 0 && !b.air && Math.abs(b.vx) > 60) { this.rumble = 46; sound.playLand(0.12 + 0.2 * Math.abs(b.vx) / HEAD.top.normal); }

    // and he with it: where the engine's own step will have him over its middle
    if (riding) {
      if (this.on === 'on') { p.y = b.top; p.vy = b.air ? 0 : Math.max(0, p.vy); p.grounded = true; }
      else {
        // (a floor over him is a roof; and none he passes on the way down holds him: he comes down on its head, wherever it has got to)
        if (p.vy < 0) for (const q of this.solids) if (b.x > q.x && b.x < q.x + q.width && q.y < p.y - BODY.tall && q.y + q.height > p.y - BODY.tall - 6) { p.vy = 0; break; }
        if (p.grounded && !stands) { p.y += 18; p.vy = 700; p.grounded = false; }
        else if (b.top - p.y > 170) p.vy = Math.max(p.vy, 500);
      }
      p.vx = b.vx * (Math.abs(b.vx) < 24 ? 0 : 1); p.x = b.x - p.vx * dt;
      if (lean) p.facing = lean > 0 ? 1 : -1;
      this.beams(host);
    } else if (this.on === 'up') {
      const u = Math.min(1, this.offT / HEAD.up); p.x = this.upFrom.x + (b.x - this.upFrom.x) * u; p.y = this.upFrom.y + (b.top - this.upFrom.y) * u - 54 * Math.sin(u * Math.PI); p.vx = 0; p.vy = 0; p.grounded = false;
      if (u >= 1) { this.mount(host); this.say('home', host); }
    }
    void y0; void was;
    // its eyes: open while he is on it; where he leans, at once
    const want = this.on === 'waits' ? 0 : 1, to = this.on === 'off' ? Math.sign(p.x - b.x) : lean;
    this.open += (want - this.open) * Math.min(1, dt * 7); this.look += (to - this.look) * Math.min(1, dt * 14);
    if (this.on !== 'waits' || Math.abs(p.x - b.x) < 700) this.view(host);
  }
  private mount(host: PieceHost) { if (this.on === 'waits') { this.oh = 0.7; sound.playStoneHears(); } this.on = 'on'; this.offT = 0; this.ball.hush(); this.press = 0.5; this.say('on', host); }
  /** a beam he is in the way of has him off; one he went over, or under, is told */
  private beams(host: PieceHost) {
    const p = host.player, b = this.ball;
    (this.row.beams ?? []).forEach((q, i) => {
      if (Math.abs(q.x - b.x) > 120 || q.y0 > b.y || q.y1 < b.top - 140) { this.met.delete(i); return; }
      if (Math.abs(q.x - b.x) > BODY.half + 10 || this.met.has(i)) return;
      const tall = p.ducking ? BODY.duck : BODY.tall;
      if (p.y > q.y0 + 12 && p.y - tall < q.y1 - 6) {
        const d = -Math.sign(b.vx || 1);
        // (once: up again under the same beam, it lets him by)
        this.met.add(i); this.on = 'off'; this.offT = 0; this.sits = NaN; b.hush(); this.oh = 1; p.vx = d * HEAD.off.x; p.vy = -HEAD.off.y; p.x += d * 14; p.grounded = false; host.shake(0.22); sound.playBounce(); this.say('beam', host);
      } else { this.met.add(i); this.say(p.y <= q.y0 + 12 ? 'over' : 'under', host); }
    });
  }
  private dust(x: number, y: number, n: number) { for (let i = 0; i < n; i++) this.bits.push({ x: x + (i - n / 2) * 15, y: y - 3, vx: (i - n / 2) * 52, vy: -120 - (i % 3) * 60, s: 5 + (i % 3) * 3, t: 0.35, c: '#b9b9c1' }); }
  /** the shaft whole across, him on it, and the floors to come: as far down as there is picture */
  private view(host: PieceHost) {
    const b = this.ball, v = host.view, up = v.h > v.w;
    host.frame({ x0: this.row.x0, x1: this.row.x1, y0: b.top - 130, y1: b.y + HEAD.r + (up ? 560 : 330) });
  }
  respawn(host: PieceHost) { const b = this.fresh(); this.ball = b; const p = host.player; b.x = p.x; b.y = p.y - HEAD.r; this.on = 'waits'; this.met.clear(); p.y = b.top - 2; this.best = -Infinity; void this.best; }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const b = this.ball, r = this.row;
    if (layer === 'world') {
      (r.gongs ?? []).forEach((q, i) => drawGong(ctx, q.x, q.y, this.rung[i]));
      (r.crumbs ?? []).forEach((c, i) => { if (!b.broken[i]) drawCrumb(ctx, c.kind, c.x, c.floor, 190); });
      const o = this.open * this.shut;
      drawHead(ctx, b.x, b.y, b.turn, [o, o], this.look, this.on === 'off' ? 0 : -0.35, this.press, this.oh);
      return;
    }
    for (const q of r.beams ?? []) drawBeam(ctx, q.x, q.y0, q.y1, this.low(q));
    for (const q of this.bits) { ctx.globalAlpha = Math.max(0, 1 - q.t / 1.1); ctx.fillStyle = q.c; ctx.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s); }
    ctx.globalAlpha = 1; void host;
  }
  low(q: { x: number; y1: number }): boolean { let f = Infinity; for (const p of this.solids) if (p.x <= q.x && p.x + p.width >= q.x && p.y > q.y1) f = Math.min(f, p.y); return f - q.y1 < 2 * HEAD.r + 40; }
}
export const HEAD_PIECE: PieceKind = { id: 'head', start: (stage, host) => (stage.heads?.length ? new HeadPiece(stage.heads[0], stage.platforms, host.easy) : null) };
