/**
 * THE TIME MODEL COUNTS HIS WAIT AT THE PATIENCE SPOTS (ENG-R5; REL-44's trial red: stageQuality read 4-3 at typical 123 s, floor 125,
 * while castBots measured a kid at 143.5 s). stageTime.ts modelStage counted no patience wait: each spot he must grow on his way costs
 * PATIENCE.settle + its fill (+ a lifting bud's rise at PATIENCE.lift), patience.ts's own numbers (stageTime.ts patienceSeconds). Proven
 * on 4-3 (a stage timed by its route: one frond spot fewer, its bridge left, reads exactly that frond's wait less), on the frond toy 4-34
 * (direct/frondHarness.ts: one frond, a stage the check's graph does not cross, so timed by the chain model) and on the rule itself.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { FROND_ROW, FROND_TOY, frondToyLayout, frondToyPatience } from './direct/frondHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { MODEL_FAST, MODEL_TYPICAL, modelStage, patienceOnWay, patienceSeconds, playedOnly, playedRoute } from './stageTime.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage } from './stageGenerator.ts';
import { PATIENCE, type PatienceSpot } from './patience.ts';
import type { GeneratedStage } from './stageGenerator.ts';

const near = (a: number, b: number, what: string) => assert.ok(Math.abs(a - b) < 1e-9, `${what}: ${a} vs ${b}`);
type W4 = { proto: { w4: { patience: PatienceSpot[] } } };

function frondToy(): GeneratedStage {
  DIRECT_LEVELS[FROND_TOY] = { id: FROND_TOY, layouts: [{ normal: frondToyLayout('normal'), easy: frondToyLayout('easy') }], patience: frondToyPatience };
  try {
    return withFixtureConfig(threadFixtureLevel(FROND_TOY), () => new RealPlay(FROND_TOY, 1).stage);
  } finally {
    delete DIRECT_LEVELS[FROND_TOY];
  }
}
/** the same stage with its patience spots taken out (the frond's bridge stays) */
const without = (st: GeneratedStage): GeneratedStage => {
  const p = (st as unknown as W4).proto;
  return { ...st, proto: { ...p, w4: { ...p.w4, patience: [] } } } as unknown as GeneratedStage;
};

test("4-3, timed by its route: the same stage with one frond spot fewer (its bridge left) reads exactly that frond's settle + fill less", () => {
  const st = generateStage(generateAllLevels().find((l) => l.id === '4-3')!);
  assert.ok(playedOnly(st), '4-3 is timed by the route it is played on');
  const spots = (st as unknown as W4).proto.w4.patience;
  const r = playedRoute(st, MODEL_TYPICAL);
  const i = spots.findIndex((s) => s.kind === 'frond' && s.platformId !== undefined && !!r?.through.has(s.platformId));
  assert.ok(i >= 0, "a frond whose bridge the route crosses");
  const p = (st as unknown as W4).proto;
  const less = { ...st, proto: { ...p, w4: { ...p.w4, patience: spots.filter((_, j) => j !== i) } } } as unknown as GeneratedStage;
  // (patience.ts's own numbers, not the function under test)
  const wait = PATIENCE.settle + spots[i].fill;
  for (const P of [MODEL_TYPICAL, MODEL_FAST]) near(modelStage(st, P).total - modelStage(less, P).total, wait, `${P.name}: the frond's wait`);
});

test("4-34 (one frond; no route through the check's graph, so the chain model): it reads its settle + fill more than without it", () => {
  const st = frondToy();
  const spots = (st as unknown as W4).proto.w4.patience;
  assert.equal(spots.length, 1, 'one spot');
  assert.equal(playedRoute(st, MODEL_TYPICAL), null, 'no route: the chain model times it');
  // (patience.ts's own numbers: 0.35 s to settle, the toy's 4 s fill)
  const wait = PATIENCE.settle + FROND_ROW.fill;
  for (const P of [MODEL_TYPICAL, MODEL_FAST]) {
    near(modelStage(st, P).total - modelStage(without(st), P).total, wait, `${P.name}: the frond's wait`);
  }
});

test('a spot is on his way only when the route stands on what it makes; a lifting bud adds its rise at the lift speed; a great bud always', () => {
  const frond: PatienceSpot = { kind: 'frond', x0: 0, x1: 10, y: 0, fill: 4, platformId: 7 };
  const mist: PatienceSpot = { kind: 'mist', x0: 0, x1: 10, y: 0, fill: 3.5, hides: [8, 9] };
  const lift: PatienceSpot = { kind: 'bud', x0: 0, x1: 10, y: 0, fill: 3.5, platformId: 10, rise: 260 };
  const opens: PatienceSpot = { kind: 'bud', x0: 0, x1: 10, y: 0, fill: 3.5, platformId: 11 };
  const great: PatienceSpot = { kind: 'bud', x0: 0, x1: 10, y: 0, fill: 4, platformId: 12, exit: true };
  const on = new Set([7, 9, 10, 11]);
  assert.deepEqual([frond, mist, lift, opens, great].map((s) => patienceOnWay(s, on)), [true, true, true, false, true]);
  assert.deepEqual([frond, mist, lift, opens, great].map((s) => patienceOnWay(s, new Set())), [false, false, false, false, true], 'off the route: only the great bud');
  assert.deepEqual([frond, mist, lift, opens, great].map((s) => patienceOnWay(s)), [true, true, true, false, true], 'no route: every spot that does its work');
  const st = { proto: { w4: { patience: [frond, mist, lift, opens, great] } } } as unknown as GeneratedStage;
  near(patienceSeconds(st, on), 4 * PATIENCE.settle + 4 + 3.5 + 3.5 + 260 / PATIENCE.lift + 4, 'the four on his way');
  near(patienceSeconds({ proto: {} } as unknown as GeneratedStage), 0, 'none');
});
