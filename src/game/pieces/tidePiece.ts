/**
 * pieces/tidePiece — WATER TO A MARK running on a stage (tide.ts, ENG-W6TIDE; direct/lay.ts Beat.tides). It moves its own row of the stage's open water:
 * the top, how deep it is clear, whether it is gray, the mud; pieces/openWaterPiece.ts reads that row live and swims and draws it as any water. This one
 * draws what that one does not know: the wet floor when the water is out, the deep of a tall water, the gray still under a clear top, the pour, the floats.
 * What he did stays done: a fall or a lost life finds the water at its mark. All of it from the stage's rows; no stage id, world number or x of its own.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { OpenWaterPiece } from './openWaterPiece.ts';
import { drawDeepWater, drawFloat, drawGush, drawMast, drawMurk, murkBehind, murkShut, drawUnderBanks, drawWetFloor, warmTide } from '../tideArt.ts';
import type { WaterCover } from '../protoArt.ts';
import { bodyPast, UNDER_BED, drawClearBehind, drawClearSteps, drawMudBehind, warmOpenWater, type Bed } from '../openWaterArt.ts';
import type { OpenWaterRow } from '../openWater.ts';
import { depthAt, SWIM, SWIM_BODY, type CalmPool } from '../swim.ts';
import { climbedName, TIDE_LOOK, deckAt, DRY, FLOATS, isPuddle, markAfter, mastUp, speedOf, TIDE, tideMoves, tideRests, whenDone, type MastRow, type TideLaid, type TideMark } from '../tide.ts';
import type { Platform } from '../types.ts';

/** one tide as it stands now */
export interface TideNow {
  row: TideLaid;
  water: OpenWaterRow;
  /** its top now (DRY: none); its moves done, the last of them maybe still running */
  y: number;
  done: number;
  move: { k: number; from: number; to: number; v: number; at: number; secs: number } | null;
  gray: boolean;
  /** clear from its top down to here, and where that is going */
  clear: number;
  clearTo: number;
  clears: number;
  /** the highest he has stood, hung or climbed over it (a tide that follows him) */
  best: number;
  floats: Platform[];
  /** its masts: how far up each stands (0 it lies), its two floors */
  masts: Array<{ row: MastRow; up: number; lying: Platform; nest: Platform }>;
  /** the gray puddles in its stretch, as they are laid: gone while its top is over theirs */
  puddles: Array<{ row: OpenWaterRow; x0: number; x1: number; y: number }>;
  /** the floors it comes over */
  beds: Platform[];
  pool: CalmPool | null;
  /** the open water's list of its floors, live, and all of them */
  sand: Bed[] | null;
  all: Bed[];
}
/** how far a move is on, `t` s in: it sets off and stops softly, and runs level between */
export function moveAt(t: number, secs: number): number {
  const e = Math.min(TIDE.ease, secs / 2), v = 1 / (secs - e);
  if (t <= 0) return 0;
  if (t >= secs) return 1;
  if (t < e) return (v * t * t) / (2 * e);
  if (t > secs - e) return 1 - (v * (secs - t) ** 2) / (2 * e);
  return v * (t - e / 2);
}

export class TidePiece implements StagePiece {
  readonly kind = 'tide';
  readonly layers: readonly PieceLayer[] = ['under', 'world', 'front'];
  readonly tides: TideNow[];
  private readonly platforms: readonly Platform[];
  private started = false;

  constructor(private readonly stage: GeneratedStage, private readonly easy: boolean) {
    this.platforms = stage.platforms;
    this.tides = stage.tides!.map((row) => {
      const s = markAfter(row, 0);
      return { row, water: stage.openWater![row.water], y: s.y, done: 0, move: null, gray: s.gray, clear: s.clear, clearTo: s.clear, clears: TIDE.clears, best: Infinity, masts: (row.masts ?? []).map((m, k) => ({ row: m, up: -1, lying: stage.platforms.find((p) => p.id === row.mastIds![k][0])!, nest: stage.platforms.find((p) => p.id === row.mastIds![k][1])! })), puddles: stage.openWater!.filter((w, i) => i !== row.water && isPuddle(w, row)).map((w) => ({ row: w, x0: w.x0, x1: w.x1, y: w.y })), beds: stage.platforms.filter((p) => p.tide && p.x < row.x1 && p.x + p.width > row.x0), floats: row.floatIds.map((id) => stage.platforms.find((p) => p.id === id)!), pool: null, sand: null, all: [] };
    });
    warmOpenWater(this.tides.some((q) => q.row.gray || q.row.moves.some((m) => m.mud)));
    warmTide(this.tides.flatMap((q) => [...(q.row.floats ?? []).map((f) => f.kind), ...(q.masts.length ? ['mast'] : [])]));
    // (its floors are where the water has them before the first step: the way he is set down, and the first picture)
    for (const q of this.tides) this.float(q, null);
  }

