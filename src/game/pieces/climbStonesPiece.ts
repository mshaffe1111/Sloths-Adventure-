/**
 * pieces/climbStonesPiece — THE STONES THAT CLIMB WITH HIM on the piece hook (ENG-W6LEAF; climbStones.ts has the rule; direct/lay.ts Beat.climbStones lays
 * them): moves each ledge in and out of its wall, asks the view to hold the shaft and the next place, and draws them. `log`: what each did and when, for the
 * tests. It never moves or hurts him, and names no stage.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { sound } from '../audio.ts';
import { breathNow } from '../faceStone.ts';
import { STONE, ledgeAt, newStoneRun, nextShown, outNow, slyStone, stepStone, stoneAgain, wholeFloor, stirStone, type ClimbLaid, type StoneEvent, type StoneRun } from '../climbStones.ts';
import { askStones, drawNextEyes, drawStone, warmStones } from '../climbStonesArt.ts';

/** the bar at the top of the screen covers this much of the view (css px, upright and sideways: cameraFollow.ts's band) */
const BAND = 118, BAND_SIDE = 58;
/** the frame puts 44 px of air round its box: this much of the shaft at either side needs none; and it opens for a rise of this much at most (px) */
const INSET = 30, RISE = 340;
const BOX = { x0: 0, x1: 0, y0: 0, y1: 0 };

export class ClimbStonesPiece implements StagePiece {
  readonly kind = 'climbStones';
  readonly layers: readonly PieceLayer[] = ['world'];
  runs: StoneRun[][];
  readonly log: Array<{ t: number; row: number; stone: number; what: Exclude<StoneEvent, null>; at: number }> = [];
  /** how long a stone has waited for its next place to come into his view (s), for the tests and the toy */
  waited = 0;
  /** each shaft's forks, by the right one (its stone, its place): how often he has trodden wrong there since he last trod right. A lost heart does not wipe it */
  readonly forks: Array<Array<{ stone: number; place: number; tries: number }>>;
  private plats: Platform[][] = [];
  private readonly his = { x: 0, y: 0 };
  /** each shaft's highest and lowest place, and the furthest over his head a stone of it ever goes from under him (px) */
  private readonly shaft: Array<{ top: number; foot: number; rise: number }>;
  /** the last ground he stood on: where his feet are, as the stones take it while he is in the air. One that stays home is none (Stone.home) */
  private feet = NaN;
  /** the last of the shafts' whole floors he stood on (its top): stoneAgain's */
  private floor = NaN;
  /** the last stone he trod on, and the one he came to that floor from: only THAT one is "the one I just stood on" */
  private last: StoneRun | null = null;
  private from: StoneRun | null = null;

  /** each shaft's whole floors, from wall to wall (their tops), and the noses of the stage (sneeze.ts): on one of those a stone of this storey is left alone */
  private floors: number[][] = [];

  constructor(readonly rows: readonly ClimbLaid[], private readonly noses: ReadonlySet<number> = new Set()) {
    this.runs = rows.map((c) => c.stones.map(newStoneRun));
    this.shaft = rows.map((c) => { const ys = c.stones.flatMap((s) => s.places.map((p) => p.y)); return { top: Math.min(...ys), foot: Math.max(...ys), rise: Math.max(...c.stones.flatMap((s) => s.places.map((p, i) => (i ? s.places[i - 1].y - p.y : 0)))) }; });
    this.forks = rows.map((c) => { const f: Array<{ stone: number; place: number; tries: number }> = []; for (const s of c.stones) if (s.rival && !f.some((q) => q.stone === s.rival!.stone && q.place === s.rival!.place)) f.push({ ...s.rival, tries: 0 }); return f; });
    askStones();
  }
  /** (under the title card, its picture in) */
  settle() { warmStones(); }
  private find(host: PieceHost) {
    if (this.plats.length && this.plats.every((q) => q.every((p) => host.platforms.includes(p)))) return;
    this.floors = this.rows.map((c) => host.platforms.filter((q) => wholeFloor(c, q.x, q.x + q.width)).map((q) => q.y));
    this.plats = this.rows.map((c) => c.ids.map((id) => host.platforms.find((q) => q.id === id)!));
  }
  /** the eyes at this place are on his screen now, clear of the bar at its top */
  private sees(p: { x: number; y: number }, host: PieceHost): boolean {
    const v = host.view, top = (v.h > v.w ? BAND : BAND_SIDE) / v.zoom;
    return p.x - 24 >= v.x && p.x + 24 <= v.x + v.w && p.y >= v.y + top && p.y + 26 <= v.y + v.h;
  }

