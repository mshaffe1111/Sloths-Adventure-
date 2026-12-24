/**
 * THE BOTS AND THE STONES THAT CLIMB WITH HIM (ENG-W6LIGHTS; climbStones.ts, sneeze.ts: 7-2's two walls), by what the stage holds, with the thumb alone, as late as each bot's own is (chairSkill.ts
 * Thumbs). After DIRECT-52's hand (tools/difficulty/climb72.ts), a step at a time. In a shaft he takes the stones, never the stair behind the wall:
 *   he looks for the next stone over his head, waits till it is out, and hops to it from beside it; short of it he jumps again; fallen, he begins from where he stands
 *   on a nose he stands till it sneezes, and steers for what catches him: the next stone if it is up there, or the floor beside it. Is that stone not there yet, he goes down and wakes it first
 *   AT A FORK HE DOES NOT KNOW: he takes the cross stone as often as WRONG says, till the right one has stirred for him (STONE.tries); then he steps off it and tries again. (WRONG is DIRECT-52's own
 *   setting, not measured)
 * One hook in firsttimer.ts pad().
 */
import type { Pad, RealPlay } from '../../src/game/realPlay.ts';
import { STONE } from '../../src/game/climbStones.ts';
import type { NoseLaid } from '../../src/game/sneeze.ts';
import type { ClimbStonesPiece } from '../../src/game/pieces/climbStonesPiece.ts';
import { Hop, type HopPad } from './chairHand.ts';
import { Thumbs } from './chairSkill.ts';
import type { FirstTimer } from './firsttimer.ts';

export const CLIMB_SKILL = { on: true, /** how often he takes the wrong stone of a fork */ wrong: 0.5 };
interface Bot { sim: RealPlay; seed: number; who: FirstTimer; e: { pieces?: ReadonlyArray<{ kind: string }> }; prog: { relocate(p: { x: number; y: number }, level?: boolean): void } }
/** a plain hop's rise, with a little to spare (px): what is higher is not his to take from here */
const RISE = 100;
/** in one place longer than this he is stuck, and the run's rescue clock runs (s) */
const STUCK = 25;
interface Place { x: number; y: number; stone: number; at: number }
export interface ClimbPlay { hops: number; missed: number; dropped: number; lured: number }
const sideways = (d: number, near: number): Pad => (Math.abs(d) < near ? {} : d > 0 ? { right: true } : { left: true });

