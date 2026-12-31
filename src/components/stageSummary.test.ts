import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { floraChip, foesMet, praiseFor, showsScore, totalKills, tuckeredLine } from './stageSummary.ts';
import type { StageStats } from '../game/badges.ts';

const base: StageStats = {
  win: true, stars: 2, livesLost: 0, heartsLost: 0, floraTotal: 10, floraCollected: 4, timeSec: 100, timeLimit: 0,
  maxStompChain: 0, maxCombo: 0, stomps: 0, kills: {}, seen: [],
};

test('praise: the nicest true thing wins', () => {
  assert.equal(praiseFor({ ...base, floraCollected: 10 }, 3).title, 'Flawless!');
  assert.equal(praiseFor({ ...base, floraCollected: 10, heartsLost: 2 }, 3).title, 'Green thumb!');
  assert.equal(praiseFor(base, 2).title, 'Not a scratch!');
  assert.equal(praiseFor({ ...base, heartsLost: 1, maxCombo: 6 }, 2).title, 'Combo king!');
  assert.equal(praiseFor({ ...base, heartsLost: 1, kills: { snake: 4, eagle: 3 } }, 2).title, 'Foe flattener!');
  assert.equal(praiseFor({ ...base, heartsLost: 3, livesLost: 1 }, 1).title, 'Back on your feet!');
  assert.equal(praiseFor({ ...base, heartsLost: 1 }, 2).title, 'Slow and steady!');
  assert.equal(praiseFor(null, 3).title, 'Splendid!');
});

test('praise: no flowers in the stage is not "every flower"', () => {
  assert.notEqual(praiseFor({ ...base, floraTotal: 0, floraCollected: 0, heartsLost: 1 }, 2).title, 'Green thumb!');
});

test('kills add up across types', () => {
  assert.equal(totalKills({ ...base, kills: { snake: 2, eagle: 3 } }), 5);
  assert.equal(totalKills(null), 0);
});

test('the goal card counts foes only where there was one: beaten, or met and let be; a guardian\'s level says nothing of them', () => {
  assert.equal(foesMet({ ...base, kills: {}, seen: [] }), null); assert.equal(foesMet(null), null);
  assert.equal(foesMet({ ...base, kills: {}, seen: ['snake'] }), 0); assert.equal(foesMet({ ...base, kills: { snake: 2 }, seen: ['snake'] }), 2);
});

test('the game-over line is steady for a stage and varies across stages', () => {
  assert.equal(tuckeredLine('3-5'), tuckeredLine('3-5'));
  const seen = new Set<string>();
  for (let w = 1; w <= 10; w++) for (let m = 1; m <= 9; m++) seen.add(tuckeredLine(`${w}-${m}`));
  assert.ok(seen.size >= 4);
});

test('the flowers chip: a gather stage counts against the goal, as the HUD bar does (QA 2-2: bar 107, card "1/122"), on every card (UI-10)', () => {
  assert.deepEqual(floraChip({ ...base, floraTotal: 122, floraCollected: 1, floraGoal: { cur: 1, target: 107 } }), { label: 'Petal goal', cur: 1, of: 107, full: false });
  assert.deepEqual(floraChip({ ...base, win: true, floraTotal: 122, floraCollected: 110, floraGoal: { cur: 107, target: 107 } }), { label: 'Petal goal', cur: 107, of: 107, full: true });
  assert.deepEqual(floraChip({ ...base, floraTotal: 10, floraCollected: 4 }), { label: 'Petals', cur: 4, of: 10, full: false });
  assert.equal(floraChip({ ...base, floraTotal: 0, floraCollected: 0 }), null);
});

test('a score is on the card where there is one, and nowhere is there a 0: not on the card of a cleared stage, not on the out-of-lives one', () => {
  assert.deepEqual([0, 10, 300].map(showsScore), [false, true, true]);
  for (const f of ['StageCleared', 'GameOverCard']) assert.match(fs.readFileSync(new URL(`./${f}.tsx`, import.meta.url), 'utf8'), /showsScore\(score\) \?/, f);
});
