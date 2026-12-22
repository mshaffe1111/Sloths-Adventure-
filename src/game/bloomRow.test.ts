/**
 * THE BOTS AND A BOUNCE BLOOM OVER WATER (ENG-W5B job 6; tools/inspect/firsttimer.ts BLOOM_SKILL; the pond toy direct/rowsHarness.ts, 5-88:
 * a pond (a gap over the stage's water) with a bounce bloom in it, lay.ts Beat.blooms). Every bot (the first-timer kid and adult, the
 * child, middle and expert tiers), both settings, seeds 1 and 2, runs to the lip, hops onto the cap, is thrown and lands the far bank: no
 * life lost, no rescue. (The bar runs seeds 1-12: tools/engine/w5btoybar.ts 5-88 1-12.)
 * Planted: BLOOM_SKILL.cross off, the bots fall in (lives lost or a rescue): RED.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { POND_TOY, pondToyLayout, POOL_TOY, poolToyLayout } from './direct/rowsHarness.ts';

const { castRun, CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const { BLOOM_SKILL, firstTimer } = await import('../../tools/inspect/firsttimer.ts');

function onToy<X>(fn: () => X): X {
  DIRECT_LEVELS[POND_TOY] = { id: POND_TOY, layouts: [{ normal: pondToyLayout('normal'), easy: pondToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(POND_TOY), fn);
  } finally {
    delete DIRECT_LEVELS[POND_TOY];
    setDifficulty('normal');
  }
}

test('every bot crosses the teaching pool (5-89) dry too, seed 1', () => {
  DIRECT_LEVELS[POOL_TOY] = { id: POOL_TOY, layouts: [{ normal: poolToyLayout('normal'), easy: poolToyLayout('easy') }] };
  try {
    withFixtureConfig(threadFixtureLevel(POOL_TOY), () => {
      for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Array<'normal' | 'easy'>) {
        setDifficulty(s);
        const r = castRun(bot, s, POOL_TOY, 1);
        assert.ok(r.pass && r.end === 'shrine' && r.lives === 0, `${bot} ${s}: ${r.end}, lives ${r.lives}, rescues ${r.rescues}`);
      }
    });
  } finally {
    delete DIRECT_LEVELS[POOL_TOY];
    setDifficulty('normal');
  }
});

for (const bot of Object.keys(CAST_BOTS)) {
  for (const s of Object.keys(CAST_BOTS[bot]) as Array<'normal' | 'easy'>) {
    test(`${bot} ${s}: across the pond on the bloom, no life lost, no rescue (seeds 1 and 2)`, (t) => {
      onToy(() => {
        for (const seed of [1, 2]) {
          setDifficulty(s);
          const r = castRun(bot, s, POND_TOY, seed);
          t.diagnostic(`${bot} ${s} ${seed}: ${r.end} in ${r.time.toFixed(1)} s, lives ${r.lives}, rescues ${r.rescues}`);
          assert.ok(r.pass && r.end === 'shrine', `seed ${seed}: ${r.end}, rescues ${r.rescues}`);
          assert.equal(r.lives, 0, `seed ${seed}: no life lost`);
        }
      });
    });
  }
}

test('planted: BLOOM_SKILL.cross off, the bots fall in the pond (a heart, World 5\'s price of a fall, a life or a rescue): RED', () => {
  onToy(() => {
    BLOOM_SKILL.cross = false;
    try {
      let lost = 0;
      for (const bot of ['kid', 'adult', 'middle']) for (const s of ['normal', 'easy'] as const) {
        setDifficulty(s);
        // (in World 5 a fall is put back for a heart, no life: the bot counts it in softFalls, not in its lives; DIRECT-55's find)
        const r = firstTimer(POND_TOY, 1, CAST_BOTS[bot][s]!, { cap: 200, dotSetting: true });
        lost += r.harms.length + r.rescues + (r.softFalls ?? 0);
      }
      assert.ok(lost > 0, `planted: ${lost} falls, hearts, lives and rescues`);
    } finally {
      BLOOM_SKILL.cross = true;
    }
  });
});
