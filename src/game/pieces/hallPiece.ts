/**
 * pieces/hallPiece — THE GOLEM'S HALLS on the piece hook (hall.ts has the rule and its state; direct/lay.ts Beat.golemHalls lays them; hallArt.ts draws them): runs the hall he is
 * in, moves its pieces and him with them, keeps him on a piece that rides, floats its petals and frames the hall whole. The three sentries are never solid: he walks through them,
 * they never push, hold or hurt him. It names no stage. `log` is what happened and when (game time), for the tests and the toy's play log.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { COMES_IN, PARTS } from '../brow.ts';
import { BrowRoom } from './browRoom.ts';
import { HUD_BAND } from '../cameraFollow.ts';
import { sound } from '../audio.ts';
import { introCardUp } from '../introCard.ts';
import { comesInAt, eyesOf, HALL, headroom, hisPiece, hisWay, hopOf, left, placeKey, newHall, rideEnds, stepHall, wayAt, wide, type HallEvent, type HallLaid, type HallRun, type Piece } from '../hall.ts';
import { browHides } from '../browArt.ts';
import { drawHall, drawPalm, hallHides, drawPetal, drawSentry, type Petal } from '../hallArt.ts';
import { Palms } from '../hallPalm.ts';

const fresh = (r: HallLaid): HallLaid => ({ ...r, solid: [...r.solid] });
/** through a door: dark, through, light again; up the stair the same, only there (s) */
const DOOR = { dark: 0.28, still: 0.12, light: 0.35 }, UP = { dark: 0.35, still: 0.1, light: 0.35 };
/** a petal over a piece: this high (a hop); caught this near his middle (px) */
export const HALL_PETAL = { up: 134, near: [27, 50], his: 42 } as const;
/** THUMBS HAVE SOMETHING TO DO (the lead, 6:39 PM: he watched for six seconds in ten). A RIDE IS A SLALOM (DIRECT-54's): four petals hang in the shaft, left and right in turn (two till
 *  the lead's 9:50 PM: his thumb was off for half the level), the first where he is not, the last where the floor feels for its hand, each at his middle as the floor goes by; there only while it moves. So far along it, so far to each side; and his when he is this near its height: as he passes it, not long before (px) */
export const SLALOM = { down: [58, 110, 162, 222], up: [28, 82, 136, 190], side: 62, near: 34 } as const;
/** and while the three are still coming one lies at the far end of the piece he has stepped on (it draws him in, and there is room for them), then one hangs over it, a hop high. So far from
 *  the piece's middle, so high over it (px) */
export const TRAIL = { up: 13, far: 62, over: 40 } as const;
/** the view holds the hall whole from here on (px outside its doors), and this much air over its top floor */
const NEAR = 150, OVER = 150, SIDE = 24, HOP = 190;
/** through a hole he is let fall this far (px); sideways, at rest this long, the view draws back for this long (s) */
const FELL = 130, CALM = 0.15, LOOK = 1.9;

const SHUT = [0, 0, 0, 0] as const;

export class HallPiece implements StagePiece {
  readonly kind = 'hall';
  readonly layers: readonly PieceLayer[] = ['world', 'screen'];
  /** (nobody says a word till GOOD.; a ride is run to and fro, and after wrong ones the right hand lifts a finger. "Try over here." stood over the door he had come in by) */
  readonly helps = true;
  /** the halls as they are now: a floor that has shut is plain floor in them */
  rows: HallLaid[];
  readonly runs: HallRun[];
  readonly log: Array<{ t: number; hall: number; what: HallEvent | 'petal' | 'missed' | 'door' | 'stair' | 'palm' | 'back up' }> = [];
  petals: Petal[] = [];
  caught = 0;
  /** the hall he is in */
  now = 0;
  private plats: Platform[][] = [];
  private lids: Array<Map<number, Platform>> = [];
  private hands: Platform[][] = [];
  /** the floor he is on, and the hands that lift him back up to the three */
  readonly palms = new Palms();
  private stood = false;
  /** he stands in the open way out: for so long (s) */
  private inDoor = 0;
  /** sideways the view draws back to the whole hall as he comes to it, and once before each choice: this long still (s) */
  private back = 0;
  private calm = 0;
  private came = false;
  /** the three are set at his heels as he first steps */
  private fresh = true;
  /** he is in the last room of all */
  inBrow = false;

