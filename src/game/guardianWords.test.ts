import test from 'node:test';
import assert from 'node:assert/strict';
import { stageWord } from '../components/icons/stageTypes.ts';
import { BADGES } from './badges.ts';
import { guardianTip } from './bossCardLines.ts';
import { WORLD_CLOSE } from './pokeyJournal.ts';
import { generateAllLevels } from './worldsData.ts';

test('nobody is beaten who is only met: the map says guardian (the General alone is a boss), the medals say get past', () => {
  const ten = generateAllLevels().filter((l) => l.objectiveType === 'boss_lair'); assert.equal(ten.length, 10);
  for (const l of ten) assert.equal(stageWord(l), l.worldIndex === 10 ? 'Boss' : 'Guardian', l.id);
  for (const b of BADGES.filter((q) => /guardian/i.test(q.name))) assert.doesNotMatch(`${b.name} ${b.desc}`, /beat|breaker/i, b.id);
});
test('a guardian\'s card has a tip of his own, twelve words at most', () => {
  for (let w = 1; w <= 10; w++) { const t = guardianTip(w); assert.ok(t && t.split(/\s+/).length <= 12, `${w}: ${t}`); assert.doesNotMatch(t, /^Guardian of/); }
});
test('Pokey sat down once in World 5 (5-10), and says so', () => assert.match(WORLD_CLOSE[5], /sat down only once/));