  /** the stage's water as it runs, and this tide's own pool in it */
  private open: OpenWaterPiece | null = null;
  private begin(host: PieceHost) {
    this.started = true;
    this.open = host.openWater?.() ?? null;
    for (const q of this.tides) {
      q.pool = this.open?.pool((q.row.x0 + q.row.x1) / 2, true) ?? null;
      q.sand = this.theirs()?.beds[q.row.water] ?? null;
      q.all = [...(q.sand ?? [])];
      this.open?.late.add(q.row.water);
      this.sync(q);
    }
  }
  /** what that piece keeps to itself: its beds (each floor's stretch under the water, its sand fitted to the banks' painted faces), and whether they are fitted yet */
  private theirs(): { beds: Bed[][]; fitted: boolean } | null { return this.open as unknown as { beds: Bed[][]; fitted: boolean } | null; }
  /** the water is as wide as the floors it stands over: a stair still dry over its top is earth, not water */
  private wet(q: TideNow) {
    if (!q.sand || !q.all.length || !this.theirs()!.fitted) return;
    // (nor is a puddle's floor bare sand while it lies there)
    const on = q.all.filter((b) => (q.y >= DRY || b.y > q.y + 2) && !q.puddles.some((u) => u.row.y === u.y && b.y > u.y && b.w0 >= u.x0 - 6 && b.w1 <= u.x1 + 6));
    if (on.length === q.sand.length || !on.length) return;
    q.sand.length = 0;
    q.sand.push(...on);
    q.water.x0 = Math.min(...on.map((b) => b.w0));
    q.water.x1 = Math.max(...on.map((b) => b.w1));
  }
  /** the floors whose sand lies in the air now: all of them while it is out, and as it moves those it has not reached. Never a puddle's floor while the puddle is there */
  bareSand(q: TideNow): readonly Bed[] {
    if (q.y >= DRY || !q.sand) return q.y >= DRY ? q.sand ?? q.all : [];
    if (!q.move || q.sand.length === q.all.length) return [];
    return q.all.filter((b) => !q.sand!.includes(b) && !q.puddles.some((u) => u.row.y === u.y && b.y > u.y && b.w0 >= u.x0 - 6 && b.w1 <= u.x1 + 6));
  }
  /** the open water's row and pool as this tide stands */
  private sync(q: TideNow) {
    const w = q.water, swims = !q.gray && q.y < DRY && Math.min(q.clear, q.row.bed) - q.y >= (q.clear >= q.row.bed ? SWIM.minDepth : TIDE.swims);
    w.y = q.y;
    // (clear water over a puddle: it is gone, wherever the open water looks for it; and there again if the water goes)
    for (const u of q.puddles) { const gone = q.y <= u.y; u.row.y = gone ? DRY : u.y; u.row.x0 = gone ? -DRY : u.x0; u.row.x1 = gone ? -DRY : u.x1; }
    for (const p of q.beds) p.tide = p.y > q.y + 8 ? 'under' : 'out';
    // (gray until the clear is deep enough to swim in: then it is clear water to him, with a soft floor where the gray begins)
    w.kind = !swims && (q.gray || q.clear < q.row.bed) ? 'gray' : 'clear';
    this.wet(q);
    if (!q.pool) return;
    q.pool.surfaceY = q.y;
    q.pool.bottomY = swims ? Math.min(q.row.bed, q.clear) : q.y;
  }