  /** through a door into the next hall, or up the stair behind the wall: since when (s), and whether he is through */
  private way: { kind: 'door' | 'stair'; t: number; through: boolean } | null = null;

  constructor(private readonly laid: readonly HallLaid[], /** the brow, after the last hall */ readonly brow: BrowRoom | null = null) {
    this.inBrow = !!brow && !laid.length;
    this.rows = laid.map(fresh);
    const rows = laid;
    this.palms.f = laid[0]?.in[1] ?? 0;
    this.runs = rows.map((r) => newHall(r, r.in[0] < 0 ? -60 : wide(r) + 60));
  }

  private find(host: PieceHost) {
    if (this.plats.length && this.plats.every((a) => a.every((q) => host.platforms.includes(q)))) return;
    this.lids = this.laid.map((r) => new Map(r.lids.map((q) => [q.id, host.platforms.find((o) => o.id === q.id)!])));
    this.hands = this.laid.map((r) => r.palms.map((id) => host.platforms.find((q) => q.id === id)!));
    this.plats = this.laid.map((r) => r.plats.map((id) => host.platforms.find((q) => q.id === id)!));
  }

  step(dt: number, host: PieceHost) {
    if (this.inBrow) {
      if (this.fresh) { this.fresh = false; this.brow!.enter(host.easy, host.player.x - this.brow!.at.x); }
      if (this.way) this.pass(dt, host);
      this.brow!.step(dt, host);
      return;
    }
    this.find(host);
    const p = host.player, k = this.now, r = this.rows[k], x = p.x - r.x;
    if (this.fresh) { this.fresh = false; this.enter(k, x); }
    const s = this.runs[k];
    const way = hisWay(r, s, x), stands = p.grounded && way !== null && Math.abs(p.y - r.y - way) < 8, hops = this.stood && !p.grounded && p.vy < -100;
    this.stood = stands;
    const on = s.ride?.q ?? null, was = on ? on.g * HALL.floor + on.y : 0, rode = !!s.ride;
    for (const what of stepHall(r, s, dt, { x, stands, moves: Math.abs(p.vx) > 20, hops, easy: host.easy, alone: this.palms.alone(s), card: introCardUp() })) this.heard(what, k, host);
    // (down on a lower floor by himself: he goes where he likes; a hand lifts him back up)
    const up = this.palms.lifts;
    p.y += this.palms.step(r, s, dt, { x, y: p.y - r.y, stands: p.grounded, moves: Math.abs(p.vx) > 20, vy: p.vy });
    p.x += this.palms.dx;
    if (!up !== !this.palms.lifts) { this.log.push({ t: host.t, hall: k, what: up ? 'back up' : 'palm' }); if (up) sound.playLand(0.7); else sound.playStoneMoves(0.8); }
    if (this.palms.alone(s)) for (const q of s.three) { q.look = 1; q.lookT = 0.3; }
    this.hands[k].forEach((q, c) => { const h = this.palms.list.find((o) => o.c === c); q.broken = !h || h.ph === 'sinks'; if (h) q.y = r.y + h.y; });
    // the pieces to where they are now, and him with the one he rides, on his feet or in a hop
    s.pieces.forEach((q, i) => { this.plats[k][i].y = r.y + q.g * HALL.floor + q.y; });
    if (on) p.y += on.g * HALL.floor + on.y - was;
    if (p.vy < 0) {
      // (a floor over them: his head stops at it, and he never climbs on to it without the three. Easy's second jump reached its lip; and one begun on a piece still feeling for a
      //  hand reached the floor it came from)
      const top = r.y + (s.ride ? s.ride.q.g * HALL.floor + s.ride.q.y - HALL.hop : this.palms.lifts ? this.palms.lifts.y - HALL.hop : this.palms.f * HALL.floor - headroom(r, this.palms.alone(s) ? { ...s, g: this.palms.f } : s, x));
      if (p.y < top) { p.vy = 0; if (top - p.y < 14) p.y = top; }
    }
    if (s.ride) this.bring(dt, r, s, host);
    else this.missed(r, s, host);
    r.lids.forEach((q) => { const pl = this.lids[k].get(q.id); if (pl) pl.broken = !r.solid.some((o) => o[0] === q.c && o[1] === q.g); });
    this.through(dt, r, s, x, stands, host);
    if (!rode && s.ride) this.float(r, s, x);
    else if (rode && !s.ride) this.lands(r, s);
    this.trail(r, s, x, stands);
    this.stepPetals(dt, r, s, host);
    const open = this.way ? 4 : eyesOf(r, s, x, this.palms.f);
    this.eyes.forEach((q, i) => { this.eyes[i] += ((i < open ? 1 : 0) - q) * Math.min(1, dt * 9); });
    this.look(dt, r, s, host, x);
  }

