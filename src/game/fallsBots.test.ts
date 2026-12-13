/**
 * THE BOTS' LEAF (ENG-42A P8; tools/inspect/firsttimer.ts LEAF_HOLD, LEAF_LOW, overDeep, liftHold, backOutStep; 4-2's toys, fallsBots.ts):
 *   - the flight judge flies the leaf the bot keeps held once told of it (a gap only the leaf crosses is one it sets off for), and keeps it
 *     held once open (never fluttering it shut under LEAF_HOLD's speed);
 *   - the cast plays 4-2's toys in the real engine: the leaf over moss hollows (4-85: a double and the leaf at the real gap, a miss
 *     climbed back out by the vine), the spray lift (4-86: ridden up to the high ledge), the way back (4-89: the low road, the vine up,
 *     and back along the high path over the gaps), each with no rescue. The full sweep (seeds 1-12, every bot, both settings):
 *     npx tsx tools/inspect/fallsBots.ts
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { castRun } from '../../tools/inspect/castBots.ts';
import { hopFlight, type DrawnHop, type FlightOthers } from '../../tools/inspect/firsttimer.ts';
import { withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { TOYS_42 } from '../../tools/inspect/toys42.ts';
import type { Platform } from './types.ts';

test('the flight judge flies the leaf he keeps held: a leaf-only gap lands with it, not without', () => {
  // (a ledge 370 px off and 60 px down, past any single and any double: a single's hop, with the leaf known and not)
  const far = { id: 2, x: 1360, y: 760, width: 600, height: 400, type: 'solid' } as Platform;
  const hop: DrawnHop = { kind: 'single', hold: 0.25, d2: -1, dblAt: 0, hold2: 0.2, upOnly: 0 };
  const others = (leaf: boolean): FlightOthers => ({ list: [far], at: () => () => far.x, w: 38, easy: false, assist: 0, land: 0, glide: true, leaf });
  assert.notEqual(hopFlight(far, () => far.x, 990, 700, 1, hop, 0, 280, 24, undefined, undefined, others(true)), null, 'told of the leaf: it lands');
  assert.equal(hopFlight(far, () => far.x, 990, 700, 1, hop, 0, 280, 24, undefined, undefined, others(false)), null, 'not told: it is short');
});

const RUNS: Array<[string, string, 'normal' | 'easy']> = [['4-85', 'expert', 'normal'], ['4-85', 'kid', 'easy'], ['4-85', 'middle', 'normal'], ['4-86', 'kid', 'normal'], ['4-86', 'middle', 'easy'], ['4-89', 'adult', 'normal'], ['4-89', 'child', 'easy']];
for (const [id, bot, setting] of RUNS) {
  test(`${id}: the ${bot} on ${setting} plays it through with no rescue`, () => {
    const lay = TOYS_42.find(([t]) => t === id)![1];
    DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
    try {
      const r = withFixtureConfig(threadFixtureLevel(id), () => castRun(bot, setting, id, 1));
      assert.ok(r.pass, `${id} ${bot} ${setting}: ${r.end}, ${r.rescues} rescues, stuck ${JSON.stringify(r.stuck)}`);
    } finally {
      delete DIRECT_LEVELS[id];
    }
  });
}
