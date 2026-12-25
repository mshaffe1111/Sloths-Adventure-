/**
 * pieces/chairWallPiece — WALLS OF CHAIRS, AND CHAIRS ALONE, on the piece hook (chairWall.ts has the rules; direct/lay.ts Beat.chairWalls and Beat.loneChairs lay them; ENG-W6LIGHTS). It keeps
 * his order from the moment a carving is done, for as long as the stage lasts: a flag, a lost life and a pause leave it as it is. A wall whose carving he walked past stays shut, and near it
 * the carving glows. Drawn by chairArt.ts. It never hurts him, and names no stage.
 */
import { isCourt } from '../courtKind.ts'; // (ENG-W6MUD)
import { drawCarvedStone, isCarved, loadCarve } from '../carvedStone.ts'; // [ENG-W6MUD]
import { sound } from '../audio.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Collectible, Platform } from '../types.ts';
import { breathNow } from '../faceStone.ts';
import { CHAIR, CHAIR_MOMENTS, ChairWall, HIS, leavesUp, ledgeUp, newFallen, newHis, newLone, OTHER, peepSeat, orderOf, PEEK, seatAt, seatEyes, startOf, stepFallen, stepHis, stepLone, type ChairRow, type ChairWallRow, type FallenChair, type FallenChairRow, type HisChair, type LoneChair } from '../chairWall.ts';
import { drawChair, drawCarvingGlow, drawColumn, drawFallenChair, drawHollow, drawLedge, drawLoosePetal, drawSigh, drawWall, drawWave } from '../chairArt.ts';

import { CEIL } from '../ceilingStone.ts';
import { drawCourtStone, loadCourt, type CourtStone } from '../courtStone.ts';
import { drawLeaving, isGone, KNOCKS, leaves, moodOf, stepLeaving, type Leaving } from '../chairLeaves.ts';

/** a wall as the stage holds it: which picture fills each flight (-1: its order is in the row), its seats' platforms, and its petals */
export interface ChairWallLaid { row: ChairWallRow; pictures: number[]; seats: number[]; /** a wall that asks: the other one's seat */ guest: number; petals: number[]; /** it stands in open water: the water's top and its bed */ water?: number; bed?: number; /** a way down: to which side of it he goes on */ on?: 1 | -1; /** a way down with no ledge: the height of the chair alone he comes from */ begins?: number; /** its carvings' places, to glow */ carvings: Array<{ x: number; floor: number }> }
export interface ChairLaid extends ChairRow { seat: number; /** the ground its column stands on */ foot: number; /** the top of the water over that */ water?: number }
export interface FallenChairLaid extends FallenChairRow { seat: number }
type Put = (p: { x: number; y: number; width: number; height: number }) => number;
/** a petal shaken loose: how fast it falls, how far it sways to each side, how high over the ground it lies (px) */
const PETAL = { fall: 230, sway: 26, lies: 30, /** one that hangs over a chair: so high over its seat, clear of the animal's head */ over: CHAIR.back.h + 8 } as const;
/** the first animal of the second flight, of a wall or a carving, is the sixth */
export const animalOf = (i: number): number => i % 10;

/** of `n` chairs, `of` shake a petal loose, spread from the first to the last: which of those this one is, or -1 */
const shaker = (of: number, n: number, i: number): number => Array.from({ length: of }, (_, k) => Math.round(((k + 0.5) * n) / of - 0.5)).indexOf(i);