  step(dt: number, host: PieceHost) {
    if (!this.started) this.begin(host);
    const had = (n: string) => !!host.had?.(n);
    for (const q of this.tides) {
      this.climbs(q, host);
      if (!q.move && q.clear >= q.clearTo) {
        const m = q.row.moves[q.done];
        if (m && whenDone(q.row.id, q.done, m.when, had)) this.setOff(q, host);
      }
      this.run(q, dt, host);
    }
    this.sweep(dt, host);
  }
  /** what he has climbed over: an `above` move's word, and the height a gray one may follow him to */
  private climbs(q: TideNow, host: PieceHost) {
    const p = host.player;
    if (!(p.grounded || p.climbing || p.hanging || p.isVineSwinging)) return;
    q.row.moves.forEach((m, k) => { if ('above' in m.when && p.y <= m.when.above + 1 && p.x >= m.when.x0 && p.x <= m.when.x1) host.moment?.(climbedName(q.row.id, k)); });
    if (q.row.follows && p.x > q.row.x0 - 60 && p.x < q.row.x1 + 60) q.best = Math.min(q.best, p.y);
    this.goesDown(q, p);
  }
  /**
   * He has fallen back, or was put back, and stands or holds lower than he was: the gray goes down with him, to its whole gap under him (READ-1, 12-23: he
   * fell onto a ledge, the gray stood 10 px under it, and the way on hung 34 under the gray: four hearts and a life). Only when it stands too near for the way
   * on (TIDE.near of its gap), so no hop down a step moves it
   */
  private goesDown(q: TideNow, p: { x: number; y: number }) {
    const f = q.row.follows;
    if (!f || !q.gray || q.move || p.x <= q.row.x0 - 60 || p.x >= q.row.x1 + 60) return;
    const gap = f.gap + (this.easy ? TIDE.easyGap : 0);
    if (q.y - p.y < gap * TIDE.near) q.best = p.y;
  }
  /** never lower than where it stood as the level began */
  private under(q: TideNow, y: number): number { return typeof q.row.from === 'number' ? Math.min(q.row.from, y) : y; }
  /** the pour has him: from where, to where, how long (s) */
  private swept: { t: number; from: number; to: number } | null = null;
  /** (his height is the ground's or the water's; only his way along is the pour's, whatever his thumb does. A second, and it lets go) */
  private sweep(dt: number, host: PieceHost) {
    const w = this.swept, p = host.player;
    if (!w) return;
    w.t += dt;
    const u = Math.min(1, w.t / TIDE.sweeps.secs);
    const to = w.from + (w.to - w.from) * (1 - (1 - u) ** 2), side = Math.sign(w.to - w.from), edge = to + side * SWIM.half;
    // (never into wood or earth: there it lets go)
    if (this.platforms.some((s) => !s.broken && s.type === 'solid' && !s.bed && s.y < p.y - 14 && s.y + s.height > p.y - 60 && edge > s.x && edge < s.x + s.width && !(p.x > s.x && p.x < s.x + s.width))) { this.swept = null; return; }
    p.x = to;
    p.vx = 0;
    p.facing = w.to < w.from ? -1 : 1;
    if (u >= 1) this.swept = null;
  }
  private setOff(q: TideNow, host: PieceHost) {
    const k = q.done++, m = q.row.moves[k], to = markAfter(q.row, q.done);
    if (m.to !== undefined) {
      // (from its bed, or down to it, where it is dry: the water shows from the floor up)
      const from = q.y === DRY ? q.row.bed : q.y, end = to.y === DRY ? q.row.bed : to.y, d = Math.abs(end - from);
      // (gray that clears and moves: clear enough to swim in first)
      q.move = { k, from, to: end, v: 0, at: q.gray ? -TIDE.swims / TIDE.clearsFirst - 0.1 : 0, secs: d / speedOf(m, d) + TIDE.ease };
      q.y = from;
      host.shake(0.22);
      sound.playSplash(0);
      if (end < from && !q.gray) this.fishIn(q, m.gush?.x ?? q.row.x0 + 60);
      const g = m.gush, p = host.player;
      if (g?.carries && Math.abs(p.x - g.x) < TIDE.sweeps.near && Math.abs(p.y - g.y) < TIDE.sweeps.near && (g.x + g.dir * g.carries - p.x) * g.dir > 0) this.swept = { t: 0, from: p.x, to: g.x + g.dir * g.carries };
    }
    if (m.clear !== undefined) {
      if (q.gray) q.clear = q.y;
      q.gray = false;
      q.clearTo = to.clear;
      // (a deep one goes clear faster: nothing of it lasts longer than TIDE.longest)
      q.clears = Math.max(TIDE.clears, (q.clearTo - q.clear) / (TIDE.longest - 0.5));
      sound.playSplash(1);
    }
    if (m.mud && !q.move) q.water.mud = m.mud;
    if (m.back) host.flagAt?.(m.back.x, m.back.floor);
    // (the ground he left lies under water from here on, or gray is coming: a drop from now puts him back on what he stands on next)
    host.forgetGround?.();
    host.moment?.(tideMoves(q.row.id, k));
    // (what he did changed something he does not see from where he stands: the picture goes there once, sees it begin, and comes back)
    if (m.shows) host.travel?.({ path: [[m.shows.x, m.shows.y]], ...TIDE_LOOK, runs: true });
    if (!q.move && q.clear >= q.clearTo) host.moment?.(tideRests(q.row.id, k));
  }
  private run(q: TideNow, dt: number, host: PieceHost) {
    const was = q.y;
    const busy = !!q.move || q.clear < q.clearTo;
    if (q.move) {
      const m = q.move;
      m.at += dt;
      const u = moveAt(m.at, m.secs);
      q.y = m.from + (m.to - m.from) * u;
      m.v = (q.y - was) / dt;
      this.pour(q, host);
      if (u >= 1) {
        q.move = null;
        if (q.y >= q.row.bed) q.y = DRY;
      }
    } else if (q.row.follows && q.gray) {
      // (gray: only when he has climbed, never near the flag he goes back to, and never fast)
      const f = q.row.follows, gap = f.gap + (this.easy ? TIDE.easyGap : 0), flag = host.flag?.(), low = flag && flag.x > q.row.x0 && flag.x < q.row.x1 ? flag.y + TIDE.flag : -Infinity;
      const to = this.under(q, Math.max(f.top, low, q.best + gap));
      if (to < q.y) q.y = Math.max(to, q.y - TIDE.follow * Math.min(1, (q.y - to) / 60 + 0.12) * dt);
      // (down with him, and quick: where he stands now the way on may hang lower than his feet)
      else if (to > q.y) q.y = Math.min(to, q.y + TIDE.sinks * dt);
    }
    if (q.clear < q.clearTo) q.clear = Math.min(q.clearTo, q.clear + (q.clear < q.y + TIDE.swims ? TIDE.clearsFirst : q.clears) * dt);
    if (busy && !q.move && q.clear >= q.clearTo) this.rests(q, host);
    if (q.y !== was || busy) {
      this.bear(q, q.y - was, host);
      this.sync(q);
    }
    this.float(q, host);
    this.keepFish(q);
  }
  /** it has come to its mark: only now does the mud it brings wake up behind him */
  private rests(q: TideNow, host: PieceHost) {
    const m = q.row.moves[q.done - 1];
    if (m.mud) q.water.mud = m.mud;
    host.moment?.(tideRests(q.row.id, q.done - 1));
  }
  /** a swimmer at its top goes with it, and one it leaves on a shelf is on his feet */
  private bear(q: TideNow, dy: number, host: PieceHost) {
    const p = host.player;
    if (!p.swim?.open || p.x < q.row.x0 || p.x >= q.row.x1 || Math.abs(dy) > 40) return;
    const top = q.y - dy + SWIM.float;
    if (p.y - top < 40) {
      // (up: unless there is wood close over his head. Down: unless there is a floor close under him)
      const near = this.platforms.some((s) => !s.broken && s.type === 'solid' && s.x < p.x + 64 && s.x + s.width > p.x - 64 && (dy < 0 ? s.y + s.height <= p.y - SWIM_BODY.up + 2 && s.y + s.height > p.y - SWIM_BODY.up - 26 : s.y >= p.y - SWIM_BODY.foot - 2 && s.y < p.y + 12));
      if (!near) p.y += dy;
    }
    if (dy <= 0) return;
    const w = { x0: q.row.x0, x1: q.row.x1, surfaceY: q.y, bottomY: q.row.bed };
    if (depthAt(w, p.x, this.platforms) >= SWIM.minDepth && this.platforms.every((s) => s.broken || s.type !== 'solid' || s.y > q.y || s.y < p.y - SWIM_BODY.foot - 3 || p.x < s.x || p.x > s.x + s.width)) return;
    const floor = this.platforms.filter((s) => !s.broken && s.type === 'solid' && p.x > s.x - 8 && p.x < s.x + s.width + 8 && s.y >= p.y - SWIM_BODY.up).sort((a, b) => a.y - b.y)[0];
    p.swim = undefined;
    if (floor && p.y > floor.y - 1) p.y = floor.y - 1;
    p.vy = 0;
  }
  /** what floats is on it, or on its floor, and he with it; its masts lie, or stand */
  private float(q: TideNow, host: PieceHost | null) {
    for (const m of q.masts) {
      const up = mastUp(m.row, q.y);
      if (up === m.up) continue;
      if (host && (m.up === 0 || up === 1)) { sound.playKnock(); if (up === 1) host.shake(0.12); }
      m.up = up;
      m.lying.broken = up > 0;
      m.nest.broken = up < 1;
    }
    q.floats.forEach((f, k) => {
      const y = deckAt(q.row.floats![k], q.y), dy = y - f.y;
      if (!dy) return;
      f.y = y;
      if (host && host.player.grounded && host.standingOnId === f.id) host.player.y += dy;
    });
  }
  /** where it pours in: drops thrown from the hole, and off the top as it comes */
  private pour(q: TideNow, host: PieceHost) {
    const m = q.move!, g = q.row.moves[m.k].gush;
    if (!this.open || !g || m.to >= m.from || q.y < g.y) return;
    this.spray += 1;
    if (this.spray % 5 === 0) this.open.burst(g.x + g.dir * 70, Math.min(q.y, this.landsOn(q, g)) + 2, host.t, 4, 210);
    if (this.spray % 22 === 0) sound.playSplash(2);
  }
  private spray = 0;
  /** the floor under where it pours, whatever the bed is elsewhere */
  private landsOn(q: TideNow, g: { x: number; y: number; dir: -1 | 1 }): number {
    const x = g.x + g.dir * 70;
    return Math.min(q.row.bed, ...q.all.filter((b) => b.w0 <= x && b.w1 >= x && b.y > g.y).map((b) => b.y));
  }
  /** its fish come in with it, from where it pours */
  private fishIn(q: TideNow, x: number) {
    for (const f of this.open?.fish ?? []) if (f.row === q.row.water) { f.x = x; f.y = q.y + 40; }
  }
  /** its fish live under its top, wherever that is */
  private keepFish(q: TideNow) {
    if (!this.open || q.y >= DRY) return;
    const deep = Math.min(q.row.bed, q.clear) - q.y;
    for (const f of this.open.fish) if (f.row === q.row.water) {
      f.hy = q.y + Math.max(24, Math.min(deep - 30, 80 + (f.ph * 41) % 170));
      // (as it sinks they go down with it, and in from what falls dry)
      if (q.move && q.move.to > q.move.from) { f.y = Math.max(f.y, q.y + 18); f.x = Math.max(q.water.x0 + 30, Math.min(q.water.x1 - 30, f.x)); f.hx = Math.max(q.water.x0 + 60, Math.min(q.water.x1 - 60, f.hx)); }
      if (f.y > q.y + deep) f.y = q.y + deep - 10;
    }
  }

