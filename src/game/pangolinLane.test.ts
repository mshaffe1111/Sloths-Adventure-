// 3-9's pangolin mum (ENG-39B B1; predators/world3.ts PANGOLIN_MUM, predators/core.ts sparedPass + PredatorDef.lane): she rolls her lane
// END TO END whichever side he is on; laid free, her first roll is slow and harmless; every roll after hurts and a plain jump clears it.
// World 6's tayra (a charger never laid free) is unchanged. Then the real engine on the lane toy (direct/pangolinHarness.ts, 3-79).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FREE_RUN, checkPredator, hurt, newPredator, sparedPass, speedOf, stepPredator } from './predators/core.ts';
import { DT, post, prey, run } from './predators/fixtures.ts';
import { PANGOLIN_MUM } from './predators/world3.ts';
import { TAYRA } from './predators/world6.ts';
import { castDef } from './predators/registry.ts';
import { setDifficulty } from './difficulty.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { PANGOLIN_ROW, PANGOLIN_TOY, pangolinToyLayout } from './direct/pangolinHarness.ts';

const lane = { x: 1100, y: 580, minX: 1000, maxX: 2200, facing: 1 as const };

test('the pangolin mum is a fair World 3 kind: a lane roller (a charger aiming ahead), her ball low enough to jump', () => {
  assert.deepEqual(checkPredator(PANGOLIN_MUM), []);
  assert.deepEqual(Object.keys(PANGOLIN_MUM.beatenBy), ['want'], 'nothing beats her: only her want calms her');
  assert.equal(castDef('pangolinMum', 3)?.kind, 'pangolinMum');
  assert.equal(PANGOLIN_MUM.habit, 'charge');
  assert.ok(PANGOLIN_MUM.lane);
  // (her act's box is the ball: at most a third of Pokey's 89 px, so a plain jump clears it)
  assert.ok(PANGOLIN_MUM.act.tall <= 30, `her ball ${PANGOLIN_MUM.act.tall} px tall`);
  assert.ok(checkPredator({ ...PANGOLIN_MUM, habit: 'stalk', speed: { rest: 0, hunt: 50 } }).some((l) => l.includes('lane roller')));
});

for (const easy of [false, true]) {
  test(`laid free, her first roll is slow and harmless; she rolls end to end whichever side he is on; the second roll hurts (${easy ? 'Easy' : 'Normal'})`, () => {
    const s = newPredator(PANGOLIN_MUM, { ...lane, free: true });
    // (he stands to her LEFT, behind her: a charger would turn at him; she rolls to her lane's far end all the same)
    const him = prey({ x: 900, y: 580 });
    let firstAct = -1, xs: number[] = [], spared = true, hurtFirst = false;
    for (let i = 0; i < Math.round(20 / DT); i++) {
      stepPredator(PANGOLIN_MUM, s, { t: i * DT, dt: DT, hero: him, easy });
      if (s.phase === 'act' && s.passes === 0) {
        if (firstAct < 0) firstAct = i;
        xs.push(s.x);
        spared &&= sparedPass(PANGOLIN_MUM, s, easy);
        // (castPlay.ts reads sparedPass before it takes the box: a spared roll has none that hurts)
        if (!sparedPass(PANGOLIN_MUM, s, easy) && hurt(PANGOLIN_MUM, s)) hurtFirst = true;
      }
      if (s.passes === 1 && s.phase === 'recover') break;
    }
    assert.ok(firstAct >= 0, 'she rolled');
    assert.ok(spared && !hurtFirst, 'the first roll is spared');
    assert.equal(s.x, lane.maxX, 'away from him, to the far end of her lane');
    const v = (xs[xs.length - 1] - xs[0]) / ((xs.length - 1) * DT);
    const want = PANGOLIN_MUM.act.speed * speedOf(PANGOLIN_MUM, easy) * FREE_RUN;
    assert.ok(Math.abs(v - want) < 2, `first roll ${v.toFixed(1)} px/s, slow (${want})`);
    // (winded at the far end, she rolls back the other way, and that roll hurts)
    let i = 0;
    for (; i < Math.round(10 / DT) && !(s.phase === 'act' && s.passes === 1); i++) stepPredator(PANGOLIN_MUM, s, { t: 20 + i * DT, dt: DT, hero: him, easy });
    assert.equal(s.phase, 'act', 'she rolls again');
    assert.equal(s.facing, -1, 'back the other way');
    assert.ok(!sparedPass(PANGOLIN_MUM, s, easy) && hurt(PANGOLIN_MUM, s), 'only the first is free');
  });
}

test('a charger NOT laid free (World 6\'s tayra) is unchanged: its first charge hurts on both settings, at full speed, at him', () => {
  for (const easy of [false, true]) {
    const s = newPredator(TAYRA, { x: 500, y: 300, minX: 300, maxX: 900, facing: 1 });
    const him = prey({ x: 380, y: 300 });
    let i = 0;
    for (; i < Math.round(5 / DT) && s.phase !== 'act'; i++) stepPredator(TAYRA, s, { t: i * DT, dt: DT, hero: him, easy });
    assert.equal(s.phase, 'act');
    assert.equal(sparedPass(TAYRA, s, easy), false, 'its first charge hurts');
    assert.equal(s.facing, -1, 'it turned at him');
    const x0 = s.x;
    stepPredator(TAYRA, s, { t: i * DT, dt: DT, hero: him, easy });
    assert.ok(Math.abs((x0 - s.x) / DT - TAYRA.act.speed * speedOf(TAYRA, easy)) < 1, 'at full speed');
  }
});

for (const setting of ['normal', 'easy'] as const) {
  test(`the lane toy in the real engine (${setting}): a sloth standing in her lane is not hurt by the free roll, and is by the next`, () => {
    setDifficulty(setting);
    DIRECT_LEVELS[PANGOLIN_TOY] = { id: PANGOLIN_TOY, layouts: [{ normal: pangolinToyLayout('normal'), easy: pangolinToyLayout('easy') }] };
    const r = withFixtureConfig(threadFixtureLevel(PANGOLIN_TOY), () => new RealPlay(PANGOLIN_TOY, 1));
    (r as unknown as { safe: boolean }).safe = false;
    const e = r.e as unknown as { player: { x: number; hp: number; invincibleTimer: number }; cast: { members: Array<{ s: { passes: number } }> } };
    e.player.invincibleTimer = 0;
    const m = e.cast.members[0];
    const stand = PANGOLIN_ROW.lane[0] + 500;
    let hitFree = false, hitLater = false, hp = e.player.hp;
    for (let i = 0; i < 40 * 30 && !hitLater; i++) {
      r.frame(e.player.x < stand ? { right: true } : {});
      if (e.player.hp < hp) (m.s.passes === 0 ? (hitFree = true) : (hitLater = true));
      hp = e.player.hp;
    }
    assert.equal(hitFree, false, 'the free roll passed through him');
    assert.equal(hitLater, true, 'a later roll hit him standing in her lane');
  });
}