class Shaft {
  private readonly places: Place[]; private readonly cross: Place[]; private readonly noses: NoseLaid[]; private readonly floors: number[]; private readonly tried = new Map<number, number>();
  private goal = ''; private hop: Hop | null = null; private aim: Place | null = null; private looks = 0; private toY = 0; private flown = false; private steer = 0; private from = ''; private off = false; private side: number | undefined; private there = false; /** he set out from where the thumb was this skill's */ private his = false;
  constructor(private readonly r: RealPlay, private readonly C: ClimbStonesPiece, readonly row: number, noses: readonly NoseLaid[], private readonly look: number, private readonly easy: boolean, private readonly wrong: number, private readonly play: ClimbPlay, private n: number) {
    const c = C.rows[row], all = c.stones.flatMap((s, stone) => s.places.map((q, at) => ({ x: q.x, y: q.y, stone, at }))), wide = c.x1 - c.x0;
    this.places = all.filter((q) => !c.stones[q.stone].home).sort((a, b) => b.y - a.y); this.cross = all.filter((q) => c.stones[q.stone].home);
    this.noses = noses.filter((q) => q.x > c.x0 && q.x < c.x1);
    const mine = new Set([...C.rows.flatMap((q) => q.ids), ...noses.map((q) => q.id)]);
    // (its whole floors, from wall to wall, in however many pieces)
    const wideAt = new Map<number, number>(), high = Math.min(this.places[this.places.length - 1].y - 200, ...this.noses.map((q) => q.y - q.rise));
    for (const q of r.platforms) if (!mine.has(q.id) && q.y > high && q.y < this.places[0].y + 200) { const by = Math.min(q.x + q.width, c.x1) - Math.max(q.x, c.x0); if (by > 0) wideAt.set(q.y, (wideAt.get(q.y) ?? 0) + by); }
    this.floors = [...wideAt].filter(([, by]) => by > wide * 0.85).map(([y]) => y).sort((u, v) => v - u);
  }
  private rnd() { this.n = (this.n * 48271) % 2147483647; return this.n / 2147483647; }
  private over(y: number): number | undefined { return this.floors.find((f) => f < y - 8); }
  private to(name: string, x: number, y: number): Pad { if (name !== this.goal || !this.hop || this.hop.t > 75) { this.goal = name; this.hop = new Hop({ x, y }, 0); this.toY = y; this.play.hops++; } return this.hop.pad(this.r.p) as Pad; }
  pad(): Pad | null {
    const p = this.r.p, c = this.C.rows[this.row], foot = this.floors[0], top = this.floors[this.floors.length - 1];
    if (p.x < c.x0 - 6 || p.x > c.x1 + 6 || foot === undefined || p.y > foot + 4 || p.y < top - 260) { this.hop = null; return null; }
    if (!p.grounded) {
      // (thrown by a nose: over to what catches him)
      if (this.steer) { const d = this.steer - p.x; return sideways(d - p.vx * 0.06, 8); }
      if (this.hop) { this.flown = true; return this.hop.pad(p) as Pad; }
      return this.his ? {} : null;
    }
    this.his = false;
    if (p.y <= top + 3) { this.hop = null; return null; }
    const on = this.r.standingOn, k = c.ids.indexOf(on), home = k >= 0 && !!c.stones[k].home, nose = this.noses.find((q) => q.id === on), here = `${on}`;
    if (this.flown) { this.flown = false; if (p.y > this.toY + 4) this.play.missed++; this.hop = null; this.goal = ''; }
    if (here !== this.from) { this.from = here; this.looks = 0; this.aim = null; this.side = undefined; this.there = false; this.off = false; this.steer = 0; }
    this.looks++;
    const seen = this.looks > this.look, mid = (c.x0 + c.x1) / 2, over = this.over(p.y);
    if (over === undefined) return null;
    this.his = true;
    // (the wrong one: he sees that nothing leads on, and steps off it toward the open side)
    if (home) return seen ? sideways(mid - p.x || 1, 0) : {};
    if (nose) {
      const up = this.places.find((q) => q.y < nose.y - 200 && q.y > over), run = up && this.C.runs[this.row][up.stone];
      if (up && run && run.at !== up.at && run.to !== up.at) this.off = true;
      if (this.off) return seen ? { left: true } : {};
      this.steer = up?.x ?? nose.x + (nose.x < mid + 40 ? 110 : -110);
      return {};
    }
    // the next one up
    if (!this.aim) {
      const next = this.places.find((q) => q.y < p.y - STONE.over && q.y > over), near = next && p.y - next.y <= RISE ? next : null;
      const lure = near && this.cross.find((q) => { const r = c.stones[q.stone].rival; return r && r.stone === near.stone && r.place === near.at; }), times = lure ? this.tried.get(lure.stone) ?? 0 : 0;
      if (lure && times < STONE.tries[this.easy ? 0 : 1] && this.rnd() < this.wrong) { this.tried.set(lure.stone, times + 1); this.play.lured++; this.aim = lure; }
      else if (near) this.aim = near;
      else if (p.y - over <= RISE) this.aim = { x: Math.max(c.x0 + 60, Math.min(c.x1 - 60, p.x)), y: over, stone: -1, at: 0 };
      else { const q = this.noses.filter((o) => o.y > over && Math.abs(o.y - p.y) < RISE + 20).sort((a, b) => Math.abs(a.y - p.y) - Math.abs(b.y - p.y))[0]; if (!q) { this.his = false; return null; } this.aim = { x: q.x, y: q.y, stone: -2, at: 0 }; }
    }
    const a = this.aim, run = a.stone >= 0 ? this.C.runs[this.row][a.stone] : null, floor = this.floors.some((f) => Math.abs(f - p.y) < 4) || k < 0;
    if (this.hop && this.goal === `${here} ${a.stone} ${a.at}`) return this.hop.pad(p) as Pad;
    // (from a floor he goes to where the hop is easy, about 100 px to one side of it)
    if (floor && a.stone !== -1) { this.side ??= [a.x - 105, a.x + 105].filter((q) => q > c.x0 + 30 && q < c.x1 - 30).sort((u, v) => Math.abs(u - p.x) - Math.abs(v - p.x))[0] ?? a.x; const at = this.side; /* (there is there: his thumb is late to stop, and he does not go back for it) */ if (Math.abs(p.x - at) < 26) this.there = true; if (!this.there || Math.abs(p.x - at) > 70) { this.there = false; this.looks = Math.min(this.looks, this.look - 4); return sideways(at - p.x, 12); } }
    if (run && !(run.phase === 'rest' && run.at === a.at)) { this.looks = Math.min(this.looks, Math.max(0, this.look - 6)); return {}; }
    if (!seen) return {};
    return this.to(`${here} ${a.stone} ${a.at}`, a.x, a.y);
  }
}

interface Mind { shafts: Shaft[]; thumbs: Thumbs; had: boolean; at: { x: number; y: number; n: number } }
const minds = new WeakMap<object, Mind>();
let last: ClimbPlay = { hops: 0, missed: 0, dropped: 0, lured: 0 };
/** what came of the last run's shafts (for a runner's row) */
export const climbsOf = (): Readonly<ClimbPlay> => last;
export function climbBotStep(bot: unknown): { pad: Pad; wait: true } | null {
  const b = bot as Bot;
  if (!CLIMB_SKILL.on) return null;
  let m = minds.get(b);
  if (!m) {
    const C = b.e.pieces?.find((q) => q.kind === 'climbStones') as unknown as ClimbStonesPiece | undefined, noses = (b.sim.e as unknown as { currentStage: { noses?: NoseLaid[] } }).currentStage.noses ?? [], play: ClimbPlay = { hops: 0, missed: 0, dropped: 0, lured: 0 };
    m = { shafts: (C?.rows ?? []).map((_, i) => new Shaft(b.sim, C!, i, noses, Math.round(b.who.stopReact * 30), b.who.setting === 'easy', b.who.name === 'EXPERT' ? 0 : CLIMB_SKILL.wrong, play, (b.seed * 3571 + i * 17 + 7) % 2147483647)), thumbs: new Thumbs(b.who, b.seed + 211), had: false, at: { x: 0, y: 0, n: 0 } };
    minds.set(b, m); last = play;
  }
  let pad: Pad | null = null;
  for (const s of m.shafts) pad ??= s.pad();
  const p = b.sim.p;
  if (!pad) { if (m.had && p.grounded) { m.had = false; b.prog.relocate(p, true); } return null; }
  m.had = true;
  if (Math.hypot(p.x - m.at.x, p.y - m.at.y) > 60) m.at = { x: p.x, y: p.y, n: 0 }; else m.at.n++;
  return m.at.n < STUCK * 30 ? { pad: m.thumbs.pad(pad as HopPad), wait: true } : null;
}
