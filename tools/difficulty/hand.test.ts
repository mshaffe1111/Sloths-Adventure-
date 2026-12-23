/**
 * tools/difficulty/hand.ts, the human hand (the lead, 2026-12-23: "a test with one planted trap (5-7's vine at x 2114 before the cure) and one fair leap"),
 * on bare worlds of its own, so no level's change moves it:
 *   - THE TRAP is the top of 5-7 as it stood on 12-22: three leaps along boughs at one height, a vine's top right at the take-off edge. The bots crossed it;
 *     DIRECT-57's own hand fell 52 times in 100 (an ordinary one) and 68 (a child). The same leaps with the vine 80 px back are the cure
 *   - THE FAIR LEAP is one plain hop between two banks
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cross, HANDS, misses, say, type Who } from './hand.ts';
import { RealPlay } from '../../src/game/realPlay.ts';
import type { Platform, Vine } from '../../src/game/types.ts';

const N = 120, Y = 610;
const bough = (id: number, x0: number, x1: number, y = Y, height = 34): Platform => ({ id, x: x0, y, width: x1 - x0, height, type: 'solid', style: 'branch' }) as unknown as Platform;
const world = (platforms: Platform[], vines: Vine[] = []): RealPlay => { const sim = new RealPlay('5-7', 1); sim.bare(platforms, vines); return sim; };
const top57 = (vineX: number | null): RealPlay => world([bough(1, 1670, 2120), bough(2, 2332, 2382), bough(3, 2586, 2648), bough(4, 2854, 3300)],
  vineX === null ? [] : [{ id: 7, x: vineX, topY: 580, bottomY: 854, swaySpeed: 1.1, swayPhase: 2.36, vineType: 'tree_climb' } as unknown as Vine]);
const LEAPS = [{ x: 2100, y: Y }, { x: 2357, y: Y }, { x: 2617, y: Y }, { x: 2900, y: Y }];
const share = (sim: RealPlay, spots: typeof LEAPS, who: Who): number => { const r = cross(sim, spots, who, 'normal', N); console.log(`  ${say(r)}`); return misses(r) / N; };

test("the planted trap, 5-7's vine at the take-off edge: an ordinary hand and a child miss about half or more, a sure one hardly ever; with the vine 80 px back the ordinary hand is over", () => {
  const trap = { sure: share(top57(2114), LEAPS, 'sure'), ordinary: share(top57(2114), LEAPS, 'ordinary'), child: share(top57(2114), LEAPS, 'child') };
  assert.ok(trap.ordinary >= 0.35 && trap.child >= 0.45, JSON.stringify(trap));
  assert.ok(trap.sure <= 0.1, JSON.stringify(trap));
  const cured = share(top57(2034), LEAPS, 'ordinary');
  assert.ok(cured <= 0.1 && cured < trap.ordinary / 3, `${cured}`);
});

test('the fair leap, a plain hop of 90 px between two banks: no hand misses it more than now and then; planted, a gap no jump crosses, every hand misses', () => {
  const banks = (gap: number) => world([bough(1, 1000, 1600, Y, 400), bough(2, 1600 + gap, 2400 + gap, Y, 400)]), spots = (gap: number) => [{ x: 1580, y: Y }, { x: 1640 + gap, y: Y }];
  for (const who of Object.keys(HANDS) as Who[]) assert.ok(share(banks(90), spots(90), who) <= 0.05, who);
  assert.equal(share(banks(1400), spots(1400), 'sure'), 1);
});

test('the same crossing and seed is the same number every time, a floor under it makes a miss a `low`, and a place with no floor is said so', () => {
  const a = cross(top57(2114), LEAPS, 'ordinary', 'normal', 40), b = cross(top57(2114), LEAPS, 'ordinary', 'normal', 40);
  assert.deepEqual(a, b);
  const under = world([bough(1, 1670, 2120), bough(2, 2332, 2382), bough(5, 1600, 3000, 860)], [{ id: 7, x: 2114, topY: 580, bottomY: 854, swaySpeed: 1.1, swayPhase: 2.36, vineType: 'tree_climb' } as unknown as Vine]);
  const c = cross(under, LEAPS.slice(0, 2), 'ordinary', 'normal', 40);
  assert.ok(c.low > 5 && c.fell === 0, JSON.stringify(c));
  assert.throws(() => cross(top57(null), [{ x: 100, y: 100 }, LEAPS[1]], 'sure', 'normal', 1), /no floor at 100,100/);
});
