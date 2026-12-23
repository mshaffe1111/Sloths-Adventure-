/**
 * THE SLEEP TOY PLAYED TO ITS END by a human hand (ENG-W8SLEEP): the shared hand's three (tools/difficulty/hand.ts HANDS: each thing he does comes
 * late by a random bit), and one who never lets go, on the real engine, at every length the toy tries.
 *   npx tsx tools/difficulty/sleepHand.ts [--n 40] [--say]
 * It knows the rule, so it proves the toy FAIR: a late thumb, one that comes back too soon, a run past the bloom and into the gap, all get to the
 * way out. It says NOTHING about the question the toy asks, whether a person lifts both thumbs by himself: only a person can.
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import { DT, type Pad, type RealPlay } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { SLEEP_ROW as T, SLEEP_TOY, sleepToyLayout } from '../../src/game/direct/sleepHarness.ts';
import { SLEEP, SLEEP_TRY, trySleep } from '../../src/game/sleepBloom.ts';
import { SleepWatch } from '../../src/game/sleepWatch.ts';
import type { SleepPiece } from '../../src/game/pieces/sleepPiece.ts';
import { HANDS, HABITS, type Who } from './hand.ts';

type Setting = 'normal' | 'easy';
export type Sleeper = Who | 'never';
/** guesses: one bloom in this many he runs past the first time; a thumb comes back too soon one time in this many */
const PAST: Record<Sleeper, number> = { sure: 40, ordinary: 5, child: 2, never: 2 }, BACK: Record<Sleeper, number> = { sure: 40, ordinary: 6, child: 2.5, never: 1e9 };
export interface Play { done: boolean; seconds: number; falls: number; watch: SleepWatch; at: string }

