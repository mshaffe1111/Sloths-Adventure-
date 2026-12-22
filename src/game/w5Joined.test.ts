/**
 * WHAT WORLD 5's PIECES SHARE ONCE THEY ARE JOINED (ENG-W5JOIN, 12-22): rules one lane made that another lane's pieces must keep too.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { CHAIR_TOY } from './direct/chairsHarness.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';

const LOW = 1100, HIGH = 880, THIN = 24;
/** the feast's blocks on a thin upper floor (700..3900) over a lower road */
const layout = (_s: Setting): DirectLayout => ({
  width: 4600, height: 1500, spawn: { x: 160, floor: LOW }, exit: { x: 4400, floor: LOW },
  beats: [
    { name: 'low', x0: 0, x1: 4600, floors: [{ x0: 0, x1: 4600, y: LOW, style: 'moss_stone' }] },
    {
      name: 'high', x0: 700, x1: 3900, floors: [{ x0: 700, x1: 3900, y: HIGH, style: 'moss_stone', thin: THIN }],
      cubes: [{ x: 1000, floor: HIGH }], cream: [{ x0: 1400, x1: 1600, floor: HIGH }], beetles: [{ x: 2100, floor: HIGH }], sniffs: [{ x: 2700, floor: HIGH }],
    },
  ],
});
for (const s of ['normal', 'easy'] as const) test(`${s}: the feast's cubes, cream, beetles and cakes on a thin floor never wall off the road under it (ENG-W5C's rule, ENG-W5D's pieces)`, () => {
  const sim = chairToy(CHAIR_TOY, layout, s);
  assert.equal(sim.platforms.filter((q) => q.art === 'kit').length, 4);
  sim.stand(600, LOW);
  for (let i = 0; i < 30 * 20 && sim.p.x < 4000; i++) sim.frame({ right: true });
  assert.ok(sim.p.x >= 4000, `stopped at x ${sim.p.x.toFixed(0)}`);
});
