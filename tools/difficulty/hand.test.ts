/**
 * tools/difficulty/hand.ts, the human hand (the lead, 2026-12-23: "a test with one planted trap (5-7's vine at x 2114 before the cure) and one fair leap"),
 * on bare worlds of its own, so no level's change moves it:
 *   - THE TRAP is the top of 5-7 as it stood on 12-22: three leaps along boughs at one height, a vine's top right at the take-off edge. The bots crossed it;
 *     DIRECT-57's own hand fell 52 times in 100 (an ordinary one) and 68 (a child). The same leaps with the vine 80 px back are the cure
 *   - THE FAIR LEAP is one plain hop between two banks
 *   - NO FLIP: the first version meant two jumps from 101 px up and never at 100, and 5-7's last leap read 58 in 100 missed at one and 0 at the other
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cross, goingOf, HANDS, misses, say, type Who } from './hand.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import type { DirectLayout } from '../../src/game/direct/lay.ts';
import { TWO_WATERS_TOY } from '../../src/game/direct/swimHarness.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import type { W5Moon } from '../../src/game/w5Moon.ts';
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

test('no flip: up to a ledge 60 to 140 px over him, across 128 px, the misses never move by more than 15 in 100 between two heights 8 px apart; the higher half is no trap', () => {
  for (const who of ['ordinary', 'child'] as Who[]) {
    const at = [60, 68, 76, 84, 92, 100, 108, 116, 124, 132, 140].map((h) => misses(cross(world([bough(1, 1000, 1600, 900), bough(2, 1728, 1798, 900 - h)]), [{ x: 1580, y: 900 }, { x: 1763, y: 900 - h }], who, 'normal', 300)) / 300);
    console.log(`  ${who} ${at.map((q) => Math.round(100 * q)).join(' ')}`);
    at.slice(1).forEach((q, i) => assert.ok(Math.abs(q - at[i]) <= 0.15, `${who}, ${68 + 8 * i} px: ${at[i]} to ${q}`));
    assert.ok(Math.max(...at) <= 0.3, `${who}: ${at}`);
  }
});

test("in a room he reads a flower by its own clock (DIRECT-59: version 1 read the stage's, and saw a light going that had just come): on 5-9, its flowers started again at moments of their own", () => {
  const sim = new RealPlay('5-9', 1), moon = (sim.e as unknown as { w5: { moon: W5Moon } }).w5.moon, going = goingOf(sim, 'normal');
  const only = moon.moons.flatMap((m) => (m.dark || m.follow ? [] : m.steps.filter((s) => (s.petal === undefined) !== (s.bark === undefined)).map((s) => ({ m, s, q: sim.platforms.find((p) => p.id === (s.petal ?? s.bark))! }))));
  assert.ok(only.length >= 3, `${only.length} steps that come and go`);
  let seen = 0;
  for (let k = 0; k < 60; k++) {
    moon.t = k * 0.35;
    if (k % 7 === 3) { const m = only[k % only.length].m; moon.restartRoom({ x0: Math.min(...m.steps.map((s) => s.x)) - 60, x1: Math.max(...m.steps.map((s) => s.x)) + 60, y0: -1e5, y1: 1e5 }); }
    for (const { m, s, q } of only) { const want = moon.breath(m).phase === (s.petal === undefined ? 'coming' : 'going'); seen += +want; assert.equal(going(q), want, `${k} s ${s.x}`); }
  }
  assert.ok(seen > 5);
});

test('the same crossing and seed is the same number every time, a floor under it makes a miss a `low`, and a place with no floor is said so', () => {
  const a = cross(top57(2114), LEAPS, 'ordinary', 'normal', 40), b = cross(top57(2114), LEAPS, 'ordinary', 'normal', 40);
  assert.deepEqual(a, b);
  const under = world([bough(1, 1670, 2120), bough(2, 2332, 2382), bough(5, 1600, 3000, 860)], [{ id: 7, x: 2114, topY: 580, bottomY: 854, swaySpeed: 1.1, swayPhase: 2.36, vineType: 'tree_climb' } as unknown as Vine]);
  const c = cross(under, LEAPS.slice(0, 2), 'ordinary', 'normal', 40);
  assert.ok(c.low > 5 && c.fell === 0, JSON.stringify(c));
  assert.throws(() => cross(top57(null), [{ x: 100, y: 100 }, LEAPS[1]], 'sure', 'normal', 1), /no floor at 100,100/);
});

// (DIRECT-65, 12-23: gray water has him 36 px under its top, a heart gone and back on his bank. Version 1.1 looked for 130 px or a lost life: on Normal it saw none of
//  the first four, on Easy none at all, and called a gap nobody can cross `got nowhere`)
test('a fall into gray water is a fall, every one of them, on both settings: planted, a gray no jump crosses, `fell` each time and never `got nowhere`; a hop over 90 px of it is no miss', () => {
  const lay = (gap: number): DirectLayout => ({ width: 2600, height: 1400, spawn: { x: 170, floor: 770 }, exit: { x: 2400, floor: 770 }, beats: [{ name: 'gray', x0: 0, x1: 2600, floors: [{ x0: 0, x1: 1000, y: 770 }, { x0: 1000 + gap, x1: 2600, y: 770 }], flags: [{ x: 300, floor: 770 }], water: [{ kind: 'gray', x0: 1000, x1: 1000 + gap, y: 784, bed: 1044 }] }] });
  try {
    for (const setting of ['normal', 'easy'] as const) {
      setDifficulty(setting);
      for (const [gap, n] of [[90, 60], [900, 4], [900, 12]] as const) {
        DIRECT_LEVELS[TWO_WATERS_TOY] = { id: TWO_WATERS_TOY, layouts: [{ normal: lay(gap), easy: lay(gap) }] };
        withFixtureConfig(threadFixtureLevel(TWO_WATERS_TOY), () => {
          const sim = new RealPlay(TWO_WATERS_TOY, 1), r = cross(sim, [{ x: 980, y: 770 }, { x: 1040 + gap, y: 770 }], 'sure', setting, n);
          console.log(`  ${setting}, ${gap} px: ${say(r)}`);
          assert.deepEqual([r.fell, r.low, r.lost], gap === 90 ? [0, 0, 0] : [n, 0, 0], `${setting}, ${gap} px`);
          assert.ok(!Object.hasOwn(sim.e, 'pricedFall'), 'the level is left as it was');
        });
      }
    }
  } finally { delete DIRECT_LEVELS[TWO_WATERS_TOY]; setDifficulty('normal'); }
});
