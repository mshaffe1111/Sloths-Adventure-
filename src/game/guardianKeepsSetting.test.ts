/**
 * A PLAY BEGUN ON EASY STAYS EASY, IN EVERY GUARDIAN'S LEVEL (the lead, 12-30: a rule for the player, not for the old fights, whose last test of it goes with them: modeKeptByRun.test.ts). The menu can be switched in the middle of
 * a round; what the play was begun on holds until it is over: so much to get, no heart lost by a miss, and the round given to who gets nowhere. And one begun on Normal stays Normal. Every level that has a guardian is asked, a
 * new one by itself (ENG-W6MUD).
 */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import test from 'node:test';
import { setDifficulty, switchDifficulty } from './difficulty.ts';
import { GUARD, Guardian } from './guardian.ts';
import type { GuardianPiece } from './pieces/guardianPiece.ts';
import { RealPlay } from './realPlay.ts';
import { THORNBARK_LEVEL } from './secret.ts';
import { generateAllLevels } from './worldsData.ts';

/** every guardian's lair of the map, and the secret one */
const ALL = [...generateAllLevels().filter((l) => l.objectiveType === 'boss_lair'), THORNBARK_LEVEL], play = (id: string) => new RealPlay(id, 1, ALL.find((l) => l.id === id));
/** found by the piece that plays, not by the stage's row: 2-10's guardian stands in its ferry row, and was passed over without a word */
const LEVELS = ALL.map((l) => l.id).filter((id) => (play(id).e as unknown as { pieces: Array<{ kind: string }> }).pieces.some((k) => k.kind === 'guardian'));
/** the play of `id` begun on `from`, its first round begun, and then the menu on `to` */
const begun = (id: string, from: 'easy' | 'normal', to: 'easy' | 'normal') => {
  setDifficulty(from); const r = play(id), g = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((k) => k.kind === 'guardian') as unknown as GuardianPiece;
  for (let i = 0; i < 30 * 60 && g.g.part !== 'plays'; i++) r.frame({}); assert.equal(g.g.part, 'plays', `${id}: its first round begins`);
  switchDifficulty(to); for (let i = 0; i < 15; i++) r.frame({}); return { r, g: g.g };
};
/** he misses so often, each a while after the last, on the round as it stands */
const misses = (r: RealPlay, g: Guardian, n: number) => { const q = g as unknown as { missed(x: number): string; safe: number }; const cost: string[] = []; for (let k = 0; k < n && g.part === 'plays'; k++) { q.safe = 0; cost.push(q.missed(r.p.x)); r.frame({}); } return cost; };

test('there are guardians to ask', () => { assert.ok(LEVELS.length > 0); });
for (const id of LEVELS) {
  test(`${id}: begun on Easy, the menu switched to Normal in the middle of a round: the play stays Easy, its needs, its hearts and its help`, () => {
    try {
      setDifficulty('easy'); const fresh = begun(id, 'easy', 'easy').g, { r, g } = begun(id, 'easy', 'normal'), row = g.row;
      assert.equal(g.easy, true); assert.deepEqual(g.needs, fresh.needs, 'so much to get'); assert.equal((r.e as unknown as { easy: boolean }).easy, true);
      const n = (row.gives || GUARD.gives).misses + 1, cost = misses(r, g, n);
      if (!row.easyHearts) assert.ok(!cost.includes('heart'), `no miss costs a heart: ${cost.join(' ')}`);
      if (row.gives !== false) { for (let i = 0; i < 300 && !g.count[0].given; i++) r.frame({}); assert.ok(g.count[0].given, 'the round is given to who gets nowhere'); }
    } finally { setDifficulty('normal'); }
  });
  test(`${id}: begun on Normal, the menu switched to Easy: the play stays Normal`, () => {
    try {
      const fresh = begun(id, 'normal', 'normal').g, { r, g } = begun(id, 'normal', 'easy');
      assert.equal(g.easy, false); assert.deepEqual(g.needs, fresh.needs); const cost = misses(r, g, 4);
      assert.equal(cost.includes('heart'), g.hearts, cost.join(' ')); for (let i = 0; i < 300; i++) r.frame({}); assert.equal(g.count[0].given, false, 'nothing is given on Normal');
    } finally { setDifficulty('normal'); }
  });
}
