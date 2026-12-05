/**
 * STEP WHEN IT STEPS (ENG-33B K5; gait.ts): the bots on the walking giant's toy row (src/game/direct/gaitHarness.ts), played in the
 * real engine by the first-timer and every tier bot, Easy and Normal.
 *   - With the skill (firsttimer.ts gaitWait: he moves only while it walks, reading its head a stopReact late): every bot follows the
 *     giant down its stretch with NO miss and no stamp, stands through the closing's hold, and walks out through the wall its last
 *     stamp broke. No rescue, no harm.
 *   - The skill REMOVED (noGaitWait, the plant): every bot is stamped back; GREEN there would mean the row teaches nothing.
 */
import '../../src/game/headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GAIT_TOY } from '../../src/game/direct/gaitHarness.ts';
import { withGaitToy } from '../../src/game/direct/gaitPlayHarness.ts';
import type { GaitPiece } from '../../src/game/pieces/gaitPiece.ts';
import type { RealPlay } from '../../src/game/realPlay.ts';
import { firstTimer, FT_ADULT, FT_CHILD, FT_CHILD_EASY, FT_EXPERT, FT_KID, FT_MIDDLE, FT_MIDDLE_EASY, type FirstTimer } from './firsttimer.ts';

const BOTS: FirstTimer[] = [FT_ADULT, FT_KID, FT_CHILD, FT_CHILD_EASY, FT_MIDDLE, FT_MIDDLE_EASY, FT_EXPERT];

function play(who: FirstTimer, portrait = false) {
  return withGaitToy(() => {
    let piece: GaitPiece | undefined;
    let moved = 0, heard = 0;
    const r = firstTimer(GAIT_TOY, 1, who, { cap: 240, portrait, onFrame(sim: RealPlay) {
      piece ??= (sim.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait');
      // (frames he moved on the ground while it listened: what the skill is for)
      const walk = piece!.runs[0];
      if (walk.s.phase === 'stop' && sim.p.grounded && Math.abs(sim.p.vx) > 25) heard++;
      if (walk.s.phase === 'walk' && sim.p.grounded && Math.abs(sim.p.vx) > 25) moved++;
    } });
    const [walk, close] = piece!.runs;
    return { r, walk: walk.s, close: close.s, knocks: piece!.knocks.length, moved, heard };
  });
}

test('with the skill every bot steps when it steps: no miss, no stamp, no rescue, and out through the broken wall (Easy and Normal, sideways and upright)', () => {
  for (const portrait of [false, true]) for (const who of BOTS) {
    const { r, walk, close, knocks, moved } = play(who, portrait);
    const name = `${who.name} ${who.setting} ${portrait ? 'upright' : 'sideways'}`;
    assert.deepEqual([walk.misses, walk.sparedN, walk.stamps, knocks], [0, 0, 0, 0], `${name}: misses, spared, stamps, knocks`);
    assert.equal(walk.phase, 'rest', `${name}: he reached the end of its stretch`);
    assert.ok(moved > 60, `${name}: he walked while it walked (${moved} frames)`);
    assert.equal(close.broke, true, `${name}: he held still through the closing and its stamp broke the wall`);
    assert.deepEqual([r.end, r.rescues, r.harms.length, r.stuck.length], ['shrine', 0, 0, 0], `${name}: end, rescues, harms, stuck`);
  }
});

test('the skill removed (the plant): every bot is stamped back', () => {
  for (const portrait of [false, true]) for (const who of BOTS) {
    const { walk, knocks } = play({ ...who, noGaitWait: true }, portrait);
    assert.ok(walk.stamps >= 1 && knocks >= 1, `${who.name} ${who.setting} ${portrait ? 'upright' : 'sideways'}: ${walk.stamps} stamps`);
    assert.equal(walk.sparedN, 1, 'its first miss was spared');
  }
});
