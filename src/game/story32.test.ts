// 3-2's story rows (KIT-W3b-i, box 9): each player line in its own row, word for word from the story keeper's approved file
// (reference/story/lines-3-2.md on origin/t-story ee6e08ee, 11-28). It supersedes lines-3.md's 3-2 rows. A word changed here without the
// keeper's file changing first is a red.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stageSpec } from './stagePlan.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { STAGE_CLUES } from '../components/stageClue.ts';
import { PREDATOR_ENTRIES } from './journal.ts';
import { DOT_HINTS } from './finds.ts';
import { stageLine } from './wayside.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { W3_TIPS } from './gen2/worlds/w3.ts';

test("3-2's story rows equal the keeper's lines-3-2.md, word for word", () => {
  assert.equal(stageSpec(3, 2)?.desc, 'Prowlers never look up. Hang high, and stay out of the light.', '3-2.mission');
  assert.equal(STAGE_LINES['3-2'], 'Ocelots never look up, so I went along the ceiling. Finally, a puzzle made for me.', '3-2.page');
  assert.deepEqual(STAGE_CLUES['3-2'], { title: 'Never Looked Up', text: 'The prowlers below never once looked up. You were right there.' }, '3-2.clue');
  assert.equal(PREDATOR_ENTRIES.ocelot.tip, 'Hunts the ground, never looks up. Stand still and it wanders off.', '3.journal.ocelot.tip');
  // the keeper's CONDITIONAL row: the fixed landmark ('past the third flag, before the watching eyes') is kept only if the kit proves it
  // on every roll; 3-2's real row lays no fixed flag count (R1, KIT-W3b box 8), so the fallback ships
  assert.equal(DOT_HINTS.w3_note, 'Glowworm Path. She left it right on your way.', '3-2.find.note');
  const way = stageLine(3, 2);
  assert.equal(way?.text, "Can't see you. Stay where I can hear you.", '3-2.way');
  assert.equal(way?.at, 'start', "3-2.way is Dot's 'start' line");
  const row = DOT_LINES.find((r) => r[0] === 'way.3-2');
  assert.ok(row, 'way.3-2 has its new-look row');
  assert.equal(row[4], way?.text, "the new-look row's old text is the wayside's own words (dotLines.ts swaps by them)");
  assert.equal(row[5], "Can't see you. Stay where I can hear you.", 'the new look says the same line');
  assert.equal(W3_TIPS['3-2.dot.note'], 'Her note! Too dark for me. You read it.', '3-2.dot.note');
});

test("3-2's speech lines stay under 10 words (the keeper's limit for a speech box)", () => {
  const words = (s: string) => s.trim().split(/\s+/).length;
  for (const s of [stageLine(3, 2)?.text ?? '', W3_TIPS['3-2.dot.note'], DOT_HINTS.w3_note]) assert.ok(words(s) < 10, `"${s}": ${words(s)} words`);
});
