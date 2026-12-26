/**
 * WORLD 5'S PIECES ON A THIN FLOOR WITH A ROAD UNDER IT (DIRECT-57's find, 12-22; ENG-W5C): a hop prop, a soft bed, the trolley's seat, a
 * polite chair and a dining piece are blocks laid from their top down; over a floor that reaches the world's bed they go down to the bed as
 * before, over a THIN floor they stop at that floor, so they never wall off the road under it. In the real engine, both settings: he walks
 * the lower road under all of them, and above each still stops him from the side and holds him on its top.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { CHAIR_TOY } from './direct/chairsHarness.ts';
import { WALL_H } from './physics.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import type { Platform } from './types.ts';

const LOW = 1100, HIGH = 880, THIN = 24;
/** the upper storey (thin, 700..3900) over the lower road, with one of each piece on it */
const layout = (thin: number | undefined) => (_s: Setting): DirectLayout => ({
  width: 4600, height: 1500, spawn: { x: 160, floor: LOW }, exit: { x: 4400, floor: LOW },
  beats: [
    { name: 'low', x0: 0, x1: 4600, floors: [{ x0: 0, x1: 4600, y: LOW, style: 'moss_stone' }] },
    {
      name: 'high', x0: 700, x1: 3900, floors: [{ x0: 700, x1: 3900, y: HIGH, style: 'moss_stone', ...(thin ? { thin } : {}) }],
      props: [{ kind: 'pot', x: 900, floor: HIGH }, { kind: 'cup', x: 1020, floor: HIGH }, { kind: 'rug', x: 1150, floor: HIGH }],
      softBeds: [{ kind: 'bolster', x: 1400, floor: HIGH }],
      trolleys: [{ x0: 1800, x1: 2150, floor: HIGH, home: 'right' }],
      chairs: [{ x0: 2500, x1: 2900, floor: HIGH, at: [2650], lane: 'left' }],
      dining: [{ kind: 'table', x0: 3200, x1: 3400, floor: HIGH, tier: 1 }, { kind: 'back', x: 3500, floor: HIGH, tier: 2 }, { kind: 'seat', x: 3547, floor: HIGH }, { kind: 'back', x: 3594, floor: HIGH, tier: 2 }],
    },
  ],
});
const pieces = (ps: readonly Platform[]) => ps.filter((q) => q.art === 'kit');

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: he walks the lower road right under every piece on a thin floor`, () => {
    const sim = chairToy(CHAIR_TOY, layout(THIN), s);
    sim.stand(600, LOW);
    for (let i = 0; i < 30 * 20 && sim.p.x < 4000; i++) sim.frame({ right: true });
    assert.ok(sim.p.x >= 4000, `stopped at x ${sim.p.x.toFixed(0)}`);
  });
  test(`${s}: above, each still stops him from the side, and holds him on its top`, () => {
    const sim = chairToy(CHAIR_TOY, layout(THIN), s);
    for (const [what, x] of [['pot', 900], ['cup', 1020], ['table', 3300]] as const) {
      const q = pieces(sim.platforms).find((k) => x > k.x && x < k.x + k.width)!;
      sim.stand(q.x - 60, HIGH);
      for (let i = 0; i < 30; i++) sim.frame({ right: true });
      assert.ok(sim.p.x + 19 <= q.x + 1.5, `${what}: walked into it (${sim.p.x.toFixed(0)}, its side ${q.x.toFixed(0)})`);
      sim.stand(q.x + q.width / 2, q.y);
      for (let i = 0; i < 10; i++) sim.frame();
      assert.ok(Math.abs(sim.p.y - q.y) < 1, `${what}: on its top`);
    }
  });
}
test('every block stops at the thin floor (or is just tall enough to be solid from the side), never in the road under it; over a floor to the bed it goes to the bed as before', () => {
  const all = (thin?: number) => pieces(chairToy(CHAIR_TOY, layout(thin), 'normal').stage.platforms);
  const thin = all(THIN), deep = all();
  assert.equal(thin.length, 12);
  for (const q of thin) assert.ok(q.height >= WALL_H && q.y + q.height <= Math.max(HIGH + THIN, q.y + WALL_H) + 0.01, `${q.x}: down to ${q.y + q.height}`);
  for (const q of deep) if (q.height > 100) assert.ok(q.y + q.height >= 1500, `${q.x}: to the bed`);
});
