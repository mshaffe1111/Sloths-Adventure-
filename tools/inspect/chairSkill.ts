/**
 * THE BOTS AND THE WALLS OF CHAIRS (ENG-W6LIGHTS; chairWall.ts, pieces/chairWallPiece.ts): what a player does who sees them, on any stage, by the stage's own rows, with the thumb alone (chairHand.ts).
 *   a wall whose order he has made   he waits while their eyes open, and climbs it, chair by chair, each when it is out; fallen, he begins again
 *   up on its ledge                  along it, and over a gap on the chair that stands alone there
 *   a wall that goes down            from the last chair to the first, and on to the bank
 *   a wall that asks                 AskHand: he knows who was next, or guesses; the wrong one goes in under him, and he learns
 * The route (route.ts) knows no chair: they are not there till he has made them. One hook in firsttimer.ts pad().
 */
import type { Pad, RealPlay } from '../../src/game/realPlay.ts';
import type { Platform } from '../../src/game/types.ts';
import { ledgeUp, startOf } from '../../src/game/chairWall.ts';
import type { ChairWallPiece } from '../../src/game/pieces/chairWallPiece.ts';
import { MIN_TOUCH_JUMP_HOLD_MS } from '../../src/game/inputEngine.ts';
import { AskHand, Hop, type HopPad } from './chairHand.ts';
import { drawQ, type FirstTimer } from './firsttimer.ts';

export const CHAIR_SKILL = { on: true };
interface Bot { sim: RealPlay; seed: number; who: FirstTimer; e: { pieces?: ReadonlyArray<{ kind: string }> }; prog: { relocate(p: { x: number; y: number }, level?: boolean): void } }
/** how likely he knows who sat down next (mine, not measured). How long he looks before he hops is the bot's own stopReact */
const KNOWS: Readonly<Record<string, number>> = { EXPERT: 1, MIDDLE: 0.8, ADULT: 0.8, CHILD: 0.5, KID: 0.5 };
/** in one place on the chairs longer than this he is stuck: the thumb is the run's again, and its rescue clock runs (s) */
const STUCK = 20;
/**
 * HIS THUMBS, between what he means (Hop) and the glass: every turn and press as late as this bot's thumb is, the steer let go some frames late, a press held as long as his testers held theirs, never
 * under what the touch layer makes of a flick. All of it the bot's own numbers (firsttimer.ts FirstTimer), so he misses as they do, and nothing here is tuned. Seeded of its own
 */
