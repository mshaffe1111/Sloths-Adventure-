/** THE GREAT MOONFLOWER IS PAINTED FOR ITS SIZE (ENG-W5T, 12-23): it was a 168 px picture at 370, soft, its rim torn, scraps of a ring round it. */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MOONFLOWER } from './w5MoonArt.ts';
import { MOON5_SIZE } from './w5Moon.ts';
import { MOON_ART } from './w5MoonLook.ts';
import { builtStageKeys } from './stageManifest.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage } from './stageGenerator.ts';

test('no moonflower is drawn from fewer than two pixels a game pixel: the great one, and a breathing one at its largest', () => {
  const great = MOON_ART.great;
  assert.ok(MOONFLOWER.open.w / great.w >= 2 && MOONFLOWER.open.h / great.h >= 2, 'the great one');
  assert.ok(MOONFLOWER.open.w / (MOON_ART.open.w * MOON5_SIZE.most) >= 2, 'an open one');
  assert.ok(MOONFLOWER.bud.w / (MOON_ART.bud.w * MOON5_SIZE.most) >= 2, 'a bud');
  // (one flower: the same shape at every size, never stretched)
  for (const n of ['open', 'great'] as const) assert.ok(Math.abs(MOONFLOWER.open.w / MOON_ART[n].w / (MOONFLOWER.open.h / MOON_ART[n].h) - 1) < 0.01, n);
});

test('its sheet loads with the stages that have one, and only those', () => {
  const has: string[] = [];
  for (const c of generateAllLevels()) {
    if (c.worldIndex !== 5 || c.secret) continue;
    const st = generateStage({ ...c, unlocked: true }, 'normal'), moons = !!((st as unknown as { proto?: unknown }).proto as { w5?: { moons?: unknown[] } } | null)?.w5?.moons?.length;
    assert.equal(builtStageKeys(st).includes('moonflower'), moons, c.id);
    if (moons) has.push(c.id);
  }
  assert.ok(has.length > 0);
});