  private enter(k: number, x: number, atDoor = false) {
    this.rows[k] = fresh(this.laid[k]);
    this.now = k;
    const r = this.rows[k], s = (this.runs[k] = newHall(r, x, atDoor)), q = s.pieces.find((o) => o.c === s.first && o.g === s.g), none = { t: 0, got: 0 };
    this.petals = (r.petals ?? []).map(([px, py]) => ({ ...none, q: null, x: r.x + px, y: r.y + py }));
    if (q && r.open) this.petals.push({ ...none, q, x: 0, y: 0 });
    this.stood = this.came = false;
    this.palms.list = []; this.palms.f = r.in[1];
    this.hands[k]?.forEach((q) => { q.broken = true; });
    this.back = this.calm = 0;
    this.had.clear();
    this.eyes.fill(0);
    this.off = atDoor && q ? x - left(q.c) - HALL.piece / 2 : 0;
  }
  /** the pieces that have had theirs while he waited, by place */
  private had = new Set<string>();
  private trail(r: HallLaid, s: HallRun, x: number, stands: boolean) {
    if (s.ride) return;
    const live = this.petals.some((q) => q.at !== undefined && !q.got), put = (q: Piece, at: number, up: number) => this.petals.push({ q, t: 0, x: 0, y: 0, got: 0, at, up });
    const q = stands ? hisPiece(r, s, x) : null;
    if (!q || s.first === q.c || !q.armed || live || !r.petal) return;
    // (on every piece alike, the right one or not; twice, and then no more from this place of the hall)
    const key = `${placeKey(s.pieces, s.g)}/${q.id}`, side = s.three.reduce((a, z) => a + z.x, 0) / 3 < left(q.c) + HALL.piece / 2 ? 1 : -1;
    if (q.n < 4 && !this.had.has(key)) { this.had.add(key); put(q, side * TRAIL.far, TRAIL.up); }
    else if (q.n < 4 && !this.had.has(`${key}+`)) { this.had.add(`${key}+`); put(q, side * TRAIL.over, HALL_PETAL.up - 8); }
  }

  /** the petal over the piece he comes in on hangs over HIM (px from its middle) */
  private off = 0;

