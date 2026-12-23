/**
 * pieces/hallPiece — THE GOLEM'S HALLS on the piece hook (hall.ts has the rule and its state; direct/lay.ts Beat.golemHalls lays them; hallArt.ts draws them): runs the hall he is
 * in, moves its pieces and him with them, keeps him on a piece that rides, floats its petals and frames the hall whole. The three sentries are never solid: he walks through them,
 * they never push, hold or hurt him. It names no stage. `log` is what happened and when (game time), for the tests and the toy's play log.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { sound } from '../audio.ts';
import { HALL, headroom, hisWay, left, newHall, rideEnds, stepHall, wayAt, wide, type HallEvent, type HallLaid, type HallRun } from '../hall.ts';
import { drawHall, drawPetal, drawSentry, type Petal } from '../hallArt.ts';

/** a petal: this high over the piece (a hop), across it in this long, this far to each side of its middle; caught this near his middle (px, s) */
export const HALL_PETAL = { up: 134, across: 1.9, side: 62, near: [27, 50], his: 42 } as const;
/** the view holds the hall whole from here on (px outside its doors), and this much air over its top floor */
const NEAR = 150, OVER = 150, SIDE = 30;
/** through a hole he is let fall this far (px); sideways, at rest this long, the view draws back for this long (s) */
const FELL = 130, CALM = 0.15, LOOK = 1.9;

export class HallPiece implements StagePiece {
  readonly kind = 'hall';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly runs: HallRun[];
  readonly log: Array<{ t: number; hall: number; what: HallEvent | 'petal' | 'missed' }> = [];
  petals: Petal[] = [];
  caught = 0;
  /** the hall he is in */
  now = 0;
  private plats: Platform[][] = [];
  private stood = false;
  /** sideways the view draws back to the whole hall as he comes to it, and once before each choice: this long still (s) */
  private back = 0;
  private calm = 0;
  private came = false;
  /** the three are set at his heels as he first steps */
  private fresh = true;

  constructor(readonly rows: readonly HallLaid[]) {
    this.runs = rows.map((r) => newHall(r, r.in[0] < 0 ? -60 : wide(r) + 60));
  }

  private find(host: PieceHost) {
    if (this.plats.length && this.plats.every((a) => a.every((q) => host.platforms.includes(q)))) return;
    this.plats = this.rows.map((r) => r.plats.map((id) => host.platforms.find((q) => q.id === id)!));
  }

  step(dt: number, host: PieceHost) {
    this.find(host);
    const p = host.player, k = this.now, r = this.rows[k], x = p.x - r.x;
    if (this.fresh) { this.fresh = false; this.enter(k, x); }
    const s = this.runs[k];
    const way = hisWay(r, s, x), stands = p.grounded && way !== null && Math.abs(p.y - r.y - way) < 8, hops = this.stood && !p.grounded && p.vy < -100;
    this.stood = stands;
    const on = s.ride?.q ?? null, was = on ? on.g * HALL.floor + on.y : 0, rode = !!s.ride;
    for (const what of stepHall(r, s, dt, { x, stands, moves: Math.abs(p.vx) > 20, hops, easy: host.easy })) this.heard(what, k, host);
    // the pieces to where they are now, and him with the one he rides, on his feet or in a hop
    s.pieces.forEach((q, i) => { this.plats[k][i].y = r.y + q.g * HALL.floor + q.y; });
    if (on) p.y += on.g * HALL.floor + on.y - was;
    if (p.vy < 0) {
      // (a floor over them: his head stops at it, and he never climbs on to it without the three. Easy's second jump reached its lip; and one begun on a piece still feeling for a
      //  hand reached the floor it came from)
      const top = r.y + (s.ride ? s.ride.q.g * HALL.floor + s.ride.q.y - HALL.hop : s.g * HALL.floor - headroom(r, s, x));
      if (p.y < top) { p.vy = 0; if (top - p.y < 14) p.y = top; }
    }
    if (s.ride) this.bring(dt, r, s, host);
    else this.missed(r, s, host);
    if (!rode && s.ride) this.float(r, s, x);
    else if (rode && !s.ride) this.lands(r, s);
    this.stepPetals(dt, r, s, host);
    this.look(dt, r, s, host, x);
  }

  private enter(k: number, x: number) {
    const r = this.rows[k], s = (this.runs[k] = newHall(r, x)), q = s.pieces.find((o) => o.c === s.first && o.g === s.g);
    this.petals = q && r.open ? [{ q, t: 0, from: 1, hangs: true, x: 0, y: 0, got: 0 }] : [];
  }

  /** he has dropped through a hole in their floor: nothing lost, he is back beside the nearest of the three */
  private missed(r: HallLaid, s: HallRun, host: PieceHost) {
    const p = host.player, down = p.y - r.y - s.g * HALL.floor;
    if (!s.three.length || !(down > FELL || (p.grounded && down > 24))) return;
    const by = s.three.reduce((a, b) => (Math.abs(b.x - (p.x - r.x)) < Math.abs(a.x - (p.x - r.x)) ? b : a));
    host.setBack(r.x + by.x, r.y + s.g * HALL.floor);
    s.log = [[s.t, by.x]];
    this.stood = false;
    this.log.push({ t: host.t, hall: this.now, what: 'missed' });
  }