export function layChairWall(r: ChairWallRow, pictures: ReadonlyArray<{ id?: string; x: number; floor: number }>, put: Put, petal: (x: number, y: number) => number, floors: ReadonlyArray<{ x0: number; x1: number; y: number }> = [], alone: readonly ChairRow[] = [], waters: ReadonlyArray<{ x0: number; x1: number; y: number; bed: number }> = []): ChairWallLaid {
  const of = r.from.map((q) => (typeof q === 'string' ? pictures.findIndex((p) => p.id === q) : -1)), n = r.from.length * CHAIR.cols;
  const mid = r.x + (CHAIR.cols * CHAIR.col) / 2, wet = floors.some((q) => Math.abs(q.y - r.floor) < 1 && mid >= q.x0 && mid <= q.x1) ? undefined : waters.find((q) => mid > q.x0 && mid < q.x1);
  const wide = CHAIR.cols * CHAIR.col, top = r.floor - ledgeUp(r.from.length), ledge = floors.find((q) => Math.abs(q.y - top) < 1 && q.x0 <= r.x + wide + 60 && q.x1 >= r.x - 60), from = ledge ? undefined : startOf(r, alone), begins = from?.y, off = ledge ? (ledge.x0 + ledge.x1) / 2 : from?.x;
  return {
    row: r, ...(wet ? { water: wet.y, bed: wet.bed } : {}), ...(r.way === 'down' && off !== undefined ? { on: off < mid ? 1 : -1 } as const : {}), ...(begins === undefined ? {} : { begins }), pictures: of, carvings: of.filter((k) => k >= 0).map((k) => ({ x: pictures[k].x, floor: pictures[k].floor })),
    seats: Array.from({ length: n }, (_, i) => { const q = seatAt(r, i, 0); return put({ x: q.x - CHAIR.w / 2, y: q.y, width: CHAIR.w, height: CHAIR.lip }); }),
    guest: r.mode === 'asks' ? put({ x: r.x, y: r.floor - CHAIR.row, width: CHAIR.w, height: CHAIR.lip }) : -1,
    petals: r.shows || r.petals ? Array.from({ length: n }, (_, i) => { const q = seatAt(r, i, 2); return r.shakes === undefined || shaker(r.shakes, n, i) >= 0 ? petal(q.x, q.y) : -1; }) : [],
  };
}
export const layChair = (r: ChairRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>, put: Put, waters: ReadonlyArray<{ x0: number; x1: number; y: number; bed: number }> = []): ChairLaid => ({ ...r, ...((w) => (w ? { water: w.y } : {}))(waters.find((q) => q.y > r.y && r.x > q.x0 && r.x < q.x1)), foot: Math.min(...[...floors, ...waters.map((q) => ({ ...q, y: q.bed }))].filter((q) => q.y > r.y && r.x > q.x0 && r.x < q.x1).map((q) => q.y)), seat: put({ x: r.x - CHAIR.w / 2, y: r.y, width: CHAIR.w, height: CHAIR.lip }) });

export const layFallenChair = (r: FallenChairRow, put: Put): FallenChairLaid => ({ ...r, seat: put({ x: r.x - CHAIR.w / 2, y: r.floor - CHAIR.fallen.h, width: CHAIR.w, height: CHAIR.lip }) });

interface Fall { it: Collectible; x: number; at: number; lies: number }
interface WallNow { laid: ChairWallLaid; run: ChairWall; seats: Platform[]; guest: Platform | undefined; petals: Array<Collectible | undefined>; falls: Fall[]; near: boolean; /** a way down: which have got up and gone */ went: boolean[]; /** how long he has been shown each flight whole (s) */ seen: number[]; /** the petals over the chairs hang */ turn: number; hung: boolean }

export class ChairWallPiece implements StagePiece {
  readonly kind = 'chairWall';
  readonly layers: readonly PieceLayer[] = ['back', 'world'];
  readonly walls: WallNow[];
  readonly lone: Array<{ laid: ChairLaid; run: LoneChair; seat: Platform; /** the way he went as he trod on it */ on: 1 | -1; /** his own (chairWall.ts stepHis), and the wall whose animals look at him there */ his?: HisChair }>;
  readonly fallen: Array<{ laid: FallenChairLaid; run: FallenChair; seat: Platform; /** which side of it he pushes from this step */ side: -1 | 0 | 1 }>;
  /** the ones on their way: `of` whose seat it was */
  /** who peeks, and how far: by the seat's platform */
  private readonly peeks = new Map<number, { k: number; side: 1 | -1 }>();
  private readonly leaving: Array<Leaving & { of: object }> = [];
  private was: { x: number; y: number } | null = null;
  private dt = 1 / 30;
  /** what each chair did, and when (game time): for the tests and a toy's play log */
  readonly log: Array<{ t: number; wall: number; what: string; seat: number }> = [];