  /** at the way out into the next hall, or in the passage of the stair: it goes dark, he is through, it is light again */
  private through(dt: number, r: HallLaid, s: HallRun, x: number, stands: boolean, host: PieceHost) {
    const W = wide(r), p = host.player, last = this.now === this.rows.length - 1 && !this.brow;
    if (!this.way) {
      // (who stands still in an open door goes through as well: READ-2 stood there in three halls)
      this.inDoor = stands && !s.ride && s.g === r.out[1] && Math.abs(p.vx) < 20 && (r.out[0] < 0 ? x < 26 : x > W - 26) && this.opens(r, s, x) ? this.inDoor + dt : 0;
      if (s.ride || !stands) return;
      if (!last && s.g === r.out[1] && ((r.out[0] < 0 ? x < -8 : x > W + 8) || this.inDoor > 0.3) && this.opens(r, s, x)) this.way = { kind: 'door', t: 0, through: false };
      else if (r.stair && s.g === r.floors - 1 && r.stair * (x - W / 2) > W / 2 + 14 && s.pieces.some((q) => q.g === 0)) this.way = { kind: 'stair', t: 0, through: false };
      if (this.way) { this.log.push({ t: host.t, hall: this.now, what: this.way.kind }); sound.playStep(); }
      return;
    }
    this.pass(dt, host);
  }
  /** he is through a door: here he stands, and here a lost life brings him back from now on, whichever way the level runs (hallView.ts hallRests) */
  private rest(host: PieceHost, x: number, y: number) { host.setBack(x, y, 'way'); host.flagAt?.(x, y); }
  private pass(dt: number, host: PieceHost) {
    const w = this.way!, T = w.kind === 'door' ? DOOR : UP, p = host.player, r = this.rows[this.now], s = this.runs[this.now], W = r ? wide(r) : 0;
    w.t += dt;
    if (w.t < T.dark + T.still) p.vx = 0;
    if (!w.through && w.t >= T.dark) {
      w.through = true;
      if (w.kind === 'door' && this.now === this.rows.length - 1) {
        // (into the last room: on the ledge before the great face, the three behind him)
        const b = this.brow!.at;
        this.rest(host, b.x + COMES_IN, b.y);
        p.invincibleTimer = 0;
        p.facing = 1;
        this.petals = [];
        this.inBrow = true;
        this.brow!.enter(host.easy, COMES_IN);
      } else if (w.kind === 'door') {
        const k = this.now + 1, n = this.laid[k], d = n.in[0], at = comesInAt(n);
        this.rest(host, n.x + at, n.y + n.in[1] * HALL.floor);
        // (a walk through a door is no mishap: he does not blink)
        p.invincibleTimer = 0;
        p.facing = -d as -1 | 1;
        this.enter(k, at, true);
      } else {
        // (up on the top floor, out of the wall, the three behind him)
        const d = r.stair!, e = d < 0 ? 0 : W;
        s.g = this.palms.f = 0;
        p.x = r.x + e - d * 40; p.y = r.y; p.vy = 0; p.facing = -d as -1 | 1;
        for (const q of s.three) { q.x = e + d * (20 + q.i * 32); q.f = -d as -1 | 1; q.round = 0; }
        s.log = [[s.t, e - d * 40]];
      }
    } else if (w.t >= T.dark + T.still + T.light) this.way = null;
  }
  /** the door of the hall he is in: how far each of its eyes is open (0..1) */
  private readonly eyes = [0, 0, 0, 0];
  /** every door opens to all four, and only to all four: an eye in it for each */
  private opens = (r: HallLaid, s: HallRun, x: number): boolean => eyesOf(r, s, x, this.palms.f) === 4;
  /** his thumb moves him again as soon as it grows light */
  holdsHim() { const w = this.way; return (this.inBrow && this.brow!.holdsHim()) || !!w && w.t < (w.kind === 'door' ? DOOR.dark + DOOR.still : UP.dark + UP.still); }

  /** he has dropped into the dark under the lowest floor: nothing lost, he is back beside the nearest of the three */
  private missed(r: HallLaid, s: HallRun, host: PieceHost) {
    const p = host.player, down = p.y - r.y - (r.floors - 1) * HALL.floor;
    if (down < FELL) return;
    const by = s.three.reduce((a, b) => (Math.abs(b.x - (p.x - r.x)) < Math.abs(a.x - (p.x - r.x)) ? b : a));
    host.setBack(r.x + by.x, r.y + s.g * HALL.floor, 'loss');
    s.log = [[s.t, by.x]];
    this.stood = false;
    this.palms.list = []; this.palms.f = s.g;
    this.log.push({ t: host.t, hall: this.now, what: 'missed' });
  }

  /** the hall whole: upright always; sideways, where that makes him small, for a look each time everybody has come to rest (SCOUT-W7's page) */
  private look(dt: number, r: HallLaid, s: HallRun, host: PieceHost, x: number) {
    if (r.big) return;
    const p = host.player, near = x > -NEAR && x < wide(r) + NEAR, still = !s.ride && p.grounded && Math.abs(p.vx) < 20 && s.three.every((q) => !q.goes);
    this.back = Math.max(0, this.back - dt);
    if (!still || !near) this.calm = Math.min(this.calm, 0.2);
    if (s.ride) this.calm = 0;
    if (near && still && this.calm < CALM && (this.calm += dt) >= CALM) this.back = LOOK;
    if (near && !this.came) { this.came = true; this.back = LOOK + 0.7; }
    if (near && (this.back > 0 || host.view.h > host.view.w)) {
      // (upright it fills the width from wall to wall and stands right under the HUD; what is free is below it, for his thumbs and for what belongs there: the lead, 6:18 PM.
      //  Out in a passage the picture takes him in too)
      const v = host.view, up = v.h > v.w, side = up ? SIDE : -30, W = wide(r), y1 = (r.floors - 1) * HALL.floor + HALL.thick + 16;
      host.frame({
        x0: x < 0 ? p.x - 60 : r.x + side, x1: x > W ? p.x + 60 : r.x + W - side, y0: r.y - OVER, y1: r.y + y1,
        foot: Math.min(0.9, (y1 + HOP + HUD_BAND.port / v.zoom) / v.h), still: true,
      });
    }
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
    if (this.inBrow) { this.brow!.places(host); return false; }
    const r = this.rows[this.now], e = rideEnds(this.runs[this.now]), p = host.player;
    if (!e) {
      const h = this.palms.ends(r);
      if (h && (p.x < r.x + h[0] || p.x > r.x + h[1])) { p.x = Math.max(r.x + h[0], Math.min(r.x + h[1], p.x)); p.vx = 0; }
      // (a door that is not open yet is a wall)
      const x = p.x - r.x, W = wide(r), d = r.out[0], s = this.runs[this.now];
      if (this.palms.f === r.out[1] && !this.way && d * (x - W / 2) > W / 2 - 14 && !this.opens(r, s, x)) { p.x = r.x + W / 2 + d * (W / 2 - 14); p.vx = 0; }
      return false;
    }
    // (one still being brought in goes no further out than he was)
    const lo = Math.min(r.x + e[0], this.edge), hi = Math.max(r.x + e[1], this.edge);
    if (p.x < lo || p.x > hi) { p.x = Math.max(lo, Math.min(hi, p.x)); p.vx = 0; }
    return false;
  }