  /** the hall whole: upright always; sideways, where that makes him small, for a look each time everybody has come to rest (SCOUT-W7's page) */
  private look(dt: number, r: HallLaid, s: HallRun, host: PieceHost, x: number) {
    const p = host.player, near = x > -NEAR && x < wide(r) + NEAR, still = !s.ride && p.grounded && Math.abs(p.vx) < 20 && s.three.every((q) => !q.goes);
    this.back = Math.max(0, this.back - dt);
    if (!still || !near) this.calm = Math.min(this.calm, 0.2);
    if (s.ride) this.calm = 0;
    if (near && still && this.calm < CALM && (this.calm += dt) >= CALM) this.back = LOOK;
    if (near && !this.came) { this.came = true; this.back = LOOK + 0.7; }
    if (near && (this.back > 0 || host.view.h > host.view.w)) host.frame({ x0: Math.min(r.x - SIDE, p.x - 60), x1: Math.max(r.x + wide(r) + SIDE, p.x + 60), y0: r.y - OVER, y1: r.y + (r.floors - 1) * HALL.floor + HALL.thick + 16, foot: host.view.h > 1.95 * host.view.w ? 0.7 : r.floors > 3 ? 0.82 : 0.76, still: true });
  }

  /** a piece goes with him at its very end: he is brought in from there, never at once */
  private bring(dt: number, r: HallLaid, s: HallRun, host: PieceHost) {
    const e = rideEnds(s)!, p = host.player, x = p.x - r.x, by = HALL.brought * dt;
    if (x < e[0]) { p.x = r.x + Math.min(e[0], x + by); p.vx = Math.max(0, p.vx); } else if (x > e[1]) { p.x = r.x + Math.max(e[1], x - by); p.vx = Math.min(0, p.vx); }
    this.edge = p.x;
  }
  private edge = 0;
  /** after the engine's step: on a piece that rides he walks and hops as he likes, and is kept off its ends */
  places(host: PieceHost) {
    const r = this.rows[this.now], e = rideEnds(this.runs[this.now]), p = host.player;
    if (!e) return false;
    // (one still being brought in goes no further out than he was)
    const lo = Math.min(r.x + e[0], this.edge), hi = Math.max(r.x + e[1], this.edge);
    if (p.x < lo || p.x > hi) { p.x = Math.max(lo, Math.min(hi, p.x)); p.vx = 0; }
    return false;
  }

  private heard(what: HallEvent, hall: number, host: PieceHost) {
    this.log.push({ t: host.t, hall, what });
    if (what === 'on') sound.playStoneHears();
    else if (what === 'goes' || what === 'legs') sound.playPuzzle('lift');
    else if (what === 'holds' || what === 'top') sound.playRock();
    else if (what === 'lands' || what === 'home' || what === 'stuck') sound.playLand(0.7);
    else if (what === 'misses') sound.playRockWarn();
  }

  // ───────────────────────────── petals (its own: the game's petals are counted by the stage) ─────────────────────────────
  /** he rides: one floats across at hop height, from the side he isn't on */
  private float(r: HallLaid, s: HallRun, x: number) {
    const R = s.ride!;
    this.petals = this.petals.filter((q) => q.got > 0);
    if ((R.kind === 'down' || R.kind === 'up') && r.petal?.includes(R.kind)) this.petals.push({ q: R.q, t: 0, from: x < left(R.q.c) + HALL.piece / 2 ? 1 : -1, hangs: false, x: 0, y: 0, got: 0 });
  }
  private lands(r: HallLaid, s: HallRun) {
    this.petals = this.petals.filter((q) => q.got > 0);
    const q = s.pieces.find((u) => u.c === s.rides[s.rides.length - 1].c && u.g === s.g);
    if (q && s.rides[s.rides.length - 1].kind === 'down' && r.again?.some((a) => a[0] === q.c && a[1] === q.g)) this.petals.push({ q, t: 0, from: 1, hangs: true, x: 0, y: 0, got: 0 });
  }
  private stepPetals(dt: number, r: HallLaid, s: HallRun, host: PieceHost) {
    const p = host.player, P = HALL_PETAL;
    for (const q of this.petals) {
      if (q.got) { q.got += dt; continue; }
      q.t += dt;
      q.x = r.x + left(q.q.c) + HALL.piece / 2 + (q.hangs ? 12 * Math.sin(q.t * 2) : q.from * P.side * (1 - 2 * Math.min(1, q.t / P.across)));
      q.y = r.y + q.q.g * HALL.floor + q.q.y - P.up + 4 * Math.sin(q.t * 3);
      if (Math.abs(q.x - p.x) < P.near[0] && Math.abs(q.y - (p.y - P.his)) < P.near[1]) { q.got = 0.01; this.caught++; sound.playFlowerPickup(this.caught); this.log.push({ t: host.t, hall: this.now, what: 'petal' }); }
    }
    if (this.petals.some((q) => q.got > 0.5)) this.petals = this.petals.filter((q) => q.got <= 0.5);
  }

  /** he is back at a rest: the hall he is in is as he found it, with the three at his heels */
  respawn(host: PieceHost) {
    this.find(host);
    const k = this.now, r = this.rows[k];
    this.enter(k, host.player.x - r.x);
    this.runs[k].pieces.forEach((q, i) => { this.plats[k][i].y = r.y + q.g * HALL.floor; });
    this.stood = this.came = false;
    this.back = this.calm = 0;
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 200, x1 = v.x + v.w / v.zoom + 200;
    this.rows.forEach((r, k) => {
      if (r.x + wide(r) + r.pass[0] + r.pass[1] < x0 || r.x - r.pass[0] - r.pass[1] > x1) return;
      const s = this.runs[k];
      ctx.save();
      ctx.translate(r.x, r.y);
      drawHall(ctx, r, s);
      for (const q of [...s.three].sort((a, b) => a.x - b.x)) drawSentry(ctx, q, wayAt(r, s, q.x) ?? s.g * HALL.floor, s.t);
      ctx.restore();
    });
    for (const q of this.petals) drawPetal(ctx, q);
  }
}

export const HALL_PIECE: PieceKind = {
  id: 'hall',
  start(stage) {
    return stage.golemHalls?.length ? new HallPiece(stage.golemHalls) : null;
  },
};