export class Thumbs {
  private dir = 0; private next = 0; private turnIn = -1; private pressIn = -1; private held = 0; private n: number;
  constructor(private readonly who: Pick<FirstTimer, 'thumb' | 'release' | 'releaseMax' | 'hold' | 'holdQ'>, seed: number) { this.n = (seed * 7919 + 13) % 2147483647; }
  private r = () => { this.n = (this.n * 48271) % 2147483647; return this.n / 2147483647; };
  private gauss() { return Math.sqrt(-2 * Math.log(this.r())) * Math.cos(2 * Math.PI * this.r()); }
  private late(): number { return Math.max(0, Math.round((this.who.thumb[0] + this.who.thumb[1] * this.gauss()) * 30)); }
  private letGo(): number { const w = this.who; return Math.max(w.releaseMax[0], Math.min(w.releaseMax[1], Math.round(Math.exp(w.release[0] + w.release[1] * this.gauss())))); }
  pad(want: HopPad): HopPad {
    const w = want.left ? -1 : want.right ? 1 : 0;
    if (w !== this.next) { this.next = w; this.turnIn = w ? this.late() : this.letGo(); }
    if (this.turnIn >= 0 && this.turnIn-- === 0) this.dir = this.next;
    if (want.press && this.pressIn < 0) this.pressIn = this.late();
    const press = this.pressIn >= 0 && this.pressIn-- === 0;
    if (press) this.held = Math.round(Math.max(MIN_TOUCH_JUMP_HOLD_MS / 1000, this.who.holdQ ? drawQ(this.r, this.who.holdQ) : this.who.hold[0] + this.who.hold[1] * this.gauss()) * 30);
    return { ...(this.dir < 0 ? { left: true } : this.dir > 0 ? { right: true } : {}), ...(press ? { press: true } : {}), jump: this.held-- > 0 };
  }
}
export interface ChairPlay { climbs: number; falls: number; wrong: number; /** where he fell from, and what he was after */ fell: string[] }
class Climber {
  readonly play: ChairPlay = { climbs: 0, falls: 0, wrong: 0, fell: [] };
  private hop: Hop | null = null; private goal = ''; private readonly done = new Set<number>(); private ask: AskHand | null = null; private wall = -1; private aloft = false; private high = false; /** going down: the lowest chair he has stood on; 0, he has been on them all */ private low = 0; private was: { x: number; y: number }; /** when he was last looked at (the run's clock, s) */ private at = -1;
  constructor(private readonly r: RealPlay, private readonly C: ChairWallPiece, private readonly react: number, private readonly knows: number, private readonly seed: number, private readonly thumbs: Thumbs) { this.was = { x: r.p.x, y: r.p.y }; }
  private mid = (q: Platform) => ({ x: q.x + q.width / 2, y: q.y });
  /** to a place, one goal at a time; a goal he has not reached in three seconds he tries afresh */
  private to(name: string, at: { x: number; y: number }): Pad { if (name !== this.goal || !this.hop || this.hop.t > 90) { this.goal = name; this.hop = new Hop(at, this.react); } return this.hop.pad(this.r.p); }
  private walk(x: number, near = 10): Pad { this.goal = ''; this.hop = null; const d = x - this.r.p.x; return Math.abs(d) < near ? {} : d > 0 ? { right: true } : { left: true }; }
  says(): string { return `wall ${this.wall}, ${this.aloft ? 'aloft, ' : ''}after ${this.goal || '-'}`; }
  step(): Pad | null { const pad = this.go(); if (!pad) { this.hop = null; this.goal = ''; return null; } return this.thumbs.pad(pad as HopPad); }
  private fall(from: string) { this.play.falls++; this.play.fell.push(from); }
  private go(): Pad | null {
    const p = this.r.p, on = this.r.standingOn, W = this.C.walls;
    // (put back at a flag, from one step to the next: a fall into water, and all of it from there again. Where this thumb was not asked for a while another skill's has walked him on:
    //  that is no fall, and was noted as one 38 times in 7-3, DIRECT-61)
    const t = (this.r.e as unknown as { gameTime: number }).gameTime, next = t - this.at < 0.12; this.at = t;
    if (Math.hypot(p.x - this.was.x, p.y - this.was.y) > 150) { if (next && this.hop && this.goal) this.fall(`put back, after ${this.goal}`); this.hop = null; this.goal = ''; this.low = 0; this.high = false; }
    this.was = { x: p.x, y: p.y };
    if (!p.grounded) return this.wall >= 0 && this.ask ? this.ask.pad(p, on) : this.hop?.pad(p) ?? null;
    // (he stands on a chair of one, or by the foot of one that is open and not climbed yet)
    let k = W.findIndex((w) => w.laid.seats.includes(on) || w.laid.guest === on);
    if (k < 0 && this.wall >= 0 && !this.done.has(this.wall) && Math.abs(p.x - W[this.wall].laid.row.x - 125) < 700) k = this.wall;
    if (k < 0) k = W.findIndex((w, i) => { const r = w.laid.row; return !this.done.has(i) && r.way !== 'down' && w.run.phase !== 'shut' && Math.abs(p.y - r.floor) < 4 && p.x > r.x - 260 && p.x < r.x + 340; });
    if (k >= 0) return W[k].laid.row.way === 'down' ? this.down(k) : this.up(k);
    return this.aloft ? this.along() : null;
  }
  private up(k: number): Pad | null {
    const p = this.r.p, w = this.C.walls[k], r = w.laid.row, on = w.laid.seats.indexOf(this.r.standingOn), top = r.floor - ledgeUp(r.from.length);
    if (this.wall !== k) { this.wall = k; this.ask = r.mode === 'asks' ? new AskHand(w as never, this.react, this.knows, true, this.seed * 17 + 5, this.hisOf(r)) : null; this.goal = ''; this.hop = null; }
    if (w.run.phase !== 'open') return this.walk(r.x - 60);
    if (this.ask) {
      if (this.ask.done(p)) { this.done.add(k); this.play.climbs++; this.play.wrong += this.ask.wrong; this.wall = -1; this.hop = null; return null; }
      return this.ask.pad(p, this.r.standingOn);
    }
    if (on < 0 && Math.abs(p.y - top) < 4) { this.done.add(k); this.play.climbs++; this.wall = -1; this.aloft = true; return this.along(); }
    if (on < 0 && this.high) { this.fall(`wall ${k} up, after ${this.goal}`); this.goal = ''; this.hop = null; }
    this.high = on >= 0;
    const n = on + 1, seat = w.seats[n];
    if (n >= w.seats.length) { const L = this.r.platforms.filter((q) => !q.broken && Math.abs(q.y - top) < 2 && q.x + q.width > r.x && q.x < r.x + 360).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]; return L ? this.to(`${k}:top`, { x: Math.max(L.x + 31, Math.min(L.x + L.width - 31, p.x)), y: top }) : null; }
    // (it is not out yet: he stands and looks)
    if (seat.broken) return on < 0 ? this.walk(r.x - 60) : {};
    const m = this.mid(seat);
    if (on < 0 && Math.abs(m.x - p.x) > 75) { const pad = this.walk(m.x, 70); this.goal = 'foot'; return pad; }
    return this.to(`${k}:${n}`, m);
  }
  /** the eleventh, where it is his own and goes down */
  private hisOf(r: { beyond?: { x: number; y: number } }) {
    const l = this.C.lone.find((q) => q.his && q.laid.x === r.beyond?.x && q.laid.y === r.beyond.y);
    if (!l) return undefined;
    const end = l.laid.y + l.laid.down!, to = this.r.platforms.filter((q) => Math.abs(q.y - end) < 12 && q.x > l.laid.x).sort((a, b) => a.x - b.x)[0];
    return to && { id: l.laid.seat, seat: l.seat, end, to: { x: to.x + 40, y: to.y } };
  }
  private down(k: number): Pad | null {
    const p = this.r.p, w = this.C.walls[k], r = w.laid.row, on = w.laid.seats.indexOf(this.r.standingOn), i = on < 0 ? w.seats.length - 1 : on - 1;
    if (on < 0 && p.y > r.floor - 60) { if (this.low > 0) this.fall(`wall ${k} down, over ${this.low} chairs`); this.done.add(k); this.aloft = false; this.hop = null; this.goal = ''; return null; }
    this.wall = -1; this.low = on < 0 ? w.seats.length : on;
    // (ground under it: off it, and on. Over water: a hop to the bank, 44 px on to it)
    if (i < 0) { const B = this.r.platforms.filter((q) => !q.broken && Math.abs(q.y - r.floor) < 2 && q.x + q.width > p.x + 90).sort((a, b) => a.x - b.x)[0]; return this.to(`${k}:bank`, { x: B && B.x > p.x ? B.x + 44 : p.x + 90, y: r.floor }); }
    return w.seats[i].broken ? {} : this.to(`${k}:${i}`, this.mid(w.seats[i]));
  }
  /** up on a ledge: on along it, to its end; over the gap by the chair alone; down by the wall that goes down */
  private along(): Pad | null {
    const p = this.r.p, on = this.r.standingOn, here = this.r.platforms.find((q) => q.id === on);
    if (!here) return null;
    const end = here.x + here.width, lone = this.C.lone.find((l) => l.laid.seat === on);
    const floor = this.C.walls.some((w) => p.y > w.laid.row.floor - 60);
    if (floor) { this.aloft = false; const k = Number(this.goal.split(':')[0]); if (!this.goal.endsWith(':bank')) this.fall(`${this.goal.includes(':') ? `wall ${k} down` : 'the ledge'}, after ${this.goal || 'nothing'}`); if (this.goal.includes(':')) this.done.add(k); return null; }
    const D = this.C.walls.findIndex((w, i) => w.laid.row.way === 'down' && !this.done.has(i) && w.run.phase === 'open' && Math.abs(w.laid.row.x - end) < 90);
    const over = this.C.lone.find((l) => l.laid.x > end - 10 && l.laid.x < end + 260 && Math.abs(l.laid.y - here.y) < 120 && l.laid.animal !== null), next = lone ? undefined : over;
    // (from a chair alone: the wall down that begins there; or the next chair alone; or the ledge)
    const E = lone ? this.C.walls.findIndex((w, i) => w.laid.begins !== undefined && !this.done.has(i) && w.run.phase === 'open' && startOf(w.laid.row, [lone.laid]) === lone.laid) : -1;
    if (E >= 0) return this.down(E);
    if (lone && over) return over.seat.broken ? {} : this.to(`lone ${over.laid.x}`, this.mid(over.seat));
    if (lone) { const L = this.r.platforms.filter((q) => !q.broken && q.id !== on && q.x > p.x && q.x < p.x + 260 && Math.abs(q.y - here.y) < 60).sort((a, b) => a.x - b.x)[0]; return L ? this.to('over', { x: L.x + 44, y: L.y }) : null; }
    if (next) return end - p.x > 44 ? this.walk(end - 34) : next.seat.broken ? {} : this.to('lone', this.mid(next.seat));
    if (D >= 0) return end - p.x > 60 ? this.walk(end - 40) : this.down(D);
    return null;
  }
}
/** CHAIR_TRACE=15: where he is and what he is after, every 15 steps */
const seen = new WeakMap<object, number>();
const had = new WeakSet<object>();
const place = new WeakMap<object, { x: number; y: number; n: number }>();
const minds = new WeakMap<object, Climber | null>();
let last: ChairPlay = { climbs: 0, falls: 0, wrong: 0, fell: [] };
/** what came of the last run's walls (for a runner's row) */
export const chairsOf = (): Readonly<ChairPlay> => last;
export function chairBotStep(bot: unknown): { pad: Pad; wait: true } | null {
  const b = bot as Bot;
  if (!CHAIR_SKILL.on) return null;
  if (!minds.has(b)) {
    const C = b.e.pieces?.find((q) => q.kind === 'chairWall') as unknown as ChairWallPiece | undefined, m = C ? new Climber(b.sim, C, Math.round(b.who.stopReact * 30), KNOWS[b.who.name] ?? 0.8, b.seed, new Thumbs(b.who, b.seed)) : null;
    minds.set(b, m); last = m?.play ?? { climbs: 0, falls: 0, wrong: 0, fell: [] };
  }
  const pad = minds.get(b)?.step();
  if (typeof process !== 'undefined' && process.env.CHAIR_TRACE) { const q = b.sim.p, n = (seen.get(b) ?? 0) + 1; seen.set(b, n); if (n % Number(process.env.CHAIR_TRACE) === 0) console.log((n / 30).toFixed(1), Math.round(q.x), Math.round(q.y), q.grounded ? `on ${b.sim.standingOn}` : 'air', pad ? JSON.stringify(pad) : 'own', minds.get(b)?.says() ?? ''); }
  // (the thumb is the run's again: he is where he is, not where his way last knew him)
  if (!pad && had.has(b) && b.sim.p.grounded) { had.delete(b); b.prog.relocate(b.sim.p, true); }
  if (pad) had.add(b);
  if (!pad) return null;
  const p = b.sim.p, at = place.get(b) ?? { x: p.x, y: p.y, n: 0 }; at.n++;
  if (Math.hypot(p.x - at.x, p.y - at.y) > 60) { at.x = p.x; at.y = p.y; at.n = 0; }
  place.set(b, at);
  return at.n < STUCK * 30 ? { pad, wait: true } : null;
}