export function play(setting: Setting, seconds: number, who: Sleeper, seed: number, cap = 240): Play {
  trySleep(setting, seconds);
  const sim: RealPlay = chairToy(SLEEP_TOY, sleepToyLayout, setting), piece = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'sleep') as unknown as SleepPiece;
  const glass = (sim.e as unknown as { input: { touchesDown: number; touchesBegun: number; moves: number } }).input, watch = new SleepWatch(), late = HANDS[who === 'never' ? 'child' : who].late, t0 = sim.t, F = T.floor, p = sim.p;
  let r = seed * 7919 + 13, falls = 0;
  const rnd = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296, out = () => sim.t - t0 > cap;
  const lay = (n: number) => { if (n > glass.touchesDown) glass.touchesBegun += n - glass.touchesDown; glass.touchesDown = n; };
  const frame = (pad: Pad) => { sim.frame(pad); watch.step(piece, { fingers: glass.touchesDown }, sim.t, Math.abs(p.vx) > 20); };
  const wait = (s: number) => { for (let k = 0; k < s / DT; k++) frame({}); };
  const see = () => wait(HABITS.see + rnd() * late);
  const go = (d: 1 | -1, done: () => boolean, s = 12) => { for (const end = sim.t + s; sim.t < end && !out() && !done(); ) frame(d > 0 ? { right: true } : { left: true }); return done(); };
  /** hop up on to (x, y): a flick, a second one at its top if he will come down short */
  const hop = (x: number, y: number) => {
    see();
    let air = 0, two = false;
    const beat = HABITS.beat + (rnd() - 0.5) * late * 0.5;
    frame({ press: true, jump: true });
    for (let s = 0; s < 2.5 && !(s > 0.15 && p.grounded); s += DT) {
      air += DT;
      const press = !two && air > beat && p.y > y - 40;
      if (press) two = true;
      frame({ left: p.x > x + 14, right: p.x < x - 14, jump: two ? air < beat + HABITS.hold : air < HABITS.hold, press });
    }
  };
  /** down in a gap: back to its near side and up the two steps */
  const climbOut = (edge: number) => {
    falls++;
    for (let k = 0; k < 12 && !out() && !(p.grounded && p.y < F + 4); k++) {
      const low = p.y > F + 2 * T.step[1] + 20, x = edge + (low ? 1.5 : p.y > F + T.step[1] + 20 ? 0.5 : -0.6) * T.step[0], up = low ? 2 : p.y > F + T.step[1] + 20 ? 1 : 0;
      const from = edge + (up === 2 ? 2 : up) * T.step[0] + 26;
      go(p.x > from ? -1 : 1, () => Math.abs(p.x - from) < 12, 6);
      hop(x, F + up * T.step[1]);
    }
  };
  const stems = [T.one, T.two, T.three], edges = [T.edge1, T.edge2, T.wall];
  lay(1);
  for (let k = 0; k < 3 && !out(); k++) {
    if (k < 2 && rnd() < 1 / PAST[who]) { go(1, () => p.y > F + 150 && p.grounded, 20); see(); climbOut(edges[k]); }
    for (let tries = 0; tries < 8 && piece.runs[k].phase === 'awake' && !out(); tries++) {
      // (he means to stop by it, and his thumb is late)
      const x = stems[k] - 60;
      go(p.x < x ? 1 : -1, () => Math.abs(p.x - x) < 14 || (p.y > F + 150 && p.grounded), 20);
      if (!tries) go(1, () => false, rnd() * late * 0.5);
      if (p.y > F + 40) { climbOut(edges[k]); continue; }
      wait(0.3);
      if (!piece.runs[k].ready) continue;
      if (who === 'never') { for (let s = 0; s < 20 && piece.runs[k].phase === 'awake'; s += DT) frame({}); continue; }
      see(); lay(0);
      const soon = rnd() < 1 / BACK[who] ? rnd() * seconds : Infinity;
      for (let s = 0; s < soon && piece.runs[k].phase === 'awake'; s += DT) frame({});
      if (piece.runs[k].phase === 'awake') { lay(1); see(); }
    }
    see();
    if (who === 'never') glass.moves++; else lay(1);
    wait(SLEEP.join + SLEEP.wake * 0.6 + rnd() * late);
  }
  for (let k = 0; k < 30 && p.y > F - T.up + 4 && !out(); k++) {
    const b = piece.rows[2].wakes.filter((w) => w.y < p.y - 4).sort((m, n) => n.y - m.y)[0] ?? { x: T.wall + 30, y: F - T.up };
    if (p.y > F - 4) go(p.x < b.x ? 1 : -1, () => Math.abs(p.x - b.x) < 80, 4);
    hop(b.x, b.y);
  }
  const done = go(1, () => p.x > T.exit - 40 && p.y < F - T.up + 4, 6);
  if (done) watch.ended = sim.t;
  return { done, seconds: sim.t - t0, falls, watch, at: `${Math.round(p.x)},${Math.round(p.y)}` };
}

async function main() {
  const arg = (k: string, d: string) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
  const n = Number(arg('n', '40')), say = process.argv.includes('--say');
  let bad = 0, all = 0;
  for (const s of ['normal', 'easy'] as const) for (const b of SLEEP_TRY) for (const who of ['sure', 'ordinary', 'child', 'never'] as const) {
    const plays = Array.from({ length: n }, (_, i) => play(s, b, who, i + 1)), ok = plays.filter((q) => q.done), bl = plays.flatMap((q) => q.watch.plays), mean = (v: number[]) => (v.length ? v.reduce((x, y) => x + y, 0) / v.length : 0);
    all += n; bad += n - ok.length;
    console.log(`${s.padEnd(6)} ${b.toFixed(1)} s  ${who.padEnd(8)} to the end ${ok.length} of ${n}; ${mean(ok.map((q) => q.seconds)).toFixed(0)} s, the longest ${Math.max(0, ...ok.map((q) => q.seconds)).toFixed(0)}; falls ${plays.reduce((x, q) => x + q.falls, 0)}; blooms slept by ${bl.filter((q) => q.asleep !== null).length} of ${3 * n}, by the resting thumb ${bl.filter((q) => q.by === 'rest').length}; a thumb came back ${bl.reduce((x, q) => x + q.back.length, 0)}`);
    if (say) for (const l of plays[0].watch.say()) console.log(`    ${l}`);
    for (const q of plays.filter((z) => !z.done).slice(0, 1)) console.log(`    NOT DONE, at ${q.at}:`, q.watch.say().join('\n      '));
  }
  console.log(`sleepHand: ${all} plays, ${bad} not to the end`);
  if (bad) process.exitCode = 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
