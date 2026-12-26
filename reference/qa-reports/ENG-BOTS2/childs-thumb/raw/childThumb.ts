/**
 * A CHILD'S THUMB OVER ANY LEVEL'S OWN HAND (ENG-BOTS2; the lead, 12-25 and 12-26: "one shared hand ... a test hand lifts, and does what it was taught"). Every hand we had plays what it means to play. A child's thumb
 * does five more things, and does them most in the moment after something has caught him, carries him or holds him (READ-1's childrens-hands.md: its numbers are here; `guess` where it says guess):
 *
 *   taught   once the level has told him a thing, he does it at every place that looks like the one where he was told, needed there or not (Matt's own thumb, 12-25, on 8-3's hold)
 *   double   a second flick 0.3 to 0.7 s after the first, on Easy up to 1.25 s, wanted or not: 23 of 100 jumps, 30 on Easy (measured)
 *   lies     the thumb that brought him there is forgotten and keeps pushing, 2 to 5 s (guess)
 *   again    after a try lost, the same flick at once, 3 or 4 times, faster than he can be back (guess)
 *   looks    something new has him, and the hand comes off to look, 1 to 2 s (seen in 8-9; the time a guess)
 *
 * The level's own hand says what the thumb means to do (`plan`); the level says what he can see (`see`). This is only the thumb between the two: it knows no level, no piece and no place.
 */
import type { Pad } from '../../src/game/realPlay.ts';

