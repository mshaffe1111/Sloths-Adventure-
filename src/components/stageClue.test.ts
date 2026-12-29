/** The Stage Cleared card's find (stageClue.ts): its heading, and World 6's cards in the lead's words (12-23, reference/design/v2/w6-story.md). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WORDS_94 } from '../game/direct/level94.ts';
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
test("8-1's and 8-6's cards are true: nobody woke up is said to him who woke nobody, which is what its third star is for (SwoopPiece.star), and 8-1's tells who ran past the tied leaf of it (SunPiece.star), and 9-4's what its third star is for (LampRoadPiece.star); every other level says the same with any stars", () => {
  assert.equal(getStageClue('8-6').title, 'Nobody Woke Up'); assert.deepEqual([getStageClue('8-6').icon, getStageClue('8-6', 2).icon, getStageClue('8-5').icon], ['moon', 'moon', undefined], 'no heart beside it: nobody can lose one there');
  assert.deepEqual([getStageClue('9-4').title, getStageClue('9-4', 2).title], ['A Doormat', WORDS_94.less.title]); assert.equal(getStageClue('9-4', 2).text, WORDS_94.less.text);
  for (const n of [1, 2]) { assert.ok(!/nobody woke/i.test(getStageClue('8-6', n).text)); for (const id of Object.keys(STAGE_CLUES)) if (id !== '8-6' && id !== '8-1' && id !== '9-4') assert.equal(getStageClue(id, n), getStageClue(id), id); }
});

test("a clue's own picture (8-4's jar) is the part of the sheet it says, and the sheet is as large as it says", async () => {
  const { readFileSync } = await import('node:fs'), pics = Object.entries(STAGE_CLUES).filter(([, c]) => c.pic); assert.deepEqual(pics.map(([id]) => id), ['8-4']);
  for (const [id, c] of pics) {
    const b = readFileSync(new URL(c.pic!.url)), at = b.indexOf('VP8X'); assert.ok(at > 0, id); assert.deepEqual([1 + b.readUIntLE(at + 12, 3), 1 + b.readUIntLE(at + 15, 3)], [...c.pic!.size], id);
  }
  assert.deepEqual([...STAGE_CLUES['8-4'].pic!.part], (JSON.parse(readFileSync(new URL('../assets/w8/home.json', import.meta.url), 'utf8')) as Record<string, number[]>).jarBig.slice(0, 4));
});
