/** A CLEAR NIGHT (clearNight.ts; ENG-W5F): 8-5 in its paint asks for it, and nothing of its world's lit dressing is left; no other stage does but those named below, each with its reason */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { isClearNight } from './clearNight.ts';
import { chairToy } from './direct/chairsToy.ts';
import { MOTH_PAINT_TOY, MOTH_TOY, mothLayout, mothPaintLayout } from './direct/mothHarness.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { RealPlay } from './realPlay.ts';

test('the painted 8-5 is a clear night, its gray one says nothing, and the stage after it has its dressing again', () => {
  const p = chairToy(MOTH_PAINT_TOY, (z) => mothPaintLayout('whole', z), 'normal'); assert.equal((p.e as unknown as { currentStage: { clearNight?: true } }).currentStage.clearNight, true); assert.equal(isClearNight(), true);
  chairToy(MOTH_TOY, (z) => mothLayout('whole', z), 'normal'); assert.equal(isClearNight(), false);
  chairToy(MOTH_PAINT_TOY, (z) => mothPaintLayout('whole', z), 'normal'); new RealPlay('1-1', 1); assert.equal(isClearNight(), false);
});
test('no level that is live asks for it but 8-5, the night it was made for, 9-4, whose only light is the fire they throw, 9-3, where nothing of its world is lit but the branches, and 9-9, which is a house: nothing of the mountain grows or glows on its floors (ART-W6)', () => {
  for (const [id, d] of Object.entries(DIRECT_LEVELS)) if (![MOTH_TOY, MOTH_PAINT_TOY, '8-5', '9-3', '9-4', '9-9'].includes(id)) for (const l of d.layouts) assert.ok(!l.normal.clearNight && !l.easy.clearNight, id);
});
