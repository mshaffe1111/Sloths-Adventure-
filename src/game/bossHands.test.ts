/** THE DRAW CHECK'S HANDS FOR THE BOSSES WITHOUT THE GUARDIANS' PIECE (tools/perf/bossHands.ts; ENG-W6LEAF, 12-31): each gets through his whole fight on the real engine, and says so when he does not */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { knows, play } from '../../tools/perf/bossHands.ts';
import { RealPlay } from './realPlay.ts';

for (const [id, parts] of [['7-10', 3], ['8-10', 3], ['6-10', 3], ['10-10', 3]] as const) test(`${id}: the hand plays every part of it to its end`, () => {
  const e = new RealPlay(id, 1).e, seen: Record<string, number> = {}; assert.ok(knows(e));
  const q = play(e, (part) => { seen[part] = (seen[part] ?? 0) + 1; });
  assert.ok(q.through, q.at); assert.ok(q.parts.length >= parts, q.at);
  // (long enough in each part that the check, which counts twice a second, sees it more than once; the last word of a fight aside)
  assert.ok(Object.values(seen).filter((n) => n > 60).length >= parts, JSON.stringify(seen));
});
test('a level with no boss, and a fight that is not played out, are never a pass', () => {
  const plain = new RealPlay('1-2', 1).e; assert.ok(!knows(plain)); assert.equal(play(plain, () => {}).through, false);
  const e = new RealPlay('10-10', 1).e; e.boss.hp = 1e9; e.boss.maxHp = 1e9; assert.equal(play(e, () => {}).through, false, 'a boss nobody can beat');
});
