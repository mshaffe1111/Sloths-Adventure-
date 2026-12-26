/**
 * A HUMAN EYE ON TIMED PIECES (ENG-BOTS2, 12-22; tools/inspect/timingEye.ts). A step in the real engine that is there for only 0.36 s of every
 * round, shorter than twice the kid's spread (0.2 s): counted exactly, the hop onto it lands every time; with a person's eye it costs the
 * kid some tries, the child more, the expert next to nothing. He watches it round first, as his tier does, and a miss halves his error.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';
import { EYE, eyeOf, SPREAD, TimingEye, type EyeHost } from '../../tools/inspect/timingEye.ts';
import type { Platform } from './types.ts';

const Y = 900, ROUND = 3, SHOWN = 0.36, DT = 1 / 30;
const block = (id: number, x: number, y: number, width: number, height = 46): Platform => ({ id, x, y, width, height, type: 'solid' }) as Platform;

/** the bark, a gap over a low floor, the step in it; he stands at the lip and hops on his count. Out: how often he missed before he was on it */
function tries(tier: string, seed: number, exact = false): { missed: number; watched: number; done: boolean } {
  const sim = new RealPlay('1-1', 1);
  const step = block(3, 1060, Y, 110);
  sim.bare([block(1, 0, Y, 1000, 600), block(2, 1000, Y + 260, 1200, 600), step]);
  sim.stand(990, Y);
  const harms: unknown[] = [];
  const ft: EyeHost = { seed, who: { name: tier }, harms, sim };
  EYE.on = 'all';
  try {
    let missed = 0, watched = -1, air = false;
    // (the hop's own time from the press to the step, flown once with the step always there; he means to land in the middle of its showing)
    const FLY = flight();
    for (let f = 0; f < 30 * 240; f++) {
      const eye = eyeOf(ft)!, t = sim.t, c = t % ROUND;
      step.broken = !(c < SHOWN);
      const p = sim.p;
      if (air && p.grounded) {
        air = false;
        if (Math.abs(p.y - Y) < 4 && p.x > 1050) return { missed, watched, done: true };
        missed++;
        sim.stand(990, Y);
      }
      if (air || !p.grounded) { sim.frame({ right: p.x < 1112, jump: true }); continue; }
      const ready = exact || eye.watched('step', 'step 3', ROUND);
      if (ready && watched < 0) watched = t;
      const land = (t + (exact ? 0 : eye.err('step 3')) + FLY) % ROUND;
      if (ready && Math.abs(land - SHOWN / 2) <= DT / 2 + 1e-6) { eye.went('step 3'); air = true; sim.frame({ right: true, press: true, jump: true }); sim.frame({ right: true, jump: true }); } else sim.frame({});
    }
    return { missed, watched, done: false };
  } finally { EYE.on = 'levels'; }
}
let flown = 0;
function flight(): number {
  if (flown) return flown;
  const sim = new RealPlay('1-1', 1);
  sim.bare([block(1, 0, Y, 1000, 600), block(3, 1060, Y, 110)]);
  sim.stand(990, Y);
  sim.frame({ right: true, press: true, jump: true });
  let n = 1;
  while (n < 90 && !(sim.p.grounded && sim.p.x > 1050)) { sim.frame({ right: sim.p.x < 1112, jump: true }); n++; }
  assert.ok(n < 90, 'the hop lands on the step');
  return (flown = n * DT);
}
const N = 40;
const missRuns = (tier: string) => Array.from({ length: N }, (_, i) => tries(tier, i + 1)).filter((r) => r.missed > 0).length;

test(`a step shown for ${SHOWN} s, under twice the kid's spread: exact, never missed; with a person's eye it costs the kid tries, by tier`, () => {
  assert.equal(Array.from({ length: 6 }, (_, i) => tries('kid', i + 1, true)).filter((r) => r.missed || !r.done).length, 0, 'counted exactly, the hop lands every time');
  const n = Object.fromEntries(['child', 'kid', 'middle', 'adult', 'expert'].map((t) => [t, missRuns(t)]));
  console.log(`# runs of ${N} that missed it at least once: ${JSON.stringify(n)}`);
  assert.ok(n.kid >= N / 5, `the kid loses something: ${n.kid} of ${N}`);
  assert.ok(n.child > n.kid && n.kid > n.adult && n.adult >= n.expert && n.expert <= 1, JSON.stringify(n));
});

test('planted, no spread (the exact clock the bots had): the same step costs the kid nothing: RED', () => {
  const was = SPREAD.kid;
  SPREAD.kid = 0;
  try { assert.equal(missRuns('kid'), 0, 'a bot that never misjudges'); } finally { SPREAD.kid = was; }
});