  private heard(what: HallEvent, hall: number, host: PieceHost) {
    this.log.push({ t: host.t, hall, what });
    if (what === 'moss' || what === 'early') sound.playStoneHears();
    else if (what === 'on') sound.playStoneHears();
    else if (what === 'goes' || what === 'legs') sound.playStoneMoves(0.8);
    else if (what === 'holds' || what === 'top') sound.playKnock();
    else if (what === 'lands' || what === 'home' || what === 'stuck') sound.playLand(0.7);
    else if (what === 'misses') sound.playKnock();
  }

  // ───────────────────────────── petals (its own: the game's petals are counted by the stage) ─────────────────────────────
  /** he rides: the slalom */
  private float(r: HallLaid, s: HallRun, x: number) {
    const R = s.ride!, k = R.kind;
    this.off = 0;
    this.petals = this.petals.filter((q) => q.got > 0 || !q.q);
    if ((k !== 'down' && k !== 'up') || !r.petal?.includes(k)) return;
    const mid = left(R.q.c) + HALL.piece / 2, d = x < mid ? 1 : -1, y0 = r.y + R.q.g * HALL.floor - HALL_PETAL.his;
    SLALOM[k].forEach((far, n) => this.petals.push({ q: null, run: true, row: n + 1, t: 0, x: r.x + mid + d * (n % 2 ? -1 : 1) * SLALOM.side, y: y0 + (k === 'up' ? -far : far), got: 0 }));
  }
  private lands(r: HallLaid, s: HallRun) {
    this.petals = this.petals.filter((q) => q.got > 0 || !(q.q || q.run));
    const q = s.pieces.find((u) => u.c === s.rides[s.rides.length - 1].c && u.g === s.g);
    if (q && s.rides[s.rides.length - 1].kind === 'down' && r.again?.some((a) => a[0] === q.c && a[1] === q.g)) this.petals.push({ q, t: 0, x: 0, y: 0, got: 0 });
  }
  private stepPetals(dt: number, r: HallLaid, s: HallRun, host: PieceHost) {
    const p = host.player, P = HALL_PETAL;
    for (const q of this.petals) {
      if (q.got) { q.got += dt; continue; }
      // (the one for "again!" comes once he has landed: a hop begun on the ride took it along)
      if (q.q && q.at === undefined && !q.t && !p.grounded) continue;
      q.t += dt;
      if (q.q) {
      q.x = r.x + left(q.q.c) + HALL.piece / 2 + (q.at ?? this.off + 12 * Math.sin(q.t * 2));
      q.y = r.y + q.q.g * HALL.floor + q.q.y - (q.up ?? P.up) + 4 * Math.sin(q.t * 3);
      }
      if (Math.abs(q.x - p.x) < P.near[0] && Math.abs(q.y - (p.y - P.his)) < (q.run ? SLALOM.near : P.near[1])) { q.got = 0.01; this.caught++; host.petal?.(q.x, q.y, q.row); this.log.push({ t: host.t, hall: this.now, what: 'petal' }); }
    }
    if (this.petals.some((q) => q.got > 0.5)) this.petals = this.petals.filter((q) => q.got <= 0.5);
  }

