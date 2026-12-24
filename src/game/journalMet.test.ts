// journalMet: a road card is met on a stage where that cast is on screen (ENG-46A fault job B, the lead 12-17: 4-6 went direct without
// the eaglets' nests, so clearing it marked "Harpy Eaglets" met with none on screen; then 4-8 went direct without its netted chicks,
// and the eaglets' card retired whole: REL-48, 12-19)
import test from 'node:test';
import assert from 'node:assert/strict';
import { ROAD_STAGES } from './journalMet.ts';
import { generateStage } from './stageGenerator.ts';
import { levelConfig } from './realPlay.ts';

// (REL-48, the lead 12-19: no stage lays eaglets since 4-8 went direct ('Her Cliff, Floor by Floor'), so the eaglets' road card retired
//  WHOLE: met nowhere it would make the Naturalist medal impossible; left with no stage it would show a card no stage holds)
test("the eaglets' road card is retired whole: no road stages, no journal card, no card picture, no props frames", async () => {
  assert.ok(!('eaglet' in ROAD_STAGES), 'ROAD_STAGES has no eaglet');
  const { ROAD_ENTRIES } = await import('./journal.ts');
  assert.ok(!ROAD_ENTRIES.some((r) => r.id === 'eaglet'), 'the journal has no eaglet card');
  const { JOURNAL_CARDS } = await import('./journalCardsData.ts');
  assert.ok(!('eaglet' in JOURNAL_CARDS), 'no card picture');
  const { W4_FRAMES } = await import('./w4PropsData.ts');
  assert.ok(!('eagletFly' in W4_FRAMES) && !('nestEaglet' in W4_FRAMES), 'no eaglet props frames (their pixels wait for the re-pack)');
  // (and every road card left is met on shipped stages whose lines are built: none is met nowhere)
  for (const [id, stages] of Object.entries(ROAD_STAGES)) {
    assert.ok(stages.length > 0, `${id}: met on no stage`);
    for (const s of stages) assert.ok(generateStage(levelConfig(s), 'normal'), `${id}: ${s} builds`);
  }
});
