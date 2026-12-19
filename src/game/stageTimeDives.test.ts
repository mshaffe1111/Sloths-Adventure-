/**
 * THE TIME MODEL COUNTS HIS WAIT FOR HER TO COME ROUND (ENG-46E; stageQuality read 4-6 at typical 119 s, floor 125, while castBots
 * measured a kid at 135.7 s and the kid stood 37.6 s at the lips of the seven rides on her cycle). At a ride on a cycle he arrives at no
 * particular point of it and waits, on average, for its next usable blow (diveTime.ts diveWaitSeconds), on top of the ride's rise
 * (diveSeconds), in the one place every time model reads her dives (stageTime.ts playedDiveSeconds). Proven on the wake toy 4-91
 * (direct/diveHarness.ts: one ride on her cycle) against the row's own numbers, and on the rule itself.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { DIVE_TOYS, DIVE_WAKE_TOY } from './direct/diveHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { MODEL_FAST, MODEL_TYPICAL, modelStage, playedRoute, walkSpeed } from './stageTime.ts';
import { diveSeconds, diveWaitSeconds, isRide, rideRise } from './diveTime.ts';
import { GLIDE } from './glide.ts';
import type { DiveRow } from './dive.ts';
import type { GeneratedStage } from './stageGenerator.ts';

const near = (a: number, b: number, what: string, eps = 0.02) => assert.ok(Math.abs(a - b) < eps, `${what}: ${a} vs ${b}`);

function wakeToy(): GeneratedStage {
  const lay = DIVE_TOYS.find(([t]) => t === DIVE_WAKE_TOY)![1];
  DIRECT_LEVELS[DIVE_WAKE_TOY] = { id: DIVE_WAKE_TOY, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(DIVE_WAKE_TOY), () => new RealPlay(DIVE_WAKE_TOY, 1).stage);
  } finally {
    delete DIRECT_LEVELS[DIVE_WAKE_TOY];
  }
}

/** the mean wait for one dive's usable blow from an arrival anywhere in its cycle, by hand: its window w = wake.time - rise each period
 *  T, so the gap T - w is waited half of on average, (T - w)^2 / 2T (not the function under test) */
const byHand = (d: DiveRow) => {
  const w = d.wake.time - (d.wake.bottom - d.wake.top) / GLIDE.liftMax;
  return (d.period - w) ** 2 / (2 * d.period);
};

test("4-91 (one ride on her cycle): the time model reads his mean wait for a usable blow on top of the ride's rise, the typical and the quick player alike", () => {
  const st = wakeToy();
  const dives = st.dives ?? [];
  assert.equal(dives.filter(isRide).length, 1, 'one ride');
  assert.ok(!dives[0].once && dives[0].period > 0, 'on her cycle');
  assert.ok(playedRoute(st, MODEL_TYPICAL), 'timed by its route');
  const wait = byHand(dives[0]);
  assert.ok(wait > 2, `a wait worth counting (${wait.toFixed(2)} s)`);
  for (const P of [MODEL_TYPICAL, MODEL_FAST]) {
    // (the played climb's special is her dives alone: the rise, diveSeconds, and now the wait)
    near(modelStage(st, P).special - diveSeconds(dives, walkSpeed(P)), wait, `${P.name}: the wait over the rise`);
  }
});

const row = (x0: number, o: Partial<DiveRow> = {}, h = 600): DiveRow => ({
  from: { x: x0 + 100, y: 3000 }, to: { x: x0 + 100, y: 4000 }, width: 110, period: 9, offset: 2, tell: 1.6, dive: 1,
  wake: { x0, x1: x0 + 200, top: 4000 - h, bottom: 4000, time: 3.8 }, ...o,
});

test('the wait: one per column, either dive over a twist will do, never for a great dive or a wake that is no ride', () => {
  near(diveWaitSeconds([row(1000)]), byHand(row(1000)), 'one ride');
  near(diveWaitSeconds([row(1000), row(3000, { period: 12 })]), byHand(row(1000)) + byHand(row(3000, { period: 12 })), 'two columns, each');
  // (two dives over one column, half a cycle apart: a usable blow comes twice as often, so the wait is shorter than either's alone)
  const twist = diveWaitSeconds([row(1000), row(1000, { offset: 6.5 })]);
  assert.ok(twist < byHand(row(1000)) - 1, `the twist waits less (${twist.toFixed(2)} s) than one dive (${byHand(row(1000)).toFixed(2)} s)`);
  near(diveWaitSeconds([row(1000, { once: { at: 800, above: 3000, spire: { x: 0, y: 0 } }, period: 0 })]), 0, 'a great dive: diveSeconds counts it');
  near(diveWaitSeconds([row(1000, {}, 100)]), 0, 'a wake no higher than a jump is no ride');
  assert.ok(rideRise(row(1000)) < row(1000).wake.time, 'the toy row can carry him');
  near(diveWaitSeconds([]), 0, 'none');
});