export type Habit = 'taught' | 'double' | 'lies' | 'again' | 'looks';
export const HABITS: readonly Habit[] = ['taught', 'double', 'lies', 'again', 'looks'];
export interface Sight {
  /** what has him now (its name, a new one for every new catch); null: nothing */ held: string | null;
  /** tries lost so far */ lost: number;
  /** what he was taught, where he is now, if it looks like the place he was told it at: what his thumb does for it. null: nothing here does */ taught: Pad | null;
}
const CHILD = { double: { normal: [0.3, 0.7, 0.23], easy: [0.3, 1.25, 0.3] }, lies: [2, 5], again: { n: [3, 4], every: 0.28 }, looks: [1, 2], /** the half second after a catch: he looks so late (s) */ sees: [0.1, 0.45] } as const;
const DT = 1 / 30;
export class ChildThumb {
  private seed: number; private t = 0; private was: Pad = {}; private had: string | null = null; private lost = 0;
  /** the second flick, at; the thumb that lies: from, till, and which way; off the glass: from, till; the same again: how many yet, the next one at, which way */
  private second = Infinity; private lie = { a: Infinity, b: 0, pad: {} as Pad }; private off = { a: Infinity, b: 0 }; private more = { n: 0, at: 0, pad: {} as Pad }; private flick: Pad = {}; /** when he last flicked, or set his finger down (s) */ private flickAt = -99; private down = 0; /** a try lost by those flicks themselves starts no new round of them (3 or 4 it is) */ private calm = 0;
  /** what it did, and when (s): `at` the name of what had him */
  readonly did: Array<{ habit: Habit; t: number; at: string | null }> = [];
  constructor(private readonly habits: ReadonlySet<Habit>, seed = 1, private readonly setting: 'normal' | 'easy' = 'normal', /** how many of the catches he does it at (0 to 1): the same dice for every habit */ private readonly often = 1, /** the level is one question, any finger on the glass or none (`jump`: it is down): then the thumb that lies is a finger left down, and a flick is a tap */ private readonly glass = false) { this.seed = seed * 6271 + 101; }
  private rnd(): number { this.seed = (this.seed * 48271) % 2147483647; return this.seed / 2147483647; }
  private from([a, b]: readonly number[]): number { return a + (b - a) * this.rnd(); }
  pad(plan: Pad, see: Sight): Pad {
    this.t += DT; const H = this.habits, t = this.t, caught = see.held !== null && see.held !== this.had, note = (habit: Habit) => this.did.push({ habit, t, at: see.held });
    const ways = (p: Pad): Pad => (this.glass ? {} : { ...(p.left ? { left: true } : {}), ...(p.right ? { right: true } : {}) });
    if (caught && this.rnd() < this.often) {
      // (the thumb that brought him here: which way it pushed in the step before)
      if (H.has('lies') && (this.was.left || this.was.right || (this.glass && this.was.jump))) { this.lie = { a: t, b: t + this.from(CHILD.lies), pad: this.glass ? { jump: true } : ways(this.was) }; note('lies'); }
      if (H.has('looks')) { const a = t + this.from(CHILD.sees); this.off = { a, b: a + this.from(CHILD.looks) }; note('looks'); }
      // (the second flick is counted from the FIRST, as READ-1 measured it: if that one brought him here and its time is not up, it falls into his being held. Who came without a flick has no second one)
      if (H.has('double')) { const [a, b] = CHILD.double[this.setting], at = this.flickAt + a + (b - a) * this.rnd(); if (at > t) this.second = at; }
    }
    this.had = see.held;
    if (see.lost > this.lost) { this.lost = see.lost; if (H.has('again') && t > this.calm) { this.calm = t + 6; this.more = { n: CHILD.again.n[0] + Math.floor(this.rnd() * 2), at: t + 0.05, pad: this.flick }; note('again'); } }
    let out: Pad = plan;
    if (H.has('taught') && see.taught) { if (this.did.at(-1)?.at !== see.held || this.did.at(-1)?.habit !== 'taught') note('taught'); out = see.taught; }
    if (this.more.n > 0) { if (t >= this.more.at) { this.more.n--; this.more.at = t + CHILD.again.every; this.down = t + 0.12; out = { ...ways(this.more.pad), press: true, jump: true }; } else out = { ...ways(this.more.pad), ...(t < this.down ? { jump: true } : {}) }; }
    // (he notices it, and lifts it before he does anything else)
    if (t >= this.lie.a && t < this.lie.b + 0.2) out = t < this.lie.b ? this.lie.pad : {};
    if (t >= this.off.a && t < this.off.b) out = {};
    if (this.glass ? out.jump && !this.was.jump : out.press) this.flickAt = t;
    if (out.press) { this.flick = out; const [a, b, p] = CHILD.double[this.setting]; if (H.has('double') && this.rnd() < p) this.second = t + this.from([a, b]); }
    else if (t >= this.second) { this.second = Infinity; this.flickAt = -99; this.down = t + 0.12; note('double'); out = { ...out, press: true, jump: true }; }
    else if (t < this.down && !out.jump) out = { ...out, jump: true };
    return (this.was = out);
  }
}

