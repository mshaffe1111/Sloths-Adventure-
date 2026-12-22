/**
 * WHAT A BOT KNOWS AS A STAGE BEGINS (tools/inspect/firsttimer.ts taughtBefore; ENG-BOTS2 12-22, on the lead's order). From World 5 on he
 * brings the jumps and the leaf the worlds before his taught; in Worlds 1 to 4 he brings his own world's lines only, exactly the lists of 12-22 below, for
 * those runs are calibrated to the testers and none may move.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateAllLevels } from './worldsData.ts';
import { withFixtureConfig } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { taughtBefore } from '../../tools/inspect/firsttimer.ts';

/** Worlds 1 to 4: the list from this stage on, to the next one named, in its own world (both settings alike) */
const FROM: Record<string, string> = {
  '1-2': 'double,jump',
  '1-7': 'double,jump,leap',
  '2-5': 'leap',
  '2-6': 'kick,leap',
  '2-9': 'jump,kick,leap',
  '3-7': 'crouch',
  '4-3': 'glide',
  '4-5': 'glide,grab',
};

test('from 5-1 on he knows the double jump and the leaf the earlier worlds taught, whatever words World 5 uses', () => {
  for (const s of ['normal', 'easy'] as const) for (let n = 1; n <= 9; n++) {
    const has = taughtBefore(`5-${n}`, s);
    for (const m of ['double', 'glide', 'jump']) assert.ok(has.includes(m), `5-${n} ${s}: no ${m} (${has.join(', ')})`);
    if (n === 1) assert.deepEqual(has, ['double', 'glide', 'jump']);
  }
});

test('Worlds 1 to 4 know what they knew: their own world\'s lines, not one move more', () => {
  let world = 0, want = '', n = 0;
  for (const c of generateAllLevels()) {
    if (c.secret || c.worldIndex > 4) continue;
    if (c.worldIndex !== world) { world = c.worldIndex; want = ''; }
    want = FROM[c.id] ?? want;
    for (const s of ['normal', 'easy'] as const) assert.equal(taughtBefore(c.id, s).join(','), want, `${c.id} ${s}`);
    n++;
  }
  assert.equal(n, 41);
});

test('a piece\'s toy on World 5\'s numbers: the two jumps, whatever World 5\'s levels say', () => {
  for (const id of ['5-58', '5-98']) for (const miniIndex of [0, 9, 98]) for (const s of ['normal', 'easy'] as const) {
    assert.deepEqual(withFixtureConfig({ ...threadFixtureLevel(id), miniIndex }, () => taughtBefore(id, s)), ['double', 'jump'], `${id}, as number ${miniIndex}, ${s}`);
  }
});
