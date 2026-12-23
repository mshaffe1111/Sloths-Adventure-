import test from 'node:test';
import assert from 'node:assert/strict';
import { fromHere, neverStuck, onSleepToy, sleepRun } from './sleepBots.ts';
import { SLEEP_SKILL } from './sleepBot.ts';
import { CAST_BOTS } from './castBots.ts';
import { SLEEP_ROW as T } from '../../src/game/direct/sleepHarness.ts';

const good = (bot: string, setting: 'normal' | 'easy', seed: number) => { const r = sleepRun(bot, setting, seed); return r.pass && r.rescues === 0; };

test('the five bots get through a room of three night blooms by themselves, both settings, no rescue; on the touch layer too', () => {
  onSleepToy(() => {
    for (const bot of Object.keys(CAST_BOTS)) for (const s of ['normal', 'easy'] as const) if (CAST_BOTS[bot][s]) for (const seed of [1, 2, 9]) assert.ok(good(bot, s, seed), `${bot} ${s} ${seed}`);
    for (const bot of ['kid', 'expert']) assert.ok(sleepRun(bot, 'normal', 1, 'touch').pass, `${bot} by touch`);
  });
});

test('never stuck: put down anywhere he can get to, with none to all three blooms slept by, he gets to the door', () => {
  onSleepToy(() => {
    const all = neverStuck('kid', 'normal', 240), bad = all.filter((q) => !q.ok);
    assert.ok(all.length > 50, `${all.length} places`);
    assert.deepEqual(bad, []);
  });
});

for (const part of ['stop', 'off', 'wake', 'cross'] as const) test(`planted: without "${part}" the row cannot be done`, () => {
  SLEEP_SKILL[part] = false;
  // (without "off" the resting thumb's 14 s still gets him there, late: the row's own rule for the child who never lets go)
  try { onSleepToy(() => { const r = sleepRun('expert', 'normal', 2); if (part === 'off') assert.ok(r.time > 38 + 3 * 11, `${r.time} s: it cost him nothing`); else assert.ok(!r.pass, 'he got to the door all the same'); }); } finally { SLEEP_SKILL[part] = true; }
});

test('planted: without "back" he is stuck at the far wall of a gap', () => {
  const at = () => fromHere('kid', 'normal', 1, T.edge2 + T.gap - 66, T.floor + T.drop).ok;
  onSleepToy(() => {
    assert.ok(at());
    SLEEP_SKILL.back = false;
    try { assert.ok(!at()); } finally { SLEEP_SKILL.back = true; }
  });
});
