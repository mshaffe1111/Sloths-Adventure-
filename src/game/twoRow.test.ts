/**
 * TWO ON ONE LEDGE (ENG-48A P4; direct/twoHarness.ts, toy 4-63; World 4's mix, 4-8 floor IV): a guard and a gatekeeper lookout on one floor,
 * laid by the same rows (cliffKeep.ts) and held by the same checks; the gust for the guard, then the fruit for the lookout, in the floor's
 * order. On the real engine: both settings (Easy lays one gatekeeper, the lookout: "one gatekeeper per floor where there are two").
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { CAP } from './capuchin.ts';
import { threadFixtureLevel, buildThreadFixtureStage } from './threadFixtureStage.ts';
import { validateStage } from './levelCheck.ts';
import { TWO_ROW, TWO_TOY, twoToyLayout } from './direct/twoHarness.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { setDifficulty } from './difficulty.ts';

const T = TWO_ROW;
type W4 = Record<string, any>;
function play<R>(setting: 'normal' | 'easy', fn: (sim: RealPlay) => R): R {
  setDifficulty(setting);
  DIRECT_LEVELS[TWO_TOY] = { id: TWO_TOY, layouts: [{ normal: twoToyLayout('normal'), easy: twoToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(TWO_TOY), () => fn(new RealPlay(TWO_TOY, 1)));
  } finally {
    delete DIRECT_LEVELS[TWO_TOY];
    setDifficulty('normal');
  }
}

test('Normal lays a guard and a gatekeeper on one floor, the tree between them; Easy lays the gatekeeper only; the level check passes both', () => {
  for (const setting of ['normal', 'easy'] as const) play(setting, () => {
    const st = buildThreadFixtureStage(threadFixtureLevel(TWO_TOY), setting) as unknown as { proto: { w4: W4 } };
    const jobs = (st.proto.w4?.monkeys ?? []).map((m: W4) => m.job);
    assert.deepEqual(jobs, setting === 'easy' ? ['lookout'] : ['guard', 'lookout'], setting);
    assert.ok((st.proto.w4.monkeys as W4[]).every((m) => m.collar && m.y === T.floor), `${setting}: all collared, on the one floor`);
    const v = validateStage(st as never);
    assert.ok(v.ok, `${setting}: ${v.errors.join('; ')}`);
  });
});

test('played in the floor\'s order: the gust knocks the guard, he passes it, knocks the fruit down outside the lookout\'s watch, and slips up the stair while it eats (both settings)', () => {
  for (const setting of ['normal', 'easy'] as const) play(setting, (sim) => {
    const ms = sim.w4!.w4.monkeys as W4[];
    const gi = ms.findIndex((m) => m.job === 'guard'), li = ms.findIndex((m) => m.job === 'lookout');
    if (gi >= 0) {
      // (the gust first: he waits back from its beat till it is knocked over, then goes)
      sim.stand(T.beat[0] - 90, T.floor);
      for (let f = 0; f < 30 * 12 && sim.w4!.monkeys[gi].mode !== 'blown'; f++) sim.frame();
      assert.equal(sim.w4!.monkeys[gi].mode, 'blown', `${setting}: the gust never knocked the guard`);
      for (let f = 0; f < 30 * 3 && sim.p.x < T.tree - 40; f++) sim.frame({ right: true });
      assert.ok(sim.p.x >= T.tree - 60, `${setting}: not past the guard (x ${Math.round(sim.p.x)})`);
    } else sim.stand(T.tree - 60, T.floor);
    // (then the fruit, from outside the lookout's watch, facing the tree)
    sim.stand(T.tree - 40, T.floor);
    sim.frame({ right: true });
    sim.stand(T.tree - 40, T.floor);
    assert.ok(sim.p.x < T.watch[0], 'outside its watch');
    for (let f = 0; f < 30 && sim.w4!.monkeys[li].mode !== 'lured'; f++) sim.frame(f % 12 === 0 ? { punch: true } : {});
    for (let f = 0; f < 90 && sim.w4!.monkeys[li].mode !== 'eat'; f++) sim.frame();
    assert.equal(sim.w4!.monkeys[li].mode, 'eat', `${setting}: the lookout did not go to eat`);
    for (let f = 0; f < 30 * CAP.eat && sim.p.x < T.climb - 4; f++) sim.frame({ right: true });
    for (let f = 0; f < 30 * 4 && sim.p.y > T.ledge + 2; f++) sim.frame({ up: true });
    for (let f = 0; f < 45 && !(sim.p.grounded && sim.p.x > T.ledge0 + 40); f++) sim.frame({ right: true });
    assert.ok(sim.p.grounded && Math.abs(sim.p.y - T.ledge) < 2, `${setting}: not up on the ledge (x ${Math.round(sim.p.x)} y ${Math.round(sim.p.y)})`);
  });
});
