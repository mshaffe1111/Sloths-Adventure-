/**
 * THE TIME MODELS READ A GIANT'S PACE (ENG-33F; gaitTime.ts): behind a walking giant no player is past its stretch before its script
 * lets him by, so over each giant's stretch the stage's time model (stageTime.ts modelStage, every player) and the roll guard's quick
 * route (tools/inspect/eraRoll.ts) take the longer of their own time there and the giant's. On the giant's two toy rows
 * (direct/gaitHarness.ts): the giant's own time read off its script; both models carrying exactly that floor, stretch by stretch; a
 * stage with no giant unchanged to the bit; and neither model claiming more than the bots measure in the real engine.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GAIT_LEVEL, GAIT_TOY, REST_LEVEL, gaitCfg } from './direct/gaitHarness.ts';
import { withGaitToy } from './direct/gaitPlayHarness.ts';
import { layDirect, type DirectLevel } from './direct/lay.ts';
import { GAIT_REST, along, stretchLen, type GaitDef } from './gait.ts';
import { gaitFloor, gaitSeconds } from './gaitTime.ts';
import { MODELS, MODEL_FAST, modelStage, walkSpeed } from './stageTime.ts';
import { buildRoll, guardRoll, pickRoute } from '../../tools/inspect/eraRoll.ts';
import { firstTimer, FT_ADULT, FT_EXPERT } from '../../tools/inspect/firsttimer.ts';
import type { GaitPiece } from './pieces/gaitPiece.ts';
import type { RealPlay } from './realPlay.ts';

const ROWS = [['the first toy row', GAIT_LEVEL], ['the rest-and-wake row', REST_LEVEL]] as const;
const laid = (level: DirectLevel) => layDirect(gaitCfg, level.layouts[0].normal);
const near = (a: number, b: number, tol = 0.07) => Math.abs(a - b) <= tol;

test('gaitSeconds is read off the script: a closing is its walk in, his hold, its sniff and its steps to the wall; one that walks toward him holds him by no pace; one he follows holds him until its hindmost foot is past his stretch; a body that slept gets up first', () => {
  const [walker, coming, closer] = laid(GAIT_LEVEL).gaits!;
  // (the closing: 2 steps in, the hold, the sniff, 4 steps to the wall. Normal 2 x 0.8 + 6 + 1.6 + 4 x 0.8; Easy 2 x 0.9 + 4 + 1.6 + 4 x 0.9)
  assert.ok(near(gaitSeconds([closer], closer), 12.4), `the closing, Normal: ${gaitSeconds([closer], closer).toFixed(2)} s`);
  assert.ok(near(gaitSeconds([closer], closer, true), 11.0), `the closing, Easy: ${gaitSeconds([closer], closer, true).toFixed(2)} s`);
  assert.equal(gaitSeconds([coming], coming), 0, 'one that walks toward him: he passes under it at his own pace');
  // (the rest row's first stretch: its hindmost foot stands 588 px behind its lead (2 strides and its 5-stride set-back), so it is past
  //  the stretch's end (x 2440) once its lead is at 3028: 20 strides from 1400. 20 x 0.8 s, and the stops its script takes on the way:
  //  2.4, 1.4, 3.0, the half-step 0.8 and its 1.8, 2.4, 1.4)
  const rest = laid(REST_LEVEL).gaits!;
  assert.ok(near(gaitSeconds(rest, rest[0]), 20 * 0.8 + 2.4 + 1.4 + 3.0 + 0.8 + 1.8 + 2.4 + 1.4), `the first stretch he follows: ${gaitSeconds(rest, rest[0]).toFixed(2)} s`);
  // (its second stretch starts with the body getting up: the same stretch after one that does not sleep is that much less)
  const awake = [{ ...rest[0], sleeps: undefined }, rest[1]] as GaitDef[];
  assert.ok(near(gaitSeconds(rest, rest[1]) - gaitSeconds(awake, awake[1]), GAIT_REST.rise, 1e-6), 'a body that slept gets up first: 1.4 s');
  // (a path that ends before its hindmost foot can pass his stretch's end: it walks its path and marks time, and the floor is its walk)
  const short = { ...walker, far: 4 * walker.stride };
  assert.ok(near(gaitSeconds([short], short), 4 * 0.8), `a 4-stride path: ${gaitSeconds([short], short).toFixed(2)} s, its four steps`);
  assert.equal(gaitFloor(undefined, () => 0), 0, 'no giants: nothing added');
  assert.equal(gaitFloor([], () => 0), 0);
});

for (const [name, level] of ROWS) {
  test(`modelStage on ${name}: every player's time is his walk with, over each giant's stretch, the longer of his walk there and the giant's own time; the same stage with no giant: his plain walk, to the bit`, () => {
    const st = laid(level), gaits = st.gaits!, route = st.exitTotemX - st.spawnX;
    for (const P of MODELS) {
      const v = walkSpeed(P);
      const want = route / v + gaits.reduce((n, g) => n + Math.max(0, gaitSeconds(gaits, g) - stretchLen(g) / v), 0);
      const got = modelStage(st, P);
      assert.ok(Math.abs(got.total - want) < 1e-9, `${P.name}: ${got.total.toFixed(3)} s, and the walk with each stretch's floor is ${want.toFixed(3)}`);
      assert.ok(got.total > route / v + 25, `${P.name}: the giant holds him ${(got.total - route / v).toFixed(1)} s over his plain walk`);
      assert.equal(modelStage({ ...st, gaits: undefined }, P).total, route / v, `${P.name}: no giant, the plain walk exactly`);
    }
  });

  test(`the roll guard's quick route on ${name}: its time is the route's own with, over each giant's stretch, the longer of the route's time there and the giant's`, () => {
    withGaitToy(() => {
      const st = buildRoll(gaitCfg, 1), gaits = st.gaits as GaitDef[];
      const q = pickRoute(gaitCfg.objectiveType, st).quick;
      // (the route's own time on a stretch: from its first step onto the stretch to its first step past it)
      const own = (g: GaitDef) => { const a = q.samples.find((p) => along(g, p.x) >= 0), b = q.samples.find((p) => along(g, p.x) >= stretchLen(g)); return a && b ? b.base - a.base : 0; };
      const floors = gaits.map((g) => Math.max(0, gaitSeconds(gaits, g) - own(g)));
      assert.ok(Math.abs(q.time - (q.br.total + floors.reduce((n, f) => n + f, 0))) < 1e-9, `quick ${q.time.toFixed(2)} s = the route's ${q.br.total.toFixed(2)} + the floors ${floors.map((f) => f.toFixed(1)).join(', ')}`);
      assert.ok(floors.filter((f) => f > 5).length >= 2, `two stretches or more hold the quick player (${floors.map((f) => f.toFixed(1)).join(', ')})`);
      assert.equal(guardRoll(gaitCfg, 1).quick, q.time, 'and the guard reads that time');
    }, level);
  });

  test(`never more than the bots measure, on ${name}: on every stretch the giant's own time is no more than the quickest bot took there, and the fast player's model and the quick route are no more than the quickest bot's whole run (and within a fifth of it)`, () => {
    const st = laid(level), gaits = st.gaits!;
    const runs = [FT_ADULT, FT_EXPERT].map((who) => withGaitToy(() => {
      let piece: GaitPiece | undefined;
      const inAt: number[] = [], outAt: number[] = [];
      const r = firstTimer(GAIT_TOY, 1, who, { cap: 360, onFrame(sim: RealPlay) {
        piece ??= (sim.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait');
        piece!.runs.forEach((g, i) => {
          const a = along(g.def, sim.p.x), t = sim.e.gameTime as number;
          if (a >= 0 && inAt[i] === undefined) inAt[i] = t;
          if (outAt[i] === undefined && (g.def.closing ? g.s.broke : a >= stretchLen(g.def))) outAt[i] = t;
        });
      } });
      return { end: r.end, time: r.time as number, on: gaits.map((_, i) => outAt[i] - inAt[i]) };
    }, level));
    assert.ok(runs.every((r) => r.end === 'shrine'));
    gaits.forEach((g, i) => {
      const least = Math.min(...runs.map((r) => r.on[i])), own = gaitSeconds(gaits, g);
      assert.ok(own <= least + 0.05, `giant ${g.id}: its own time ${own.toFixed(1)} s, the quickest bot was on its stretch ${least.toFixed(1)} s`);
    });
    const quickest = Math.min(...runs.map((r) => r.time));
    const fast = modelStage(st, MODEL_FAST).total, quick = withGaitToy(() => guardRoll(gaitCfg, 1).quick, level);
    assert.ok(fast <= quickest && fast >= 0.8 * quickest, `the fast player's model ${fast.toFixed(1)} s, the quickest bot ${quickest.toFixed(1)} s`);
    assert.ok(quick <= quickest && quick >= 0.8 * quickest, `the quick route ${quick.toFixed(1)} s, the quickest bot ${quickest.toFixed(1)} s`);
  });
}
