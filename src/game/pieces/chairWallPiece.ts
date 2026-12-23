/**
 * pieces/chairWallPiece — WALLS OF CHAIRS, AND CHAIRS ALONE, on the piece hook (chairWall.ts has the rules; direct/lay.ts Beat.chairWalls and Beat.loneChairs lay them; ENG-W6LIGHTS). It keeps
 * his order from the moment a carving is done, for as long as the stage lasts: a flag, a lost life and a pause leave it as it is. A wall whose carving he walked past stays shut, and near it
 * the carving glows. Drawn by chairArt.ts. It never hurts him, and names no stage.
 */
import { sound } from '../audio.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Collectible, Platform } from '../types.ts';
import { breathNow } from '../faceStone.ts';
import { CHAIR, ChairWall, ledgeUp, newLone, peepSeat, orderOf, seatAt, seatEyes, stepLone, type ChairRow, type ChairWallRow, type LoneChair } from '../chairWall.ts';
import { drawChair, drawCarvingGlow, drawLedge, drawLoosePetal, drawWall } from '../chairArt.ts';

/** a wall as the stage holds it: which picture fills each flight (-1: its order is in the row), its seats' platforms, and its petals */
export interface ChairWallLaid { row: ChairWallRow; pictures: number[]; seats: number[]; petals: number[]; /** its carvings' places, to glow */ carvings: Array<{ x: number; floor: number }> }
export interface ChairLaid extends ChairRow { seat: number; /** the ground its column stands on */ foot: number }
type Put = (p: { x: number; y: number; width: number; height: number }) => number;
/** a petal shaken loose: how fast it falls, how far it sways to each side, how high over the ground it lies (px) */
const PETAL = { fall: 230, sway: 26, lies: 30 } as const;
/** the first animal of the second flight, of a wall or a carving, is the sixth */
export const animalOf = (i: number): number => i % 10;

export function layChairWall(r: ChairWallRow, pictures: ReadonlyArray<{ id?: string; x: number; floor: number }>, put: Put, petal: (x: number, y: number) => number): ChairWallLaid {
  const of = r.from.map((q) => (typeof q === 'string' ? pictures.findIndex((p) => p.id === q) : -1)), n = r.from.length * CHAIR.cols;
  return {
    row: r, pictures: of, carvings: of.filter((k) => k >= 0).map((k) => ({ x: pictures[k].x, floor: pictures[k].floor })),
    seats: Array.from({ length: n }, (_, i) => { const q = seatAt(r, i, 0); return put({ x: q.x - CHAIR.w / 2, y: q.y, width: CHAIR.w, height: CHAIR.lip }); }),
    petals: r.shows ? Array.from({ length: n }, (_, i) => { const q = seatAt(r, i, 2); return petal(q.x, q.y); }) : [],
  };
}
export const layChair = (r: ChairRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>, put: Put): ChairLaid => ({ ...r, foot: Math.min(...floors.filter((q) => q.y > r.y && r.x > q.x0 && r.x < q.x1).map((q) => q.y)), seat: put({ x: r.x - CHAIR.w / 2, y: r.y, width: CHAIR.w, height: CHAIR.lip }) });

interface Fall { it: Collectible; x: number; at: number; lies: number }
interface WallNow { laid: ChairWallLaid; run: ChairWall; seats: Platform[]; petals: Array<Collectible | undefined>; falls: Fall[]; near: boolean; /** how long he has been shown each flight whole (s) */ seen: number[] }

export class ChairWallPiece implements StagePiece {
  readonly kind = 'chairWall';
  readonly layers: readonly PieceLayer[] = ['back', 'world'];
  readonly walls: WallNow[];
  readonly lone: Array<{ laid: ChairLaid; run: LoneChair; seat: Platform }>;
  /** what each chair did, and when (game time): for the tests and a toy's play log */
  readonly log: Array<{ t: number; wall: number; what: string; seat: number }> = [];

  constructor(private readonly stage: GeneratedStage, easy: boolean) {
    const by = (id: number) => stage.platforms.find((q) => q.id === id) as Platform;
    this.walls = (stage.chairWalls ?? []).map((laid) => ({ laid, run: new ChairWall(laid.row, easy), seats: laid.seats.map(by), petals: laid.petals.map((id) => stage.collectibles.find((q) => q.id === id)), falls: [], near: false, seen: [] }));
    this.lone = (stage.loneChairs ?? []).map((laid) => ({ laid, run: newLone(), seat: by(laid.seat) }));
    for (const w of this.walls) this.place(w);
    for (const l of this.lone) l.seat.broken = false;
  }
  /** a carving is done: every wall that waits for it has his order */
  takeSquares(squares: ReadonlyArray<{ x: number }>, _look: unknown, which: number) {
    for (const w of this.walls) w.laid.pictures.forEach((k, f) => { if (k === which) { w.run.fill(f, orderOf(squares)); this.place(w); } });
  }
  /** the seats where his order puts them, there to stand on or not */
  private place(w: WallNow) {
    w.seats.forEach((q, i) => {
      const c = w.run.order[i];
      if (c === null) { q.broken = true; return; }
      q.x = seatAt(w.laid.row, i, c).x - CHAIR.w / 2;
      q.broken = w.run.seats[i].k < CHAIR.solid;
    });
  }

