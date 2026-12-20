/**
 * hornTime: a horn lookout's hold on him (ENG-48D; 4-8's stageQuality typical 122 s < 125 and rollGuard quick 118 s < 120, while every
 * real run waits behind the falling water for it to turn away: the kid's quickest stood 32 s there). Each open leg, veil to veil, inside
 * one turn-away; the rest of the time behind the water. Pure rows, worked by hand from the lookout's own clock.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { hornHold, hornSeconds, hornStretch } from './hornTime.ts';
import { HORN, type Capuchin } from './capuchin.ts';

const near = (a: number, b: number, what: string, eps = 0.05) => assert.ok(Math.abs(a - b) < eps, `${what}: ${a} vs ${b}`);
/** a horn lookout over 0..x1 (look 3 s, away 4 s, capuchin.ts HORN), its floor at y 880 */
const horn = (x1: number, o: Partial<NonNullable<Capuchin['horn']>> = {}): Capuchin => ({
  job: 'lookout', x: x1 + 300, y: 600, x0: 0, x1, collar: true,
  horn: { look: HORN.look, away: HORN.away, offset: 0, ground: 880, warn: HORN.warn, fumble: x1 + 20, ...o },
});
const veil = (x: number) => ({ x, width: 100, bottom: 880, veil: true });
// (he walks 100 px a second)
const walk = (a: number, b: number) => (b - a) / 100;

test('the stretch: open legs between the veils over its floor; a veil off its floor or a plain fall is no cover; the fumble ends it', () => {
  assert.deepEqual(hornStretch(horn(1000), [veil(300), veil(700)]), [[0, 300, true], [300, 400, false], [400, 700, true], [700, 800, false], [800, 1000, true]]);
  assert.deepEqual(hornStretch(horn(1000), [{ ...veil(300), bottom: 500 }, { ...veil(700), veil: false }]), [[0, 1000, true]]);
  assert.deepEqual(hornStretch(horn(1000, { fumble: 600 }), [veil(300)]), [[0, 300, true], [300, 400, false], [400, 600, true]]);
});

test('one open leg that fits a turn-away: no hold at the best arrival; on average, the wait for a turn-away with the leg still in it', () => {
  // (a 2 s leg in a 7 s cycle (3 watching, 4 away): he can set off at any point of the first 2 s of a turn-away; arriving elsewhere he
  //  waits until the next one starts. By hand: the 2 s of good arrivals wait 0; the other 5 s wait (from u) to the next turn-away's start
  //  at 3 s: arrivals in its last 2 s of away (u 5..7) wait 3 + (7 - u) .. 3; in the watch (u 0..3) wait 3 - u. Mean = (∫0..3 (3-u) du +
  //  ∫5..7 (10 - u) du) / 7 = (4.5 + 8) / 7)
  const h = hornHold(horn(200), [], walk);
  near(h.best, 0, 'best');
  near(h.mean, 12.5 / 7, 'mean');
});

test('two open legs that do not fit one turn-away together: at the best arrival he waits once behind the veil for the next', () => {
  // (legs of 3 s each, a 1 s veil between. Best: he sets off with exactly 3 s of a turn-away left, so the first leg ends as it turns back;
  //  the veil, walked in the watch, takes 1 s of its 3; he waits the other 2 s behind the water, then the second leg opens the next turn-away)
  const h = hornHold(horn(700), [veil(300)], walk);
  near(h.best, HORN.look - 1, 'best: the rest of one watch waited out behind the veil');
  assert.ok(h.mean > h.best, 'the mean waits longer than the best');
});

test('summed over the stage: every horn lookout, a lookout with no horn none; nothing on a stage without World 4', () => {
  const st = { proto: { w4: { monkeys: [horn(700), { job: 'lookout', x: 0, y: 0, x0: 0, x1: 500 } as Capuchin], falls: [veil(300)] } } };
  near(hornSeconds(st, walk, 'best'), HORN.look - 1, 'one horn lookout');
  near(hornSeconds({}, walk, 'mean'), 0, 'none');
});
