/**
 * THE BOTS' PATIENCE (ENG-43A P5; tools/inspect/firsttimer.ts STILL_SKILL; the still toy direct/stillHarness.ts, 4-32): on a row whose
 * every way on is a patience spot (a frond's bridge, a bud's lift, the mist's hidden ledges, the great bud holding the shrine), every bot
 * (the first-timer kid and adult, the child, middle and expert tiers), both settings, walks onto each spot, stands still till it is full,
 * and goes on to the shrine, unrescued. The level check passes the toy. With the skill planted off, the kid is held at the frond: RED.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect } from './direct/lay.ts';
import { withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { validateStage } from './levelCheck.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { STILL_ROW as T, STILL_TOY, stillToyLayout } from './direct/stillHarness.ts';

const { castRun, CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const { STILL_SKILL, firstTimer } = await import('../../tools/inspect/firsttimer.ts');

function onToy<X>(fn: () => X): X {
  DIRECT_LEVELS[STILL_TOY] = { id: STILL_TOY, layouts: [{ normal: stillToyLayout('normal'), easy: stillToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(STILL_TOY), fn);
  } finally {
    delete DIRECT_LEVELS[STILL_TOY];
  }
}

test('the level check passes the still toy, both settings', () => {
  for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const v = validateStage(layDirect(threadFixtureLevel(STILL_TOY), stillToyLayout(s), s));
    assert.ok(v.ok, `${s}: ${v.errors.join('; ')}`);
  }
  setDifficulty('normal');
});

for (const bot of Object.keys(CAST_BOTS)) {
  for (const s of Object.keys(CAST_BOTS[bot]) as Array<'normal' | 'easy'>) {
    test(`${bot} ${s}: onto each spot, still till it is full, and on to the shrine, unrescued`, (t) => {
      onToy(() => {
        // (castRun's own run, castBots.ts, with each spot read as he leaves the stage)
        // (the mist rises again once he moves on, so its best is kept: it settled while he stood on its spot. So is the bud's: left empty,
        // its pad settles back to its floor, the lead's ruling 12-15, so it is full while it carries him to the top)
        type Spots = { spotFull(i: number): boolean; spot(i: number): { level: number } };
        const seen: { w4: Spots | null; mist: number; bud: boolean } = { w4: null, mist: 0, bud: false };
        const run = firstTimer(STILL_TOY, 1, CAST_BOTS[bot][s]!, { cap: 1200, dotSetting: true, onFrame: (sim) => {
          const w4 = sim.w4 as unknown as Spots;
          seen.w4 = w4;
          seen.mist = Math.max(seen.mist, w4.spot(2).level);
          seen.bud ||= w4.spotFull(1);
        } });
        const r = castRun(bot, s, STILL_TOY, 1);
        const full = [0, 1, 2, 3].map((i) => (i === 2 ? seen.mist >= 1 : i === 1 ? seen.bud : seen.w4!.spotFull(i)));
        t.diagnostic(`${bot} ${s}: ${r.end} in ${r.time.toFixed(1)} s, rescues ${r.rescues}, stuck ${JSON.stringify(r.stuck.slice(0, 3))}; spots full (frond, bud, mist, great bud) ${JSON.stringify(full)}`);
        assert.equal(r.end, 'shrine', `${bot} ${s}: at the shrine (${r.end}, stuck ${JSON.stringify(r.stuck)})`);
        assert.ok(r.pass && r.rescues === 0, `${bot} ${s}: passed with no rescue (rescues ${r.rescues})`);
        assert.equal(run.end, r.end, 'the same run');
        assert.ok(full.every(Boolean), `${bot} ${s}: the frond unrolled, the bud lifted him, the mist settled, the great bud opened (${JSON.stringify(full)})`);
      });
    });
  }
}

// (and through the game's own touch layer, as the phone's thumb reaches the engine: castBots.ts --input touch, firsttimer realInput)
for (const bot of ['kid', 'middle']) {
  for (const s of ['normal', 'easy'] as const) {
    test(`${bot} ${s}, by touch: onto each spot, still till it is full, and on to the shrine, unrescued`, (t) => {
      onToy(() => {
        const r = castRun(bot, s, STILL_TOY, 1, 'touch');
        t.diagnostic(`${bot} ${s} touch: ${r.end} in ${r.time.toFixed(1)} s, rescues ${r.rescues}, stuck ${JSON.stringify(r.stuck.slice(0, 3))}`);
        assert.ok(r.end === 'shrine' && r.pass && r.rescues === 0, `${bot} ${s} touch: ${r.end}, rescues ${r.rescues}`);
      });
    });
  }
}

test('planted: the patience skill off, the kid is held at the frond\'s gap', () => {
  onToy(() => {
    STILL_SKILL.wait = false;
    try {
      const r = castRun('kid', 'normal', STILL_TOY, 1);
      assert.ok(!r.pass || r.rescues > 0, `without the skill he passed unrescued (${r.end}, ${r.time.toFixed(1)} s)`);
      assert.ok(r.stuck.some((q) => q.x < T.edge + 40) || r.rescues > 0, `held at the gap (stuck ${JSON.stringify(r.stuck.slice(0, 2))}, rescues ${r.rescues})`);
    } finally {
      STILL_SKILL.wait = true;
    }
  });
});
