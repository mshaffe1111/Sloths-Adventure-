// journalMet: a road card is met on a stage where that cast is on screen (ENG-46A fault job B, the lead 12-17: 4-6 went direct without
// the eaglets' nests, so clearing it marked "Harpy Eaglets" met with none on screen; 4-8's chicks caught in the cliff nets are eaglets)
import test from 'node:test';
import assert from 'node:assert/strict';
import { ROAD_STAGES } from './journalMet.ts';
import { generateStage } from './stageGenerator.ts';
import { levelConfig } from './realPlay.ts';

test('the eaglets card is met only on a stage whose own lines name its eaglets', () => {
  assert.ok(ROAD_STAGES.eaglet.length > 0);
  for (const id of ROAD_STAGES.eaglet) {
    const st = generateStage(levelConfig(id), 'normal') as { proto?: { hints?: readonly { text: string }[] } };
    const lines = (st.proto?.hints ?? []).map((h) => h.text);
    assert.ok(lines.some((t) => /\beaglets?\b/i.test(t)), `${id}: no line of it names eaglets (${lines.length} lines)`);
  }
});
