/** THE DRAW CHECK'S HANDS FOR THE BOSSES WITHOUT THE GUARDIANS' PIECE (tools/perf/bossHands.ts; ENG-W6LEAF, 12-31): each gets through his whole fight on the real engine, and says so when he does not */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { knows, play } from '../../tools/perf/bossHands.ts';
import { RealPlay } from './realPlay.ts';

for (const [id, parts] of [['7-10', 3], ['8-10', 3], ['10-10', 3]] as const) test(`${id}: the hand plays every part of it to its end`, () => {
  const e = new RealPlay(id, 1).e, seen: Record<string, number> = {}; assert.ok(knows(e));
  const q = play(e, (part) => { seen[part] = (seen[part] ?? 0) + 1; });
  assert.ok(q.through, q.at); assert.ok(q.parts.length >= parts, q.at);
  // (long enough in each part that the check, which counts twice a second, sees it more than once; the last word of a fight aside)
  assert.ok(Object.values(seen).filter((n) => n > 60).length >= parts, JSON.stringify(seen));
});
// (6-10 stood above till the otter came, 12-31: he is a guardian now, and the draw check plays those by the hand that knows them. So that none falls between the two:)
test('every guardian of the map is played by exactly one of the two hands: his own piece (asked as tools/perf/run.mjs asks it), or one of these', () => {
  for (let w = 1; w <= 10; w++) { const e = new RealPlay(`${w}-10`, 1).e, piece = (e as unknown as { pieces: Array<{ kind: string }> }).pieces.some((q) => q.kind === 'guardian'); assert.ok(piece !== knows(e), `${w}-10: his own piece ${piece}, a hand here ${knows(e)}`); }
});
test('a level with no boss, and a fight that is not played out, are never a pass', () => {
  const plain = new RealPlay('1-2', 1).e; assert.ok(!knows(plain)); assert.equal(play(plain, () => {}).through, false);
  const e = new RealPlay('10-10', 1).e; e.boss.hp = 1e9; e.boss.maxHp = 1e9; assert.equal(play(e, () => {}).through, false, 'a boss nobody can beat');
});