  /** put back or at his flag: what was moving has come to its mark */
  respawn(host: PieceHost) {
    this.swept = null;
    if (!this.started) this.begin(host);
    for (const q of this.tides) {
      const s: TideMark = markAfter(q.row, q.done), was = q.move?.k ?? (q.clear < q.clearTo ? q.done - 1 : -1);
      // (the gray is down with him before he can take a step)
      this.goesDown(q, host.player);
      if (q.row.follows && q.gray && !q.move && q.best < Infinity) q.y = Math.max(q.y, this.under(q, q.best + q.row.follows.gap + (this.easy ? TIDE.easyGap : 0)));
      if (q.move) q.y = s.y;
      q.move = null;
      q.clear = q.clearTo;
      if (was >= 0) this.rests(q, host);
      this.sync(q);
      this.float(q, null);
      this.keepFish(q);
    }
  }

  /** some of it is gray still, under its clear part */
  private murky(q: TideNow): boolean { return q.clear < q.row.bed && q.y < DRY && q.water.kind === 'clear'; }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    for (const q of this.tides) this.wet(q);
    // (no sand is seen through the murk: that piece draws its beds only down to where it shuts)
    for (const q of this.tides) if (this.open) { if (this.murky(q)) this.open.shut.set(q.row.water, murkShut(q.clear)); else this.open.shut.delete(q.row.water); }
    const h = host.view, v = { x0: h.x - 8, y0: h.y - 8, x1: h.x + h.w + 8, y1: h.y + h.h + 8 };
    for (const q of this.tides) {
      const r = q.row;
      if (r.x1 + 80 < v.x0 || r.x0 - 80 > v.x1 || r.bed + 80 < v.y0) continue;
      const row = q.water;
      if (layer === 'under') {
        drawDeepWater(ctx, row, r.bed, v);
        if (row.kind === 'clear' && q.y < DRY) drawClearBehind(ctx, row, this.open?.stands[r.water] ?? [], host.t, v);
        if (row.kind === 'clear' && q.y < DRY) drawClearSteps(ctx, row, this.theirs()?.beds[r.water] ?? [], v);
        if (row.kind === 'clear' && q.y < DRY) drawUnderBanks(ctx, row, host.t, v);
        // (and the gray where it has come, over that deep and behind the banks)
        const front = row.kind === 'clear' && q.y < DRY ? this.open?.front(r.water) : undefined;
        if (front !== undefined) drawMudBehind(ctx, row, front, row.mud!.from === 'left' ? 1 : -1, host.t, v, this.theirs()!.beds[r.water], this.open!.stands[r.water]);
        if (this.murky(q)) murkBehind(ctx, r, q.clear, r.bed, host.t, v);
        // (behind the bank it comes out of)
        const m = q.move, g = m && r.moves[m.k].gush;
        if (g && m.to < m.from) drawGush(ctx, g, Math.min(q.y, this.landsOn(q, g)), host.t, Math.min(1, m.at / 0.3) * Math.min(1, (m.secs - m.at) / 0.4) * Math.max(0, Math.min(1, (q.y - g.y + 20) / 40)), v);
      }
      else if (layer === 'world') {
        q.floats.forEach((f, k) => {
          const F = r.floats![k], up = f.y < F.on - FLOATS[F.kind].lies - 0.5;
          drawFloat(ctx, F.kind, f.x, f.y, f.width, up ? Math.sin(host.t * 1.1 + k * 1.7) : 0, k, v);
        });
        for (const m of q.masts) drawMast(ctx, m.row, m.up, host.t, v);
      } else if (layer === 'front') {
        // (its sand while it is out: the same floors the water has its own sand on, fitted to the banks' faces by that piece)
        // (and while it comes or goes, the floors it stands under keep theirs: `wet` leaves them out of the water's own list until it is over them)
        const bare = this.bareSand(q);
        if (bare.length) drawWetFloor(ctx, r, bare, host.t, v);
        if (this.murky(q)) drawMurk(ctx, r, q.clear, r.bed, host.t, v);
      }
    }
  }
  /** a tide's water down to its bed: the water's own picture and the deep under it (tideArt.ts drawDeepWater) are solid together, deeper than that picture alone */
  covers(_host: PieceHost, out: WaterCover[]) {
    for (const q of this.tides) if (q.water.kind === 'clear' && q.water.y < DRY) out.push({ x0: q.water.x0 - bodyPast(q.water, 'l'), x1: q.water.x1 + bodyPast(q.water, 'r'), top: q.water.y + 2, foot: q.row.bed + UNDER_BED });
  }
  /** for the tests and the bots: where a tide's top is now */
  top(id: string): number { return this.tides.find((q) => q.row.id === id)!.y; }
}

export const TIDE_PIECE: PieceKind = { id: 'tide', start: (stage, host) => (stage.tides?.length ? new TidePiece(stage, host.easy) : null) };
