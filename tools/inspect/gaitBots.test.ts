/**
 * STEP WHEN IT STEPS (ENG-33B K5; gait.ts): the bots on the walking giant's toy row (src/game/direct/gaitHarness.ts), played in the
 * real engine by the first-timer and every tier bot, Easy and Normal.
 *   - With the skill (firsttimer.ts gaitWait: he moves only while it walks, reading its head a stopReact late; he follows behind it
 *     and stops on the prints it has left, as the frogs do; he keeps off a shadowed print): every bot follows the first giant down its
 *     stretch, passes UNDER the second that walks toward him, stands through the closing's hold, and walks out through the wall its
 *     last stamp broke. No miss, no stamp, no foot on him, no rescue, no harm.
 *   - The listening half REMOVED (noGaitWait, the plant): every bot is stamped back.
 *   - Keeping off a shadowed print REMOVED (noFootDodge, the plant): feet come down on the bots.
 *   - ACROSS A REST AND A WAKE (ENG-33D, the rest-and-wake row: one body over three stretches): every bot follows it, comes on as it
 *     lies down, waits behind it as it gets up, follows it again and holds still through its closing. The listening half removed: stamped.
 */
import '../../src/game/headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GAIT_TOY, REST, REST_LEVEL } from '../../src/game/direct/gaitHarness.ts';
import { withGaitToy } from '../../src/game/direct/gaitPlayHarness.ts';
import { has, rearmost, type GaitPiece } from '../../src/game/pieces/gaitPiece.ts';
import type { RealPlay } from '../../src/game/realPlay.ts';
import { firstTimer, FT_ADULT, FT_CHILD, FT_CHILD_EASY, FT_EXPERT, FT_KID, FT_MIDDLE, FT_MIDDLE_EASY, type FirstTimer } from './firsttimer.ts';

const BOTS: FirstTimer[] = [FT_ADULT, FT_KID, FT_CHILD, FT_CHILD_EASY, FT_MIDDLE, FT_MIDDLE_EASY, FT_EXPERT];

