/** What a stone says without a word (stoneVoice.ts; ENG-W5T): when, how low, and that each sound is there. How it sounds is for ears. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LAUGH, laughBeat, maySay, STONE_SAYS, stoneSaid } from './stoneVoice.ts';
import { VOICES } from './voiceData.ts';

test('his laugh: six beats on the game\'s own clock, each once, slow; the first four loud while the hall shakes, then away', () => {
  const dt = 1 / 30, at: Array<[number, number]> = [];
  for (let t = 0; t < 4; t += dt) { const n = laughBeat(t, dt); if (n >= 0) at.push([n, t]); }
  assert.deepEqual(at.map(([n]) => n), [0, 1, 2, 3, 4, 5]);
  for (let i = 1; i < at.length; i++) assert.ok(at[i][1] - at[i - 1][1] >= LAUGH.every - dt - 1e-9, 'never quicker than twice a second and a bit');
  const ha = at.map(([n]) => stoneSaid('ha', n)[0]);
  assert.ok(at[3][1] < 1.4, 'four of them while the hall shakes (golemFight.ts lift.waits)');
  assert.ok(ha[5].semis < ha[0].semis && ha[5].db < ha[2].db - 6);
});
test('every sound asks for a take he has; he is low, the small ones high and soft', () => {
  const all = Object.values(STONE_SAYS).flat().concat([0, 1, 2, 3, 4, 5].flatMap((n) => stoneSaid('ha', n)));
  for (const q of all) assert.ok(q.take < VOICES.golem.takes && q.at < 0.6);
  assert.ok(STONE_SAYS.wakes.every((q) => q.semis < 0));
  for (const k of ['no', 'stirs', 'home'] as const) assert.ok(STONE_SAYS[k].every((q) => q.semis > 5 && q.db <= stoneSaid('ha', 0)[0].db - 6), k);
});
test('nobody speaks into another\'s word: a grumble, and the waking right on it is not said; the going home after it is; the giant is never cut', () => {
  const at = new Map([['no', 10]] as const);
  assert.deepEqual([maySay('stirs', 10.03, at), maySay('home', 11.8, at), maySay('no', 10.5, at), maySay('no', 10.61, at), maySay('stirs', 10.41, at)], [false, true, false, true, true]);
  assert.ok(maySay('ha', 10.01, at) && maySay('wakes', 10.01, at));
});