  /** hall by hall; on the brow part by part; the end when he is whole. It never goes back: a lost ride is no way lost */
  far(): number {
    const n = this.rows.length + (this.brow ? 1 : 0), b = this.inBrow ? (this.brow!.run.done ? 1 : this.brow!.run.n / (PARTS.length + 1)) : 0;
    return ((this.inBrow ? this.rows.length : this.now) + b) / n;
  }
  ending(): boolean { return this.inBrow && this.brow!.run.done > 0; }
  ends(): boolean { return this.inBrow && this.brow!.ends(); }

  /** he is back at a rest: the hall he is in is as he found it, with the three at his heels */
  respawn(host: PieceHost) {
    this.way = null;
    if (this.inBrow) { this.brow!.again(host); return; }
    this.find(host);
    const k = this.now, r = this.laid[k];
    // (at the door he came in by: as he came in by it, the three through it behind him. With them at his side at once the hand he stands on took him down before he had seen where he was)
    const x = host.player.x - r.x, door = Math.abs(x - comesInAt(r)) < 4;
    host.player.facing = -r.in[0] as -1 | 1;
    this.enter(k, x, door);
    this.runs[k].pieces.forEach((q, i) => { this.plats[k][i].y = r.y + q.g * HALL.floor; });
  }

  allDark() { return this.way?.kind === 'door' && this.dark() >= 1; }
  /** how dark it is on the way through (0..1) */
  private dark(): number {
    const w = this.way, T = w?.kind === 'door' ? DOOR : UP;
    return !w ? 0 : w.t < T.dark ? w.t / T.dark : w.t < T.dark + T.still ? 1 : Math.max(0, 1 - (w.t - T.dark - T.still) / T.light);
  }

  /** (ENG-LIGHT) behind his hall's stones nothing of the sky is drawn (hallArt.ts hallHides) */
  hides(v: { x0: number; x1: number; y0: number; y1: number }) {
    const r = this.rows[this.now], o = this.inBrow ? this.brow!.at : r; if (!o) return null;
    const own = { x0: v.x0 - o.x, x1: v.x1 - o.x, y0: v.y0 - o.y, y1: v.y1 - o.y }, h = this.inBrow ? browHides(own) : hallHides(r, own);
    return h && { x0: h.x0 + o.x, x1: h.x1 + o.x, y0: h.y0 + o.y, y1: h.y1 + o.y };
  }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view;
    if (layer === 'screen') {
      // (through a door, and up the stair behind the wall: he goes into the dark and comes out of it)
      const a = this.dark();
      if (a > 0) { ctx.fillStyle = `rgba(13,15,20,${a.toFixed(3)})`; ctx.fillRect(0, 0, v.w, v.h); }
      return;
    }
    const x0 = v.x - 200, x1 = v.x + v.w + 200;
    if (this.inBrow) {
      this.brow!.draw(ctx, host);
      const q = this.brow!.petalAt();
      if (q) drawPetal(ctx, { q: null, ...q });
      return;
    }
    this.rows.forEach((r, k) => {
      if (r.x + wide(r) + 960 < x0 || r.x - 960 > x1) return;
      const s = this.runs[k];
      ctx.save();
      ctx.translate(r.x, r.y);
      drawHall(ctx, r, s, k === this.now ? this.eyes : SHUT, host.player.x - r.x, [v.x - r.x - 4, v.x + v.w - r.x + 4, v.y - r.y - 4, v.y + v.h - r.y + 4]);
      if (k === this.now) for (const q of this.palms.list) drawPalm(ctx, r, q, s.t);
      for (const q of [...s.three].sort((a, b) => a.x - b.x)) drawSentry(ctx, q, (wayAt(r, s, q.x) ?? s.g * HALL.floor) - hopOf(q), s.t);
      ctx.restore();
    });
    for (const q of this.petals) if (q.t) drawPetal(ctx, q);
  }
}

export const HALL_PIECE: PieceKind = {
  id: 'hall',
  start(stage) {
    return stage.golemHalls?.length || stage.golemBrow ? new HallPiece(stage.golemHalls ?? [], stage.golemBrow ? new BrowRoom(stage.golemBrow) : null) : null;
  },
};
