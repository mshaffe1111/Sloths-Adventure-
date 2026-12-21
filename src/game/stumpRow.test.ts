/**
 * THE BOTS AT THE STUMPS (ENG-W5A; tools/inspect/firsttimer.ts STILL_SKILL, which reads World 5's find stumps as it reads World 4's
 * patience spots: w5Play.ts stumpView; the stump toy direct/stumpHarness.ts, 5-82): every bot (the first-timer kid and adult, the child,
 * middle and expert tiers), both settings, stands by each stump on its way until its petal pops out, picks it, and reaches the shrine
 * unrescued, never sat on the soft bed. The level check passes the toy. Planted: STILL_SKILL.wait off, no stump gives up its petal: RED.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect } from './direct/lay.ts';
import { withFixtureConfig, type RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { validateStage } from './levelCheck.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { STUMP_TOY, stumpToyLayout } from './direct/stumpHarness.ts';
import type { W5Extras } from './w5Kit.ts';

const { castRun, CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const { STILL_SKILL, firstTimer } = await import('../../tools/inspect/firsttimer.ts');

function onToy<X>(fn: () => X): X {
  DIRECT_LEVELS[STUMP_TOY] = { id: STUMP_TOY, layouts: [{ normal: stumpToyLayout('normal'), easy: stumpToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(STUMP_TOY), fn);
  } finally {
    delete DIRECT_LEVELS[STUMP_TOY];
    setDifficulty('normal');
  }
}

/** one bot's run: the stump petals it picked, the times it sat, and castRun's verdict */
function watched(bot: string, s: 'normal' | 'easy', seed = 1) {
  setDifficulty(s);
  let got = 0, sits = 0, was = false;
  firstTimer(STUMP_TOY, seed, CAST_BOTS[bot][s]!, { cap: 1200, dotSetting: true, onFrame: (sim: RealPlay) => {
    const ids = ((sim.stage as unknown as { proto: { w5: W5Extras } }).proto.w5.stumps ?? []).map((q) => q.petalId);
    got = sim.collectibles.filter((c) => ids.includes(c.id) && c.collected).length;
    const h = !!(sim.e as unknown as { w5: { held: boolean } }).w5?.held;
    if (h && !was) sits++;
    was = h;
  } });
  return { r: castRun(bot, s, STUMP_TOY, seed), got, sits };
}

test('the level check passes the stump toy, both settings', () => {
  for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const v = validateStage(layDirect(threadFixtureLevel(STUMP_TOY), stumpToyLayout(s), s));
    assert.ok(v.ok, `${s}: ${v.errors.join('; ')}`);
  }
  setDifficulty('normal');
});

for (const bot of Object.keys(CAST_BOTS)) {
  for (const s of Object.keys(CAST_BOTS[bot]) as Array<'normal' | 'easy'>) {
    test(`${bot} ${s}: stands by each stump till its petal pops out, picks all three, and on to the shrine unrescued`, (t) => {
      onToy(() => {
        const { r, got, sits } = watched(bot, s);
        t.diagnostic(`${bot} ${s}: ${r.end} in ${r.time.toFixed(1)} s, rescues ${r.rescues}, stump petals ${got}/3, sits ${sits}`);
        assert.equal(r.end, 'shrine');
        assert.ok(r.pass && r.rescues === 0, `rescues ${r.rescues}`);
        assert.equal(got, 3, 'all three stump petals');
        assert.equal(sits, 0, 'never sat on the soft bed');
      });
    });
  }
}

test('planted: STILL_SKILL.wait off, the kid walks past every stump and no petal comes out (RED); the shrine is still his', () => {
  onToy(() => {
    STILL_SKILL.wait = false;
    try {
      const { r, got } = watched('kid', 'normal');
      assert.equal(got, 0, 'no stump petal without standing still');
      assert.equal(r.end, 'shrine', 'a player who never stands still loses nothing he needs');
    } finally {
      STILL_SKILL.wait = true;
    }
  });
});