test('every run gets over it in the end, and few need more than three tries: a miss halves his error there, and only there', () => {
  const all = Array.from({ length: N }, (_, i) => tries('child', i + 1));
  assert.ok(all.every((r) => r.done), 'all over it');
  assert.ok(all.filter((r) => r.missed > 3).length <= 2, all.map((r) => r.missed).join(' '));
  // (the size of his error, over many draws, before a miss and after one)
  const size = (misses: number, piece = 'a') => {
    let sum = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const e = new TimingEye('kid', seed);
      e.frame(0, { x: 0, y: 0, grounded: true }, 0);
      for (let k = 0; k < misses; k++) { e.went('a'); e.miss(); }
      sum += e.err(piece) ** 2;
    }
    return Math.sqrt(sum / 400);
  };
  assert.ok(Math.abs(size(0) - 0.2) < 0.02 && Math.abs(size(1) - 0.1) < 0.01 && Math.abs(size(2) - 0.05) < 0.006, `${size(0)} ${size(1)} ${size(2)}`);
  assert.ok(Math.abs(size(2, 'b') - 0.2) < 0.02, 'another piece: as before');
});

test('he watches one round first: the kid and the child at every new piece, the middle and the adult at the first of a kind, the expert never', () => {
  const waits = (tier: string) => {
    const e = new TimingEye(tier, 1), out: number[] = [];
    let t = 0;
    for (const piece of ['a', 'b']) {
      const t0 = t;
      for (;;) { e.frame(t, { x: 0, y: 0, grounded: true }, 0); if (e.watched('pot', piece, 3)) break; t += DT; }
      out.push(Math.round(t - t0));
    }
    return out;
  };
  assert.deepEqual(['child', 'kid', 'middle', 'adult', 'expert'].map(waits), [[3, 3], [3, 3], [3, 0], [3, 0], [0, 0]]);
});

test('a miss is the piece he set off for, soon after: a harm, a put-back, a fall under where he meant to land; never a landing, nor a harm long after', () => {
  const after = (go: (e: TimingEye) => void) => { const e = new TimingEye('kid', 1); e.frame(0, { x: 0, y: 0, grounded: true }, 0); e.went('a'); go(e); return e.missesAt('a'); };
  const at = (x: number, y: number, grounded = true) => ({ x, y, grounded });
  assert.equal(after((e) => e.frame(1, at(60, 0), 1)), 1, 'a harm');
  assert.equal(after((e) => { e.frame(1, at(60, 20, false), 0); e.frame(1.03, at(-200, 0), 0); }), 1, 'a put-back');
  assert.equal(after((e) => { e.frame(1, at(40, 60, false), 0); e.frame(1.2, at(60, 130), 0); }), 1, 'down on the low road');
  assert.equal(after((e) => { e.frame(0.5, at(60, -40, false), 0); e.frame(0.8, at(90, 30), 0); e.frame(6, at(95, 30), 1); }), 0, 'landed, and hurt by something else later');
  // (from a liana high up to a leaf 150 px lower: down on it; dropped by it as it folds; or on along the road and down a step of its own)
  const leaf = (then: Array<[number, number, number, boolean]>) => { const e = new TimingEye('kid', 1); e.frame(0, at(0, 0, false), 0); e.went('a', 150); let was = [0, 0, 0]; for (const [t, x, y, g] of then) { for (let k = 1; k <= 9; k++) e.frame(was[0] + ((t - was[0]) * k) / 9, at(was[1] + ((x - was[1]) * k) / 9, was[2] + ((y - was[2]) * k) / 9, g && (k === 9 || was[2] === y)), 0); was = [t, x, y]; } return e.missesAt('a'); };
  assert.equal(leaf([[0.5, 60, 90, false], [0.8, 90, 150, true], [1.2, 92, 150, true]]), 0, 'landed on it');
  assert.equal(leaf([[0.5, 60, 90, false], [0.8, 90, 150, true], [1.4, 95, 200, false], [1.7, 100, 260, true]]), 1, 'the leaf let him down');
  assert.equal(leaf([[0.5, 60, 90, false], [0.8, 90, 150, true], [1.1, 180, 150, true], [1.4, 260, 200, false], [1.7, 340, 260, true]]), 0, 'on his way');
  assert.equal(leaf([[0.5, 60, 100, false], [0.9, 100, 190, false], [1.2, 120, 260, true]]), 1, 'past it, on the floor under it');
});

test('only World 5\'s own levels have it: its toys and every other stage keep the exact clock', () => {
  const eye = (id: string, worldIndex: number) => eyeOf({ seed: 1, who: { name: 'KID' }, harms: [], sim: { t: 0, p: { x: 0, y: 0, grounded: true }, stage: { config: { id, worldIndex } } } });
  assert.deepEqual([eye('5-4', 5), eye('5-70', 5), eye('4-7', 4), eye('1-1', 1)].map((e) => !!e), [true, false, false, false]);
});
