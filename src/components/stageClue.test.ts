/** The Stage Cleared card's find (stageClue.ts): its heading, and World 6's cards in the lead's words (12-23, reference/design/v2/w6-story.md). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stageSpec } from '../game/stagePlan.ts';
import { clueHeading, getStageClue, STAGE_CLUES } from './stageClue.ts';

test("Worlds 1 to 5 say Meeca's trail, to the letter; from World 6 on the card has the find's own name alone", () => {
  for (const [id, c] of Object.entries(STAGE_CLUES)) { const w = Number(id.split('-')[0]); assert.equal(clueHeading(w, getStageClue(id)), w < 6 ? `Meeca's trail: ${c.title}` : c.title, id); }
  assert.equal(clueHeading(1, STAGE_CLUES['1-1']), "Meeca's trail: A Bootprint");
});

test("World 6's cards: what he finds is what its level left there, and no card has a level's name", () => {
  assert.deepEqual(['6-1', '6-2', '6-5', '6-7', '6-8'].map((id) => [STAGE_CLUES[id].title, STAGE_CLUES[id].text]), [
    ['A Fork', 'One fork, very clean, stuck in a root.'],
    ['An Empty Rind', "The jackfruit's rind drifts by. Somebody has licked it clean."],
    ['Lunch, Packed', "Dusk, by lantern. The otters are packing somebody's lunch."],
    ['The Wheel', 'Behind you the big wheel is still turning. Nobody asked it to stop.'],
    ['Ink', 'Black footprints lead up to the door. They are yours.'],
  ]);
  const names = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((m) => stageSpec(6, m)?.name);
  for (let m = 1; m <= 10; m++) assert.ok(!names.includes(STAGE_CLUES[`6-${m}`].title), `6-${m} ${STAGE_CLUES[`6-${m}`].title}`);
});
