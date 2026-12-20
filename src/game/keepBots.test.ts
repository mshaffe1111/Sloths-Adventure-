/**
 * THE BOTS ON 4-8'S CAPUCHINS (ENG-48A; tools/inspect/toys48.ts, firsttimer.ts KEEP_SKILL): the real first-timers and tier bots (castBots
 * castRun) in the real engine, both settings, both shapes of the phone:
 *   - the collared lookout (4-60): every bot knocks its fruit down and slips up the stair while it eats, no rescue; with KEEP_SKILL.fruit
 *     planted off, the bots never get past it (RED);
 *   - the horn lookout (4-64): with KEEP_SKILL.hide he goes veil to veil while it looks away and is never seen (its horn never blows);
 *     planted off, he walks on in its sight and it blows (RED);
 *   - the guard at the stair-head (4-61, the wind either way): every bot gets by it when a gust knocks it over, no rescue (no skill of its
 *     own: pushing on into it, he is let by when the wind knocks it down).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { castRun, CAST_BOTS } from '../../tools/inspect/castBots.ts';
import { FirstTimerRun, FT_MIDDLE, KEEP_SKILL, freshPhone, rng } from '../../tools/inspect/firsttimer.ts';
import { TOYS_48 } from '../../tools/inspect/toys48.ts';
import { withFixtureConfig } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';

const on = <R>(id: string, lay: (typeof TOYS_48)[number][2], f: () => R): R => {
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(id), f); } finally { delete DIRECT_LEVELS[id]; }
};

test('every bot passes each of 4-8\'s capuchin toys on its own feet, no rescue: both settings, sideways and upright (seed 1)', () => {
  for (const [id, label, lay] of TOYS_48) on(id, lay, () => {
    for (const bot of Object.keys(CAST_BOTS)) for (const setting of ['normal', 'easy'] as const) for (const upright of [false, true]) {
      if (!CAST_BOTS[bot][setting]) continue;
      const r = castRun(bot, setting, id, 1, 'fake', upright);
      assert.ok(r.pass, `${label} ${bot} ${setting} ${upright ? 'upright' : 'sideways'}: ${r.end}, ${r.rescues} rescues, stuck ${JSON.stringify(r.stuck)}`);
    }
  });
});

test('KEEP_SKILL.fruit planted off: the bots never get past the collared lookout (RED)', () => {
  const [id, , lay] = TOYS_48.find((t) => t[1] === 'lookout')!;
  KEEP_SKILL.fruit = false;
  try {
    on(id, lay, () => {
      for (const [bot, setting] of [['middle', 'normal'], ['kid', 'easy']] as const) {
        const r = castRun(bot, setting, id, 1);
        assert.ok(!r.pass, `${bot} ${setting}: passed with the fruit skill off (${r.end}, ${r.rescues} rescues)`);
      }
    });
  } finally {
    KEEP_SKILL.fruit = true;
  }
});

test('KEEP_SKILL.hide: the middle bot crosses the horn lookout\'s floor never seen (its horn never blows); planted off, it is seen and the horn blows (RED)', () => {
  const [id, , lay] = TOYS_48.find((t) => t[1] === 'horn lookout')!;
  on(id, lay, () => {
    const blows = (skill: boolean) => {
      KEEP_SKILL.hide = skill;
      try {
        freshPhone('normal');
        const mr = Math.random;
        Math.random = rng(1 * 104729);
        try {
          const run = new FirstTimerRun(id, 1, FT_MIDDLE, { cap: 120, dotSetting: true });
          run.play();
          return { end: run.end, blows: (run.sim.w4 as unknown as { hornBlows: number }).hornBlows };
        } finally {
          Math.random = mr;
        }
      } finally {
        KEEP_SKILL.hide = true;
      }
    };
    const on_ = blows(true), off = blows(false);
    assert.ok(on_.end === 'shrine' && on_.blows === 0, `with the skill: ${on_.end}, the horn blew ${on_.blows} times`);
    assert.ok(off.blows >= 1, `with the skill off it was never seen (${off.blows})`);
  });
});
