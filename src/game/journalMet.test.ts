// journalMet: a road card is met on a stage where that cast is on screen (ENG-46A fault job B, the lead 12-17: 4-6 went direct without
// the eaglets' nests, so clearing it marked "Harpy Eaglets" met with none on screen; then 4-8 went direct without its netted chicks,
// and the eaglets' card retired whole: REL-48, 12-19)
import test from 'node:test';
import assert from 'node:assert/strict';
import { GONE, PREDATOR_ALSO_IN, ROAD_STAGES } from './journalMet.ts';
import { generateAllLevels } from './worldsData.ts';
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

// (the lead, 12-24: the poison frog's card retired as the eaglets' did, when World 7's levels were laid by hand and no stage had one left. So that the next animal cannot slip away in silence)
test("every animal's card can be earned: a stage lays it, a guardian calls it in, or a stage cleared counts for it; and the card names the first world that has it", async () => {
  const { PREDATOR_ENTRIES } = await import('./journal.ts'), { BOSS_MINIONS } = await import('./stageSheets.ts'), { JOURNAL_CARDS } = await import('./journalCardsData.ts'), { PREDATORS } = await import('./badges.ts');
  const first = new Map<string, number>(), met = (kind: string, world: number) => { first.set(kind, Math.min(first.get(kind) ?? 99, world)); };
  for (const l of generateAllLevels()) for (const e of generateStage(l).enemies) if (!e.kitWant) met(e.type, l.worldIndex); // (one who only wants something is no foe of his kind: the cub of 3-9)
  for (const [w, kinds] of Object.entries(BOSS_MINIONS)) for (const k of kinds) met(k, Number(w));
  for (const [k, stages] of Object.entries(PREDATOR_ALSO_IN)) for (const s of stages!) met(k, Number(s.split('-')[0]));
  // (one that is laid nowhere any more belongs on the GONE list: its card stays with whoever met it, and the medal does not ask for it)
  assert.deepEqual([...GONE].sort(), PREDATORS.filter((k) => !first.has(k)).sort());
  const still = PREDATORS.filter((k) => first.has(k));
  assert.deepEqual(still.map((k) => [k, PREDATOR_ENTRIES[k].first]), still.map((k) => [k, first.get(k)]));
  assert.ok(!PREDATORS.includes('frog' as never) && !('frog' in JOURNAL_CARDS), 'and the frog has none');
});