  /** the old court wall's own stones (Platform.stone) */
  private readonly court: readonly Platform[];

  constructor(private readonly stage: GeneratedStage, easy: boolean) {
    this.court = stage.platforms.filter((q) => q.stone && !isCourt(q));
    if (this.court.length) loadCourt();
    if (this.court.some((q) => isCarved(q.stone))) loadCarve(); // [ENG-W6MUD]
    const by = (id: number) => stage.platforms.find((q) => q.id === id) as Platform;
    this.walls = (stage.chairWalls ?? []).map((laid) => ({ laid, run: new ChairWall(laid.row, easy), seats: laid.seats.map(by), guest: laid.guest < 0 ? undefined : by(laid.guest), petals: laid.petals.map((id) => stage.collectibles.find((q) => q.id === id)), falls: [], near: false, went: [], seen: [], turn: 0, hung: false }));
    this.lone = (stage.loneChairs ?? []).map((laid) => ({ laid, run: newLone(), seat: by(laid.seat), on: 1 as const, ...(laid.animal === null && laid.down !== undefined ? { his: newHis() } : {}) }));
    this.fallen = (stage.fallenChairs ?? []).map((laid) => ({ laid, run: newFallen(laid), seat: by(laid.seat), side: 0 }));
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
      q.broken = !w.run.carries(i);
    });
    // (the other one's: its own column, in the row of the question)
    const g = w.run.guestAt, c = g ? w.run.order[g.other] : null;
    if (!w.guest) return;
    w.guest.broken = !g || c === null || !w.run.carries(OTHER);
    if (g && c !== null) { const q = seatAt(w.laid.row, g.at, c); w.guest.x = q.x - CHAIR.w / 2; w.guest.y = q.y; }
  }

  step(dt: number, host: PieceHost) {
    const p = host.player, on = p.grounded ? host.standingOnId : -1, breath = breathNow(host.easy);
    this.walls.forEach((w, k) => {
      const r = w.laid.row, seat = on < 0 ? -1 : on === w.laid.guest ? OTHER : w.laid.seats.indexOf(on), wide = CHAIR.cols * CHAIR.col;
      // (plain ground is any that is not a chair of it)
      const ev = w.run.step(dt, { seat, ground: p.grounded && on >= 0 && seat < 0 ? p.y : null }, breath);
      w.near = w.run.phase === 'shut' && p.x > r.x - 20 && p.x < r.x + wide + 160 && Math.abs(p.y - r.floor) < 200;
      for (const e of ev) {
        this.log.push({ t: host.t, wall: k, what: e.what, seat: e.seat });
        if (e.what === 'eyes') { sound.playStoneHears(); this.loose(w, e.seat, host.t); }
        else if (e.what === 'trod') { if (r.mode === 'goes') sound.playStoneHears(); }
        else if (e.what === 'asks') sound.playStoneHears();
        else if (e.what === 'notme') { sound.playStoneSigh(); if (w.run.wrong.reduce((a, b) => a + b, 0) === 3) host.moment?.(CHAIR_MOMENTS.wrong3); }
        else if (e.what === 'right') { if (r.mode === 'asks' && e.seat % CHAIR.cols) sound.playLogKnock(true); }
        // (the wrong one goes in with its sigh and no thud over it)
        else if (e.what === 'out' || (e.what === 'in' && !leavesUp(r) && !ev.some((q) => q.what === 'notme'))) sound.playKnock();
      }
      // (going down, they get up and go, on the side he does not)
      if (leavesUp(r)) w.run.seats.forEach((s, i) => {
        const c = w.run.order[i];
        this.knock(animalOf(i), s.trod, dt, breath);
        if (c === null || s.gone === !!w.went[i]) return;
        w.went[i] = s.gone;
        if (s.gone) { const q = seatAt(r, i, c), n = i ? w.run.order[i - 1]! - c : (w.laid.on ?? 1); this.goes(s, animalOf(i), q.x, q.y, n > 0 ? -1 : 1, w.laid.water, r.floor); } else this.stays(s);
      });
      // (as their eyes open he sees all of them, and himself)
      if (w.run.phase === 'eyes' || (r.shows && w.run.t < w.run.n * CHAIR.step + 0.5 && w.run.phase === 'open')) {
        w.seen[0] = CHAIR.look;
        const top = r.floor - ledgeUp(r.from.length) + 20, x0 = Math.min(p.x - 60, r.x - 20), x1 = Math.max(p.x + 60, r.x + wide + 20);
        host.frame({ x0, x1, y0: Math.min(top, p.y - 110), y1: Math.max(r.floor, p.y) + 20 });
      }
      this.view(w, dt, host);
      w.run.seats.forEach((s, i) => peepSeat(s, dt, i === seat, p.x - (w.seats[i].x + CHAIR.w / 2)));
      if (w.guest) peepSeat(w.run.guest, dt, seat === OTHER, p.x - (w.guest.x + CHAIR.w / 2));
      this.place(w);
      this.drop(w, host.t);
      if (r.petals && !w.hung && w.run.phase === 'open') { w.hung = true; w.petals.forEach((it, i) => { if (it) { const q = seatAt(r, i, w.run.order[i]!); it.x = q.x; it.y = q.y - PETAL.over; it.collected = false; } }); }
    });
    for (const l of this.lone) {
      if (l.his) { this.his(l, l.his, dt, host, on === l.laid.seat, breath); continue; }
      const rides = on === l.laid.seat, low = l.run.low, e = stepLone(l.run, l.laid, dt, rides, breath, l.laid.animal === null, p.grounded && !this.lone.some((q) => q.laid.seat === on) && !this.walls.some((w) => w.laid.seats.includes(on)) && Math.abs(p.y - l.laid.y) < 200);
      if (e) { this.log.push({ t: host.t, wall: -1, what: e, seat: this.lone.indexOf(l) }); if (e === 'trod') { sound.playStoneHears(); l.on = p.vx < 0 ? -1 : 1; } else if (e === 'in' && l.laid.down === undefined && l.laid.animal !== null) this.goes(l, animalOf(l.laid.animal), l.laid.x, l.laid.y, l.on > 0 ? -1 : 1, l.laid.water, l.laid.foot); else { sound.playKnock(); this.stays(l); } }
      if (l.laid.animal !== null && l.laid.down === undefined) this.knock(animalOf(l.laid.animal), l.run.seat.trod, dt, breath);
      if (l.laid.animal !== null) peepSeat(l.run.seat, dt, rides, p.x - l.laid.x);
      l.seat.y = l.laid.y + l.run.low;
      if (rides) p.y += l.run.low - low;
      l.seat.broken = l.run.seat.k < CHAIR.solid;
    }
    for (const f of this.fallen) {
      // (he stands on it: it lets him)
      const s = f.run, on1 = on === f.laid.seat && s.mode !== 'up', e = on1 ? null : stepFallen(s, dt, f.side, p.x, breath);
      f.side = 0;
      if (e) { this.log.push({ t: host.t, wall: -2, what: e, seat: this.fallen.indexOf(f) }); if (e === 'pushed') sound.playKnock(); else if (e === 'gets') sound.playLog(); else { sound.playLand(0.7); host.shake(0.12); } }
      if (s.mode === 'up') { f.seat.x = s.x - CHAIR.w / 2; f.seat.y = f.laid.floor - CHAIR.fallen.seat; }
      f.seat.broken = s.mode === 'gets';
    }
    this.peek(dt, host, on);
    for (const l of [...this.leaving]) { if (stepLeaving(l, dt)) { if (l.wet) sound.playSplash(1); else sound.playLand(0.3); } if (isGone(l)) this.leaving.splice(this.leaving.indexOf(l), 1); }
    this.dt = dt;
    this.was = { x: p.x, y: p.y };
  }
  /** HE SITS: all of the wall he came up by open their eyes and turn to him in one step; a breath, and down it goes with him */
  private his(l: { laid: ChairLaid; seat: Platform }, h: HisChair, dt: number, host: PieceHost, rides: boolean, breath: number) {
    const p = host.player, low = h.low, x = l.laid.x;
    rides ||= !h.there && p.grounded && Math.abs(p.y - l.seat.y) < 1.5 && Math.abs(p.x - x) <= HIS.beside;
    const e = stepHis(h, l.laid.down!, dt, rides, p.vx, breath, p.x - x), w = this.walls.find((q) => q.laid.row.beyond?.x === l.laid.x && q.laid.row.beyond.y === l.laid.y);
    if (e) { this.log.push({ t: host.t, wall: -1, what: e, seat: this.lone.findIndex((q) => q.laid === l.laid) }); if (e === 'sits') sound.playStoneHears(); else if (e === 'sinks') sound.playStoneMoves(0.4); else { sound.playLand(0.5); host.shake(0.08); } }
    if (w && e === 'sits') w.run.sit(true); else if (w?.run.looks && !rides) w.run.sit(false);
    if (w) w.turn = Math.max(0, Math.min(1, w.turn + (w.run.looks ? dt / 0.22 : -dt / 0.3)));
    l.seat.y = l.laid.y + h.low;
    if (rides) p.y += h.low - low;
    // (he sits: to its middle, and stays there while it goes)
    if (rides && h.sat > 0 && !h.there) {
      const d = x - p.x, to = Math.sign(d) * Math.min(Math.abs(d), HIS.settle * dt);
      if (h.went > 0) { p.vx = 0; if (Math.abs(d) > HIS.mid) p.x += to; } else if (!host.steer) p.x += to;
    }
    l.seat.broken = false;
    // (all ten and he, for as long as the breath is)
    if (w && w.run.looks && h.went === 0) { const r = w.laid.row, box = { x0: r.x - 24, x1: l.laid.x + CHAIR.w, y0: l.laid.y - 104, y1: r.floor - CHAIR.row + CHAIR.lip }; host.frame(box); host.focus(box); }
  }
  /** the chairs on his way over and down, in the order he comes to them: the ones alone before a wall down, then its own from the last he sat down; and who peeks now */
  private peek(dt: number, host: PieceHost, on: number) {
    const p = host.player, way: Array<{ id: number; x: number; y: number; out: boolean }> = [], alone = this.lone.filter((l) => l.laid.animal !== null && l.laid.down === undefined);
    let who: (typeof way)[number] | undefined;
    const put = (l: (typeof alone)[number]) => way.push({ id: l.laid.seat, x: l.laid.x, y: l.laid.y, out: l.run.seat.k === 1 && l.run.seat.trod < 0 });
    for (const w of this.walls) {
      if (!leavesUp(w.laid.row) || w.run.phase !== 'open') continue;
      const d = w.laid.on ?? 1, r = w.laid.row;
      for (const l of alone.filter((q) => (r.x - q.laid.x) * d > 0 && !way.some((o) => o.id === q.laid.seat)).sort((a, b) => (a.laid.x - b.laid.x) * d)) put(l);
      for (let i = w.run.n - 1; i >= 0; i--) { const q = seatAt(r, i, w.run.order[i]!), s = w.run.seats[i]; way.push({ id: w.laid.seats[i], ...q, out: s.k === 1 && s.trod < 0 && !s.gone }); }
      // (which one he is on; on plain ground, the one before the first that is still ahead of him)
      let at = way.findIndex((q) => q.id === on);
      if (at < 0 && p.grounded) { const next = way.findIndex((q) => (q.x - p.x) * d > 0 && Math.abs(q.y - p.y) < 130); at = next < 0 ? -9 : next - 1; } else if (at < 0) at = -9;
      const two = way[at + 2];
      if (two && two.out && Math.hypot(two.x - p.x, two.y - p.y) < PEEK.far) who = two;
    }
    if (who && !this.peeks.has(who.id)) this.peeks.set(who.id, { k: 0, side: p.x < who.x ? -1 : 1 });
    for (const [id, q] of this.peeks) { q.k = id === who?.id ? Math.min(1, q.k + dt / PEEK.up) : q.k - dt / PEEK.down; if (q.k <= 0) this.peeks.delete(id); }
  }
  private goes(of: object, animal: number, x: number, y: number, side: 1 | -1, water: number | undefined, floor: number) { this.stays(of); this.leaving.push({ ...leaves(animal, x, y, side, water ?? floor, water !== undefined), of }); sound.playWhoosh(); }
  /** its chair is whole again: nobody is on his way from it any more */
  private stays(of: object) { const i = this.leaving.findIndex((q) => q.of === of); if (i >= 0) this.leaving.splice(i, 1); }
  /** what it does before it goes can be heard (chairLeaves.ts KNOCKS) */
  private knock(animal: number, trod: number, dt: number, breath: number) { if (trod >= 0 && KNOCKS[animal]?.some((v) => { const at = breath - CHAIR.droop * (1 - v); return trod - dt < at && trod >= at; })) sound.playLand(0.5); }
  /** a chair on its back stands in his way, to be pushed at or hopped over; getting up it moves him gently out of its place */
  rock(host: PieceHost) {
    const p = host.player, F = CHAIR.fallen;
    for (const f of this.fallen) {
      const s = f.run, was = this.was ?? p, half = F.w / 2 + 19;
      if (s.mode === 'up' || Math.abs(p.y - f.laid.floor) > F.h - 4) continue;
      if (s.mode === 'gets') { const to = s.x + s.d * (half + 4), d = to - p.x; if (d * s.d > 0 && Math.abs(p.x - s.x) < half + 4) p.x += Math.sign(d) * Math.min(Math.abs(d), 260 * this.dt); continue; }
      if (Math.abs(p.x - f.laid.x) >= half) continue;
      const side = was.x < f.laid.x ? -1 : 1;
      p.x = f.laid.x + side * half; if (p.vx * side < 0) p.vx = 0;
      if ((host.steer ?? 0) === -side) f.side = side;
    }
  }
  /**
   * WHAT HE SEES OF IT. At the wall for the first time, before his first hop, the whole flight, once, for a second. From then on the wall's whole width and what he hops by: going up, and
   * going down, the next two rows; a box of one size that goes with him, so nothing swells as he climbs. From the ledge he starts down from it is held already
   */
  private view(w: WallNow, dt: number, host: PieceHost) {
    const r = w.laid.row, p = host.player, wide = CHAIR.cols * CHAIR.col, top = r.floor - ledgeUp(r.from.length), down = r.way === 'down', from = w.laid.begins ?? top, on = down ? from : r.floor;
    if (w.run.phase !== 'open') return;
    const start = p.grounded && Math.abs(p.y - on) < 6 && p.x > r.x - CHAIR.from && p.x < r.x + wide + CHAIR.from, at = p.x > r.x - 40 && p.x < r.x + wide + 40 && p.y < r.floor - 8 && p.y > top + 8;
    if (!start && !at) return;
    const f = down ? r.from.length - 1 - Math.max(0, r.from.findIndex((_, i) => p.y < top + ledgeUp(i + 1) - 4)) : Math.max(0, r.from.findIndex((_, i) => p.y > r.floor - ledgeUp(i + 1) + 4)), x0 = Math.min(r.x - 17, p.x - 40), x1 = Math.max(r.x + wide + 17, p.x + 40);
    w.seen[f] ??= 0;
    // (the whole flight, once; the first climb has shown itself as they came out)
    const foot = r.floor - (f ? ledgeUp(f) : 0), head = f === r.from.length - 1 ? from : r.floor - ledgeUp(f + 1), here = p.grounded && Math.abs(p.y - (down ? head : foot)) < 6;
    // (his first hop ends it: the view comes in to him as he goes)
    if (!here && w.seen[f] > 0) w.seen[f] = CHAIR.look;
    if (here && w.seen[f] < CHAIR.look) { w.seen[f] += dt; host.frame({ x0, x1, y0: Math.min(p.y - 100, head), y1: Math.max(p.y, foot) + 20 }); return; }
    // (near the top of a wall with a chair to go on to, that one too)
    const b = r.beyond, last = !!b && !down && p.y < b.y + 3 * CHAIR.row + 8, up = 2 * CHAIR.row + CHAIR.back.h + 6, box = { x0, x1: last ? Math.max(x1, b.x + CHAIR.w / 2 + 14) : x1, y0: p.y - (down ? 90 : up), y1: p.y + (down ? 2 * CHAIR.row + CHAIR.lip : CHAIR.lip) };
    host.frame(box); host.focus(box);
  }
  /** under each one's eyes a petal shakes loose */
  private loose(w: WallNow, i: number, t: number) {
    const it = w.petals[i], c = w.run.order[i];
    if (!it || c === null || w.falls.some((f) => f.it === it)) return;
    const q = seatAt(w.laid.row, i, c);
    it.x = q.x; it.y = q.y + 6; it.collected = false;
    // (they come down beside each other, not in a heap: each a little out from the wall's middle, its own way)
    const r = w.laid.row, k = r.shakes;
    w.falls.push({ it, x: q.x, at: t, lies: k === undefined ? q.x + (i % 2 ? 1 : -1) * 18 : r.x + ((shaker(k, w.petals.length, i) + 0.5) * CHAIR.cols * CHAIR.col) / k });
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
    for (const l of this.lone) { if (l.his) l.his = newHis(); l.run = newLone(); l.seat.y = l.laid.y; l.seat.broken = false; }
    // (one on its back that is up stays up)
    for (const f of this.fallen) if (f.run.mode === 'waits') f.run = newFallen(f.laid);
    for (const w of this.walls) w.went = [];
    this.leaving.length = 0; this.peeks.clear();
    this.was = null;
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 140, x1 = v.x + v.w / v.zoom + 140, p = host.player, breath = breathNow(host.easy);
    // (the wall stands behind the ledges he walks on; a gray toy's flat ground is drawn over all that is behind, so there the wall comes after it, and its ledges once more)
    if (layer === 'back') { if (!this.stage.gray) for (const w of this.walls) if (w.laid.row.x < x1 && w.laid.row.x + CHAIR.cols * CHAIR.col > x0) drawWall(ctx, w.laid.row, w.laid.bed); return; }
    for (const q of this.court) if (q.x < x1 && q.x + q.width > x0) { if (isCarved(q.stone)) drawCarvedStone(ctx, q.stone, q.x, q.y, v.y, v.y + v.h / v.zoom); /* [ENG-W6MUD] */ else drawCourtStone(ctx, q.stone as CourtStone, q.x, q.y, q.width, q.height); }
    for (const w of this.walls) {
      const r = w.laid.row, wide = CHAIR.cols * CHAIR.col;
      if (w.near) for (const c of w.laid.carvings) drawCarvingGlow(ctx, c.x, c.floor, host.t);
      if (r.x + wide < x0 || r.x > x1) continue;
      if (this.stage.gray) { drawWall(ctx, r, w.laid.bed); for (const q of host.platforms) if (!q.broken && q.art !== 'kit' && q.y < r.floor && q.height < 80 && q.x < r.x + wide + 30 && q.x + q.width > r.x - 30) drawLedge(ctx, q); }
      // (the ones still in first, so a chair that is out is over its neighbours)
      for (const out of [false, true]) w.run.seats.forEach((s, i) => {
        const c = w.run.order[i];
        if (c === null || s.k > 0 !== out) return;
        // (an animal is only ever in one place: the other one of a question has left its stone empty)
        if (w.run.guestAt?.other === i && s.k <= 0) return;
        const q = seatAt(r, i, c);
        if (leavesUp(r)) { if (s.gone) drawHollow(ctx, q.x, q.y); else drawChair(ctx, q.x, q.y, animalOf(i), s.k, s.blink > 0 ? 0 : s.eyes, p, s, 0, undefined, { one: true, ...moodOf(animalOf(i), (s.trod - breath) / CHAIR.droop + 1, s.side), peek: this.peeks.get(w.laid.seats[i]) }); return; }
        drawChair(ctx, q.x, q.y, animalOf(i), s.k, seatEyes(s, breath), p, s, s.trod >= breath - CHAIR.droop ? Math.sin(s.trod * 60) : 0, undefined, w.turn > 0 ? { peek: { k: w.turn, side: p.x < q.x ? -1 : 1 } } : undefined);
        if (w.run.waves(i) && s.eyes > 0.5) drawWave(ctx, q.x, q.y, s.k, host.t);
      });
      const g = w.run.guestAt, gc = g ? w.run.order[g.other] : null;
      if (g && gc !== null) { const q = seatAt(r, g.at, gc), s = w.run.guest, sighs = s.trod >= 0; drawChair(ctx, q.x, q.y, animalOf(g.other), s.k, sighs ? 0 : s.eyes, p, s); if (sighs) drawSigh(ctx, s.lean > 0.3 ? p.x + s.side * CHAIR.peep : q.x, q.y - 12, s.k, s.side); }
      if (this.stage.gray) for (const f of w.falls) if (!f.it.collected) drawLoosePetal(ctx, f.it.x, f.it.y, host.t + f.at);
      if (this.stage.gray && w.hung) for (const [i, it] of w.petals.entries()) if (it && !it.collected) drawLoosePetal(ctx, it.x, it.y, host.t * 0.6 + i);
    }
    for (const l of this.lone) if (l.laid.x > x0 && l.laid.x < x1) {
      const s = l.run.seat;
      if (l.laid.animal !== null && l.laid.down === undefined) { const a = animalOf(l.laid.animal); if (s.gone) drawColumn(ctx, l.laid.x, l.laid.y, l.laid.foot); else drawChair(ctx, l.laid.x, l.laid.y, a, s.k, s.eyes, p, s, 0, l.laid.foot, { one: true, ...moodOf(a, (s.trod - breath) / CHAIR.droop + 1, s.side), peek: this.peeks.get(l.laid.seat) }); continue; }
      drawChair(ctx, l.laid.x, l.laid.y + (l.his?.low ?? l.run.low), l.laid.animal === null ? null : animalOf(l.laid.animal), s.k, seatEyes(s, breath), p, s, l.laid.down === undefined && s.trod >= breath - CHAIR.droop ? Math.sin(s.trod * 60) : 0, l.laid.foot);
    }
    for (const f of this.fallen) if (f.laid.x > x0 && f.laid.x < x1) drawFallenChair(ctx, f.laid, f.run, p);
    for (const l of this.leaving) if (l.x > x0 - 200 && l.x < x1 + 200) drawLeaving(ctx, l, p);
  }
}
export const CHAIR_WALL_PIECE: PieceKind = { id: 'chairWall', start: (stage, host) => (stage.chairWalls?.length || stage.loneChairs?.length || stage.fallenChairs?.length ? new ChairWallPiece(stage, host.easy) : null) };