  step(dt: number, host: PieceHost) {
    const p = host.player, on = p.grounded ? host.standingOnId : -1, breath = breathNow(host.easy);
    this.walls.forEach((w, k) => {
      const r = w.laid.row, seat = on < 0 ? -1 : w.laid.seats.indexOf(on), wide = CHAIR.cols * CHAIR.col;
      // (plain ground is any that is not a chair of it)
      const ev = w.run.step(dt, { seat, ground: p.grounded && seat < 0 ? p.y : null }, breath);
      w.near = w.run.phase === 'shut' && p.x > r.x - 20 && p.x < r.x + wide + 160 && Math.abs(p.y - r.floor) < 200;
      for (const e of ev) {
        this.log.push({ t: host.t, wall: k, what: e.what, seat: e.seat });
        if (e.what === 'eyes') { sound.playStoneHears(); this.loose(w, e.seat, host.t); }
        else if (e.what === 'trod') { if (r.mode !== 'stays') sound.playStoneHears(); }
        else if (e.what === 'out' || e.what === 'in') sound.playRock();
      }
      // (as their eyes open he sees all of them, and himself)
      if (w.run.phase === 'eyes' || (r.shows && w.run.t < w.run.n * CHAIR.step + 0.5 && w.run.phase === 'open')) {
        w.seen[0] = CHAIR.look;
        const top = r.floor - ledgeUp(r.from.length) + 20, x0 = Math.min(p.x - 60, r.x - 20), x1 = Math.max(p.x + 60, r.x + wide + 20);
        host.frame({ x0, x1, y0: Math.min(top, p.y - 110), y1: Math.max(r.floor, p.y) + 20 });
      }
      this.view(w, dt, host);
      w.run.seats.forEach((s, i) => peepSeat(s, dt, i === seat, p.x - (w.seats[i].x + CHAIR.w / 2)));
      this.place(w);
      this.drop(w, host.t);
    });
    for (const l of this.lone) {
      const rides = on === l.laid.seat, low = l.run.low, e = stepLone(l.run, l.laid, dt, rides, breath);
      if (e) { this.log.push({ t: host.t, wall: -1, what: e, seat: this.lone.indexOf(l) }); if (e === 'trod') sound.playStoneHears(); else sound.playRock(); }
      peepSeat(l.run.seat, dt, rides, p.x - l.laid.x);
      l.seat.y = l.laid.y + l.run.low;
      if (rides) p.y += l.run.low - low;
      l.seat.broken = l.run.seat.k < CHAIR.solid;
    }
  }
  /**
   * WHAT HE SEES OF IT. At the wall for the first time, before his first hop, the whole flight, once, for a second. From then on the wall's whole width and what he hops by: going up the chairs
   * he has called, going down the next two; a box of one size that goes with him, so nothing swells as he climbs. From the ledge he starts down from it is held already
   */
  private view(w: WallNow, dt: number, host: PieceHost) {
    const r = w.laid.row, p = host.player, wide = CHAIR.cols * CHAIR.col, top = r.floor - ledgeUp(r.from.length), down = r.way === 'down', on = down ? top : r.floor;
    if (w.run.phase !== 'open') return;
    const start = p.grounded && Math.abs(p.y - on) < 6 && p.x > r.x - CHAIR.from && p.x < r.x + wide + CHAIR.from, at = p.x > r.x - 40 && p.x < r.x + wide + 40 && p.y < r.floor - 8 && p.y > top + 8;
    if (!start && !at) return;
    const f = down ? r.from.length - 1 - Math.max(0, r.from.findIndex((_, i) => p.y < top + ledgeUp(i + 1) - 4)) : Math.max(0, r.from.findIndex((_, i) => p.y > r.floor - ledgeUp(i + 1) + 4)), x0 = Math.min(r.x - 17, p.x - 40), x1 = Math.max(r.x + wide + 17, p.x + 40);
    w.seen[f] ??= 0;
    // (the whole flight, once; the first climb has shown itself as they came out)
    const foot = r.floor - (f ? ledgeUp(f) : 0), head = r.floor - ledgeUp(f + 1), here = p.grounded && Math.abs(p.y - (down ? head : foot)) < 6;
    // (his first hop ends it: the view comes in to him as he goes)
    if (!here && w.seen[f] > 0) w.seen[f] = CHAIR.look;
    if (here && w.seen[f] < CHAIR.look) { w.seen[f] += dt; host.frame({ x0, x1, y0: Math.min(p.y - 100, head), y1: Math.max(p.y, foot) + 20 }); return; }
    // (sideways two of them under the hearts' row, and on Easy the third in the picture over them, beside the hearts: room for all three made him 33 px on the lowest phone)
    const up = (host.view.h > host.view.w ? w.run.ahead : Math.min(w.run.ahead, 2)) * CHAIR.row + CHAIR.back.h + 6, box = { x0, x1, y0: p.y - (down ? 90 : up), y1: p.y + (down ? 2 * CHAIR.row + CHAIR.lip : CHAIR.lip) };
    host.frame(box); host.focus(box);
  }
  /** under each one's eyes a petal shakes loose */
  private loose(w: WallNow, i: number, t: number) {
    const it = w.petals[i], c = w.run.order[i];
    if (!it || c === null || w.falls.some((f) => f.it === it)) return;
    const q = seatAt(w.laid.row, i, c);
    it.x = q.x; it.y = q.y + 6; it.collected = false;
    // (they come down beside each other, not in a heap: each a little out from the wall's middle, its own way)
    w.falls.push({ it, x: q.x, at: t, lies: q.x + (i % 2 ? 1 : -1) * 18 });
  }
  /** they sway down and lie where they land, till he has them */
  private drop(w: WallNow, t: number) {
    for (const f of w.falls) {
      if (f.it.collected) continue;
      const y0 = seatAt(w.laid.row, w.petals.indexOf(f.it), 0).y + 6, foot = w.laid.row.floor - PETAL.lies, y = Math.min(foot, y0 + PETAL.fall * Math.max(0, t - f.at - 0.1)), u = (y - y0) / Math.max(1, foot - y0);
      f.it.y = y;
      f.it.x = f.x + (f.lies - f.x) * u + Math.sin((t - f.at) * 3.4) * PETAL.sway * (1 - u) * Math.min(1, (t - f.at) * 2);
    }
  }
  /** put back at a flag: his order stays; every chair is whole; what has fallen lies there */
  respawn() {
    for (const w of this.walls) { w.run.respawn(); this.place(w); }
    for (const l of this.lone) { l.run = newLone(); l.seat.y = l.laid.y; l.seat.broken = false; }
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 140, x1 = v.x + v.w / v.zoom + 140, p = host.player, breath = breathNow(host.easy);
    // (the wall stands behind the ledges he walks on; a gray toy's flat ground is drawn over all that is behind, so there the wall comes after it, and its ledges once more)
    if (layer === 'back') { if (!this.stage.gray) for (const w of this.walls) if (w.laid.row.x < x1 && w.laid.row.x + CHAIR.cols * CHAIR.col > x0) drawWall(ctx, w.laid.row); return; }
    for (const w of this.walls) {
      const r = w.laid.row, wide = CHAIR.cols * CHAIR.col;
      if (w.near) for (const c of w.laid.carvings) drawCarvingGlow(ctx, c.x, c.floor, host.t);
      if (r.x + wide < x0 || r.x > x1) continue;
      if (this.stage.gray) { drawWall(ctx, r); for (const q of host.platforms) if (!q.broken && q.art !== 'kit' && q.y < r.floor && q.height < 80 && q.x < r.x + wide + 30 && q.x + q.width > r.x - 30) drawLedge(ctx, q); }
      // (the ones still in first, so a chair that is out is over its neighbours)
      for (const out of [false, true]) w.run.seats.forEach((s, i) => {
        const c = w.run.order[i];
        if (c === null || s.k > 0 !== out) return;
        const q = seatAt(r, i, c);
        drawChair(ctx, q.x, q.y, animalOf(i), s.k, seatEyes(s, breath), p, s, s.trod >= breath - CHAIR.droop ? Math.sin(s.trod * 60) : 0);
      });
      if (this.stage.gray) for (const f of w.falls) if (!f.it.collected) drawLoosePetal(ctx, f.it.x, f.it.y, host.t + f.at);
    }
    for (const l of this.lone) if (l.laid.x > x0 && l.laid.x < x1) {
      const s = l.run.seat;
      drawChair(ctx, l.laid.x, l.laid.y + l.run.low, animalOf(l.laid.animal), s.k, seatEyes(s, breath), p, s, l.laid.down === undefined && s.trod >= breath - CHAIR.droop ? Math.sin(s.trod * 60) : 0, l.laid.foot);
    }
  }
}
export const CHAIR_WALL_PIECE: PieceKind = { id: 'chairWall', start: (stage, host) => (stage.chairWalls?.length || stage.loneChairs?.length ? new ChairWallPiece(stage, host.easy) : null) };
