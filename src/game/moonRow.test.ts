/**
 * THE BOTS ON THE MOON STEPS AND IN THE ROOMS (ENG-W5H; tools/inspect/firsttimer.ts MOON_SKILL; toys 5-55 to 5-59): every bot (the first-timer
 * kid and adult, the child, middle and expert tiers), both settings, seed 1: the shrine, no rescue, no life lost. (The bar runs seeds
 * 1-12: tools/engine/w5htoybar.ts.) PLANTED: MOON_SKILL.walk off, bots fall on the wave: RED.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { MOON_TOY, moonToyLayout, WALKON_TOY, walkOnToyLayout, WAVE_TOY, waveToyLayout } from './direct/moonHarness.ts';
import { CROWD_TOY, crowdToyLayout, ROOMS_TOY, roomsToyLayout } from './direct/roomsHarness.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';

const { castRun, CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const { MOON_SKILL } = await import('../../tools/inspect/firsttimer.ts');
const TOYS: Array<[string, (s: Setting) => DirectLayout]> = [[MOON_TOY, moonToyLayout], [WAVE_TOY, waveToyLayout], [WALKON_TOY, walkOnToyLayout], [ROOMS_TOY, (s) => roomsToyLayout(s)], [CROWD_TOY, crowdToyLayout]];

function onToy<X>(id: string, layout: (s: Setting) => DirectLayout, fn: () => X): X {
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(id), fn);
  } finally {
    delete DIRECT_LEVELS[id];
    setDifficulty('normal');
  }
}

for (const [id, layout] of TOYS) test(`${id}: every bot, both settings, seed 1: home, no life lost, no rescue`, (t) => {
  onToy(id, layout, () => {
    for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Setting[]) {
      setDifficulty(s);
      const r = castRun(bot, s, id, 1);
      t.diagnostic(`${bot} ${s}: ${r.end} in ${r.time.toFixed(1)} s, lives ${r.lives}, rescues ${r.rescues}`);
      assert.ok(r.pass && r.end === 'shrine' && r.rescues === 0 && r.lives === 0, `${bot} ${s}: ${r.end}, lives ${r.lives}, rescues ${r.rescues}`);
    }
  });
});

test('PLANTED: MOON_SKILL.walk off, the bots fall on the wave: RED', () => {
  MOON_SKILL.walk = false;
  try {
    onToy(WAVE_TOY, waveToyLayout, () => {
      let lost = 0;
      for (const bot of ['kid', 'child', 'middle']) { setDifficulty('normal'); const r = castRun(bot, 'normal', WAVE_TOY, 1); lost += r.lives + r.rescues; }
      assert.ok(lost > 0, 'planted: lives or rescues');
    });
  } finally { MOON_SKILL.walk = true; }
});