/** a level as the child meets it */
export interface Level {
  /** what the level's own hand would do now */ plan(): Pad; see(): Sight; frame(pad: Pad): void;
  /** he is through */ through(): boolean; /** a place by its name in the table, for what has him */ place(held: string): string; at(): string;
  /** what else is to be told of the play (for `taught`: where he did it for nothing) */ notes?(): readonly string[];
}
export interface Catch { place: string; t: number; habits: Habit[]; /** a try lost within 4 s of it */ lost: boolean }
export interface ChildRun { through: boolean; t: number; lost: number; caught: Catch[]; at: string; notes: readonly string[] }
/** he sits between the hand and the glass and keeps count: for a level whose hand runs its own loop (child82.ts), or by childRun */
export class ChildSeat {
  readonly caught: Catch[] = []; t = 0; lost = 0; private had: string | null = null; private n = 0;
  constructor(private readonly L: Pick<Level, 'see' | 'place'>, private readonly thumb: ChildThumb) {}
  /** `plan`: what the hand means to do; back comes what the thumb does (the very same object, if nothing came between) */
  step(plan: Pad): Pad {
    const see = this.L.see(), out = this.thumb.pad(plan, see), { caught, t } = this;
    if (see.held !== null && see.held !== this.had) caught.push({ place: this.L.place(see.held), t, habits: [], lost: false });
    this.had = see.held;
    // (what the thumb did goes to the catch it did it after)
    for (; this.n < this.thumb.did.length; this.n++) { const c = caught.at(-1), h = this.thumb.did[this.n].habit; if (c && t - c.t < 1.5 && !c.habits.includes(h)) c.habits.push(h); }
    if (see.lost > this.lost) { this.lost = see.lost; const c = caught.at(-1); if (c && t - c.t < 4) c.lost = true; }
    this.t += DT; return out;
  }
}
/** he plays it to the end, or `cap` s */
export function childRun(L: Level, thumb: ChildThumb, cap = 420): ChildRun {
  const seat = new ChildSeat(L, thumb); while (seat.t < cap && !L.through()) L.frame(seat.step(L.plan()));
  return { through: L.through(), t: seat.t, lost: seat.lost, caught: seat.caught, at: L.at(), notes: L.notes?.() ?? [] };
}
/** one line for each place: how often he was caught there and lost it, without the habit and with it */
export function childTable(runs: ReadonlyArray<{ habit: Habit | null; run: ChildRun }>): Map<string, Record<string, [number, number]>> {
  const out = new Map<string, Record<string, [number, number]>>();
  for (const { habit, run } of runs) for (const c of run.caught) { if (habit && habit !== 'taught' && !c.habits.includes(habit)) continue; /* (what he was taught he does all the way) */ const row = out.get(c.place) ?? {}, q = (row[habit ?? 'plain'] ??= [0, 0]); q[1]++; if (c.lost) q[0]++; out.set(c.place, row); }
  return out;
}
/** `n` plays of each habit, and as many without any, printed. `play`: the level anew, to its end */
export function childPlays(name: string, play: (setting: 'normal' | 'easy', seed: number, thumb: ChildThumb) => ChildRun, glass = false): void {
  const arg = (k: string, d: string) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
  const n = Number(arg('runs', '6')), often = Number(arg('often', '0.2')), settings = arg('setting', 'normal,easy').split(',') as Array<'normal' | 'easy'>, only = arg('habit', 'plain,' + HABITS.join(',')).split(','), first = Number(arg('first', '1'));
  for (const s of settings) {
    const runs: Array<{ habit: Habit | null; run: ChildRun }> = [];
    for (const h of only) {
      const habit = h === 'plain' ? null : (h as Habit), q = Array.from({ length: n }, (_, k) => play(s, k + first, new ChildThumb(new Set(habit ? [habit] : []), k + first, s, often, glass)));
      for (const run of q) runs.push({ habit, run });
      const mid = (f: (r: ChildRun) => number) => [...q].map(f).sort((a, b) => a - b)[q.length >> 1];
      console.log(`${name} ${s} ${h.padEnd(6)}: through ${q.filter((r) => r.through).length}/${n}, tries lost ${(q.reduce((a, r) => a + r.lost, 0) / n).toFixed(1)} (most ${Math.max(...q.map((r) => r.lost))}), ${mid((r) => r.t).toFixed(0)} s${q.some((r) => !r.through) ? `; stopped at ${q.filter((r) => !r.through).map((r) => r.at).join(' | ')}` : ''}`);
      { const by = new Map<string, number>(); for (const r of q) for (const w of r.notes) by.set(w, (by.get(w) ?? 0) + 1); if (by.size) console.log(`   ${[...by].map(([w, c]) => `${w} ${c}x`).join('; ')}`); }
    }
    for (const [place, row] of childTable(runs)) { const p = row.plain ?? [0, 0]; const bad = Object.entries(row).filter(([k, [a, b]]) => k !== 'plain' && a > 0 && a / b > p[0] / Math.max(1, p[1]) + 0.1); if (bad.length) console.log(`   ${s} ${place}: lost ${p[0]} of ${p[1]} without; ${bad.map(([k, [a, b]]) => `${k} ${a} of ${b}`).join(', ')}`); }
  }
}