function play(who: FirstTimer, portrait = false) {
  return withGaitToy(() => {
    let piece: GaitPiece | undefined;
    let moved = 0, stood = 0, onPrint = 0;
    const r = firstTimer(GAIT_TOY, 1, who, { cap: 360, portrait, onFrame(sim: RealPlay) {
      piece ??= (sim.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait');
      const walk = piece!.runs[0];
      if (walk.s.phase === 'walk' && sim.p.grounded && Math.abs(sim.p.vx) > 25) moved++;
      // (where he stands through its stops on the stretch he follows it: on a print it has left, as the frogs do?)
      if (walk.s.phase === 'stop' && sim.p.grounded && Math.abs(sim.p.vx) < 5) {
        stood++;
        if (walk.used.some((ux) => Math.abs(ux - sim.p.x) <= 30 && ux < rearmost(walk))) onPrint++;
      }
    } });
    const [walk, under, close] = piece!.runs;
    return { r, walk, under, close: close.s, knocks: piece!.knocks.length, moved, stood, onPrint };
  });
}

test('with the skill every bot steps when it steps, follows behind it and stops on the prints it has left, passes under the one that comes toward him, and holds still through the closing: no miss, no stamp, NO FOOT ON HIM, no rescue, out through the broken wall (Easy and Normal, sideways and upright)', () => {
  for (const portrait of [false, true]) for (const who of BOTS) {
    const { r, walk, under, close, knocks, moved, stood, onPrint } = play(who, portrait);
    const name = `${who.name} ${who.setting} ${portrait ? 'upright' : 'sideways'}`;
    assert.deepEqual([walk.s.misses + under.s.misses, walk.s.sparedN + under.s.sparedN, walk.s.stamps + under.s.stamps, walk.trod, under.trod, knocks], [0, 0, 0, 0, 0, 0], `${name}: misses, spared, stamps, feet on him following, feet on him under it, knocks`);
    assert.deepEqual([walk.s.phase, under.s.phase], ['rest', 'rest'], `${name}: he reached the end of both stretches`);
    assert.ok(moved > 60, `${name}: he walked while it walked (${moved} frames)`);
    assert.ok(onPrint >= 60 && onPrint <= stood, `${name}: he stood on a print it had left for ${onPrint} of his ${stood} still frames in its stops`);
    assert.equal(close.broke, true, `${name}: he held still through the closing and its stamp broke the wall`);
    assert.deepEqual([r.end, r.rescues, r.harms.length, r.stuck.length], ['shrine', 0, 0, 0], `${name}: end, rescues, harms, stuck`);
  }
});

test('the listening skill removed (the plant): every bot is stamped back', () => {
  for (const who of BOTS) {
    const { walk, under, knocks } = play({ ...who, noGaitWait: true });
    assert.ok(walk.s.stamps + under.s.stamps >= 1 && knocks >= 1, `${who.name} ${who.setting}: ${walk.s.stamps + under.s.stamps} stamps`);
  }
});

test('keeping off a shadowed print removed (the plant: he ignores the shadow and walks into the next landing): feet come down on the bots', () => {
  let feet = 0, tiers = 0;
  for (const who of BOTS) {
    const { walk, under } = play({ ...who, noFootDodge: true });
    feet += walk.trod + under.trod;
    if (walk.trod + under.trod) tiers++;
  }
  assert.ok(tiers >= 3 && feet >= 5, `${feet} feet on ${tiers} of ${BOTS.length} tiers`);
});

/** the rest-and-wake row (gaitHarness.ts REST_LEVEL): ONE body that walks, lies down, gets up, walks on and closes */
function playRest(who: FirstTimer, portrait = false) {
  return withGaitToy(() => {
    let piece: GaitPiece | undefined;
    let notOne = 0, wokeX = NaN, wokeRear = NaN, lay = 0;
    const r = firstTimer(GAIT_TOY, 1, who, { cap: 360, portrait, onFrame(sim: RealPlay) {
      piece ??= (sim.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait');
      const [one, two, three] = piece!.runs;
      if (three.s.phase !== 'gone' && piece!.runs.filter((q) => has(q)).length !== 1) notOne++;
      if (one.s.phase === 'settle' || one.s.phase === 'asleep') lay++;
      if (Number.isNaN(wokeX) && two.s.phase === 'rise') { wokeX = sim.p.x; wokeRear = rearmost(two); }
    } });
    return { r, runs: piece!.runs, knocks: piece!.knocks.length, notOne, wokeX, wokeRear, lay };
  }, REST_LEVEL);
}

test('ACROSS A REST AND A WAKE: every bot follows the one body to its path\'s end, comes on as it lies down, keeps behind it as it gets up, follows it again and holds still through its closing: no miss, no stamp, no foot on him, no rescue, never stuck, out through the wall (Easy and Normal, sideways and upright)', () => {
  for (const portrait of [false, true]) for (const who of BOTS) {
    const { r, runs, knocks, notOne, wokeX, wokeRear, lay } = playRest(who, portrait);
    const name = `${who.name} ${who.setting} ${portrait ? 'upright' : 'sideways'}`;
    const all = (k: 'misses' | 'sparedN' | 'stamps') => runs.reduce((n, q) => n + q.s[k], 0);
    assert.deepEqual([all('misses'), all('sparedN'), all('stamps'), runs.reduce((n, q) => n + q.trod, 0), knocks], [0, 0, 0, 0, 0], `${name}: misses, spared, stamps, feet on him, knocks`);
    assert.equal(notOne, 0, `${name}: one giant on the screen every frame until it was gone`);
    assert.ok(lay > 0, `${name}: he saw it begin to lie down`);
    assert.ok(wokeX >= REST.two.from && wokeX < wokeRear, `${name}: it got up as he came to its second stretch, and he was behind its feet (he at ${wokeX.toFixed(0)}, its hindmost foot at ${wokeRear})`);
    assert.equal(runs[2].s.broke, true, `${name}: its closing's stamp broke the wall`);
    assert.deepEqual([r.end, r.rescues, r.harms.length, r.stuck.length], ['shrine', 0, 0, 0], `${name}: end, rescues, harms, stuck`);
  }
});

test('across the rest and the wake with the listening skill removed (the plant): every bot is heard and none gets through clean; all but one tier is stamped back', () => {
  let stamped = 0;
  for (const who of BOTS) {
    const { r, runs, knocks } = playRest({ ...who, noGaitWait: true });
    const misses = runs.reduce((n, q) => n + q.s.misses, 0), stamps = runs.reduce((n, q) => n + q.s.stamps, 0);
    assert.ok(misses >= 2 && (stamps >= 1 || r.rescues >= 1), `${who.name} ${who.setting}: ${misses} misses, ${stamps} stamps, ${r.rescues} rescues`);
    if (stamps >= 1 && knocks >= 1) stamped++;
  }
  assert.ok(stamped >= BOTS.length - 1, `${stamped} of ${BOTS.length} tiers stamped back`);
});
