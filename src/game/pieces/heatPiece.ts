/**
 * pieces/heatPiece — HOT GROUND WITH SHADE on the piece hook (ENG-W9HEAT; heatGround.ts has the rule, heatArt.ts the look; direct/lay.ts Beat.hot and Beat.cools lay it). One a stage: it holds how
 * hot he is, slows him, sits him down, and lets him go the moment something cool has him. It never hurts him, but where a stretch says so (HotRow.burns: a heart as he sits down, on Normal only), and names no stage. `log`: what happened to him and when, for the tests.
 */
import type { PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { inW9, wearW9 } from '../w9Paint.ts';
import { sound } from '../audio.ts';
import { HEAT, HEAT_MOMENTS, coolFloors, coolX, inCool, nextCool, type HeatDoor, newHeatRun, onHot, paceOf, stepHeat, type CoolRow, type HeatEvent, type HeatRun, type HotRow } from '../heatGround.ts';
import { TURNS, askHeat, drawCool, drawHot, drawHotHim, drawFootSteam, drawPatch, drawShimmer, drawSteam, hotFoot, warmHeat } from '../heatArt.ts';

/** stretches said for one step: the rows are kept and used again, nothing is made in play */
class Said {
  readonly rows: Array<HotRow & { own: boolean }> = [];
  private readonly spare: Array<HotRow & { own: boolean }> = [];
  add(x0: number, x1: number, y: number, own = false) { if (!(x1 > x0)) return; const r = this.spare.pop() ?? { x0, x1, y, own }; r.x0 = x0; r.x1 = x1; r.y = y; r.own = own; this.rows.push(r); }
  clear() { while (this.rows.length) this.spare.push(this.rows.pop()!); }
}
/** he, or a spot, is in a shade that was said */
const under = (c: HotRow, x: number, y: number): boolean => x >= c.x0 && x <= c.x1 && y <= c.y + HEAT.foot && y >= c.y - HEAT.tall;

export class HeatPiece implements StagePiece, HeatDoor {
  readonly kind = 'heat';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  run: HeatRun = newHeatRun();
  /** his feet are on hot ground, and nothing cool has him */
  hot = false;
  readonly log: Array<{ t: number; x: number; what: Exclude<HeatEvent, null> }> = [];
  /** (only a level with a stretch that burns has these two) */
  readonly hurts?: () => PieceHurt | null; readonly neverOnEasy?: true;
  private burnt: PieceHurt | null = null;
  private foot = -1;
  private fans = 0;
  /** what others said since my last step, and what holds now */
  private hotSaid = new Said(); private coolSaid = new Said(); private hotNows = new Said(); private coolNows = new Said();
  private wetSaid = false;
  /** another piece keeps him cool this step, and draws him as it likes */
  private wet = false;
  private adds = 0;
  /** (HeatDoor.turns) the way he looks round this step; 0: he sits and fans himself as ever */
  private turnSaid: -1 | 0 | 1 = 0; private turned: -1 | 0 | 1 = 0;
  private t = 0;
  /** the cool place that shimmers, and since when (game time) */
  show: { at: HotRow; t: number } | null = null;
  constructor(readonly hots: readonly HotRow[], readonly cools: readonly CoolRow[], /** the ground that is not hot */ readonly plain: readonly HotRow[] = []) { askHeat(); if (hots.some((h) => h.burns)) { this.hurts = () => this.burnt; this.neverOnEasy = true; } }
  /** every cool place there is now, for the shimmer (asked once in a long while) */
  private coolsNow(): HotRow[] { return [...this.plain, ...this.coolNows.rows.map((c) => ({ ...c })), ...this.cools.flatMap((c) => { const x = coolX(c, this.t); return x === x ? [{ x0: x - c.w / 2, x1: x + c.w / 2, y: c.y }] : []; })]; }
  settle() { warmHeat(new Set(this.cools.map((c) => c.kind))); }

  // (HeatDoor)
  hotNow(x0: number, x1: number, y: number) { this.hotSaid.add(x0, x1, y); }
  coolNow(x0: number, x1: number, y: number, own = false) { this.coolSaid.add(x0, x1, y, own); }
  coolHim() { this.wetSaid = true; }
  warmHim(by: number) { this.adds += Math.max(0, by); }
  turns(way: -1 | 1) { this.turnSaid = way; }
  isHot(x: number, y: number): boolean { return (this.hots.some((h) => onHot(h, x, y)) || this.hotNows.rows.some((h) => onHot(h, x, y))) && !this.shaded(x, y); }
  get heat() { return this.run.heat; }
  get sits() { return this.run.sits > 0; }
  private shaded(x: number, y: number): boolean { return this.cools.some((c) => inCool(c, x, y, this.t)) || this.coolNows.rows.some((c) => under(c, x, y)); }

  step(dt: number, host: PieceHost) {
    // (what was said since the last step holds from here to the next, for him, for whoever asks, and for the picture)
    let q = this.hotNows; this.hotNows = this.hotSaid; this.hotSaid = q; q.clear();
    q = this.coolNows; this.coolNows = this.coolSaid; this.coolSaid = q; q.clear();
    const wet = this.wet = this.wetSaid, adds = this.adds; this.wetSaid = false; this.adds = 0; this.turned = this.turnSaid; this.turnSaid = 0;
    this.t = host.t; this.burnt = null;
    const p = host.player, stood = p.grounded && !p.climbing && !p.hanging && !p.isVineSwinging && !p.swim;
    const shaded = wet || this.shaded(p.x, p.y), burns = stood && !wet && this.isHot(p.x, p.y);
    // (cool: shade; ground that is not hot; a hold; water. In the air: neither)
    const cool = shaded || (stood && !burns) || p.climbing || p.hanging || p.isVineSwinging || !!p.swim, r = this.run;
    this.hot = burns;
    const ev = stepHeat(r, dt, { hot: burns, cool, runs: Math.abs(p.vx) > HEAT.runs, adds }, host.easy);
    if (ev) this.log.push({ t: host.t, x: p.x, what: ev });
    // (sat down twice and nothing cooled him between: the next cool place shimmers, once)
    if (ev === 'up' && r.sat === HEAT.shows) { const at = nextCool(this.coolsNow(), p.x, p.y, p.facing); if (at) this.show = { at, t: host.t }; }
    if (this.show && host.t - this.show.t > HEAT.shimmer) this.show = null;
    if (ev === 'cooled') { if (this.cools.some((c) => c.kind === 'puddle' && inCool(c, p.x, p.y, host.t))) sound.playSplash(2); sound.playHiss(1); host.moment?.(HEAT_MOMENTS.cooled); }
    if (ev === 'sits' && !host.easy && this.hots.some((h) => h.burns && onHot(h, p.x, p.y))) this.burnt = { amount: 1, fromX: p.x, hold: true };
    if (ev === 'sits') { p.vx = 0; this.fans = 0; sound.playLand(0.5); host.moment?.(HEAT_MOMENTS.sat); }
    // (the leaf is heard three times while he fans)
    if (r.sits > 0 && p.vy < 0) p.vy = 0;
    // (his back to where he looks)
    if (r.sits > 0 && this.turned && r.sits < HEAT.sit * TURNS) p.facing = this.turned > 0 ? -1 : 1;
    if (r.sits > 0 && !this.turned) { const n = Math.floor(((HEAT.sit - r.sits) / HEAT.sit) * 4); if (n > this.fans) { this.fans = n; sound.playGlide(1); } }
    // (each foot that comes down on it, a small hiss)
    if (burns && r.heat >= HEAT.hops && r.sits <= 0) { const f = hotFoot(r.heat, host.t).foot; if (f !== this.foot && this.foot >= 0) sound.playHiss(0); this.foot = f; } else this.foot = -1;
  }
  /** he sits: nothing his thumbs do reaches him (`stops` alone let a jump through, and he flew off sitting) */
  stops() { return this.run.sits > 0; }
  holdsHim() { return this.run.sits > 0; }
  /** slower and slower on the ground (the engine asks); his jump is his own */
  footPace() { return paceOf(this.run); }
  respawn() { this.run = newHeatRun(); this.burnt = null; this.hot = false; this.foot = -1; this.show = null; this.wetSaid = false; this.adds = 0; this.turnSaid = this.turned = 0; for (const q of [this.hotSaid, this.coolSaid, this.hotNows, this.coolNows]) q.clear(); }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 40, x1 = v.x + v.w + 40;
    if (layer === 'front' && this.show) drawShimmer(ctx, this.show.at, (host.t - this.show.t) / HEAT.shimmer);
    if (layer === 'front') { drawSteam(ctx, host.player, this.run, host.t); return; }
    for (const h of this.hots) if (h.x1 > x0 && h.x0 < x1 && h.y > v.y - 60 && h.y < v.y + v.h + 120) drawHot(ctx, h, host.t, x0, x1, this.cools, this.coolNows.rows);
    for (const h of this.hotNows.rows) if (h.x1 > x0 && h.x0 < x1) drawHot(ctx, h, host.t, x0, x1, this.cools, this.coolNows.rows);
    for (const c of this.coolNows.rows) if (!c.own && c.x1 > x0 && c.x0 < x1) drawPatch(ctx, c);
    for (const c of this.cools) if (c.y > v.y - 60 && c.y < v.y + v.h + 300) drawCool(ctx, c, host.t, x0, x1);
    drawFootSteam(ctx, host.player, this.run, this.hot, host.t);
  }
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean { return !this.wet && drawHotHim(ctx, host.player, this.run, this.hot, host.t, !!this.turned); }
}
/** (its pictures are asked for as the stage begins) */
const dresses = (paint: boolean) => { wearW9(paint); inW9('ground'); return true; };
export const HEAT_PIECE: PieceKind = { id: 'heat', start: (stage) => (stage.hotGround && dresses(!stage.gray) ? new HeatPiece(stage.hotGround, stage.coolPlaces ?? [], coolFloors(stage.hotGround, stage.platforms.filter((q) => q.width > 0).map((q) => ({ x0: q.x, x1: q.x + q.width, y: q.y })))) : null) };