  step(dt: number, host: PieceHost) {
    this.find(host);
    const p = host.player;
    const home = p.grounded && this.rows.some((c) => c.stones.some((s, i) => s.home && c.ids[i] === host.standingOnId));
    if ((p.grounded && !home) || Number.isNaN(this.feet)) this.feet = p.y;
    this.rows.forEach((c, k) => {
      const S = this.shaft[k];
      if (p.x < c.x0 - 30 || p.x > c.x1 + 30 || p.y < S.top - 200 || p.y > S.foot + 400) return;
      // (the view holds the shaft from wall to wall and what is over him, so that where a stone comes out next is there to see)
      BOX.x0 = c.x0 + INSET; BOX.x1 = c.x1 - INSET; BOX.y0 = p.y - Math.max(170, Math.min(S.rise, RISE)) - 24; BOX.y1 = p.y + 24;
      host.frame(BOX); host.focus(BOX);
      const mine = p.grounded ? this.plats[k].findIndex((q) => q && q.id === host.standingOnId) : -1;
      if (mine >= 0 && !home) this.last = this.runs[k][mine];
      else if (p.grounded) { const y = this.floors[k].find((q) => Math.abs(q - p.y) < 2); if (y !== undefined) { this.floor = y; this.from = this.last; } }
      const storey = p.grounded && this.noses.has(host.standingOnId) ? this.floors[k].reduce((a, y) => (y < p.y - 8 && y > a ? y : a), -Infinity) : undefined;
      c.stones.forEach((s, i) => {
        const r = this.runs[k][i], to = r.phase === 'breath' ? r.to : Math.min(r.at + 1, s.places.length - 1), seen = to === r.at || this.sees(s.places[to], host);
        if (r.phase === 'breath' && r.trod && r.t === 0 && !seen) this.waited += dt;
        const ev = stepStone(s, r, dt, { y: this.feet, on: mine === i, ground: p.grounded && !home && mine < 0, other: mine >= 0 && mine !== i && !home, seen, breath: breathNow(host.easy), stay: host.easy && !s.home ? STONE.stayEasy : 0, storey });
        if (s.sly) slyStone(r, s.places[0], p.x, p.y);
        this.place(k, i);
        const right = s.home ? undefined : this.forks[k].find((f) => f.stone === i && f.place === r.at);
        if (right) {
          if (mine === i) right.tries = 0;
          stirStone(r, dt, right.tries >= STONE.tries[host.easy ? 0 : 1] && p.grounded && !home && s.places[r.at].y < p.y - STONE.over && this.sees(s.places[r.at], host));
        }
        if (!ev) return;
        // (the one he stood on, out again over his head)
        if (ev === 'out' && r === this.from && r.trod && s.places[r.at].y < p.y - STONE.over && p.y <= this.floor + 1) host.moment?.(stoneAgain(this.floor));
        if (ev === 'heard' && s.rival) this.forks[k].find((f) => f.stone === s.rival!.stone && f.place === s.rival!.place)!.tries++;
        this.log.push({ t: host.t, row: k, stone: i, what: ev, at: r.at });
        if (ev === 'heard') { sound.playStoneHears(); if (s.home) sound.playWhoosh(); } else if (ev === 'in') sound.playStoneMoves(0.25); else sound.playKnock();
      });
    });
  }
  /** its platform where the ledge is now */
  private place(k: number, i: number) {
    const s = this.rows[k].stones[i], r = this.runs[k][i], q = this.plats[k][i], at = ledgeAt(s, s.places[r.at]);
    if (!q) return;
    q.x = at.x; q.y = s.places[r.at].y; q.broken = outNow(r) < STONE.solid;
  }
  respawn(host: PieceHost) { this.find(host); this.feet = this.floor = NaN; this.last = this.from = null; this.runs = this.rows.map((c) => c.stones.map(newStoneRun)); this.rows.forEach((c, k) => c.stones.forEach((_, i) => this.place(k, i))); }

  /** no card over the eyes that show him where */
  guideWants(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) {
    this.rows.forEach((c, k) => c.stones.forEach((s, i) => { const p = nextShown(s, this.runs[k][i]); if (p) out.push({ x0: p.x - 46, y0: p.y - 4, x1: p.x + 46, y1: p.y + 44 }); }));
  }
  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    // (asked on every frame, seen or not: a world entered lets every picture go, this one's too, and the title card waits only for what its first frame asks for)
    askStones();
    const v = host.view, y0 = v.y - 80, y1 = v.y + v.h + 40, his = this.his;
    his.x = host.player.x; his.y = host.player.y - 50;
    this.rows.forEach((c, k) => {
      if (c.x1 + 60 < v.x || c.x0 - 60 > v.x + v.w) return;
      c.stones.forEach((s, i) => { const r = this.runs[k][i], n = nextShown(s, r); if (n && n.y > y0 && n.y < y1) drawNextEyes(ctx, s, r, i, his); });
      c.stones.forEach((s, i) => { const r = this.runs[k][i], y = s.places[r.at].y; if (y > y0 && y < y1) drawStone(ctx, s, r, i, his); });
    });
  }
}
export const CLIMB_STONES_PIECE: PieceKind = { id: 'climbStones', start: (stage) => (stage.climbStones?.length ? new ClimbStonesPiece(stage.climbStones, new Set((stage.noses ?? []).map((n) => n.id))) : null) };
