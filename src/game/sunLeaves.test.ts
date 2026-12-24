/** UP OR ON? (sunLeaves.ts; ENG-W5T): the shadow folds the low leaves first, waits where it is told to, and a leaf that folds still holds whoever is on his way to it. Toy level played by the reading hand. */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Sun, SUN, sunFaults, type SunRow } from './sunLeaves.ts';
import { sunPlay } from '../../tools/inspect/sunGames.ts';

const row: SunRow = { floor: 1000, trees: [{ x: 100, y: 1000, foot: 200 }, { x: 900, y: 1000, foot: 690 }], leaves: [{ x: 300, y: 1000, way: 'on' }, { x: 300, y: 800, way: 'up' }, { x: 600, y: 1000, way: 'on' }] };
const run = (s: Sun, secs: number, thumb = true, over = -1) => { for (let i = 0; i < Math.round(secs * 30); i++) s.step(1 / 30, thumb, over); };

test('it waits for his thumb, then the low leaf goes and the one over it stays', () => {
  const s = new Sun(row);
  run(s, 3, false);
  assert.equal(s.foot, 200);
  assert.ok([0, 1, 2].every((i) => s.holds(i)));
  run(s, 100 / SUN.v + SUN.droop + 0.1);
  assert.deepEqual([0, 1, 2].map((i) => s.holds(i)), [false, true, true], 'low and near is shut; high at the same place, and low farther on, are open');
});
test('it comes no farther than the next tree lets it before he is there', () => {
  const s = new Sun(row); run(s, 60);
  assert.equal(s.foot, 690);
  assert.ok(s.holds(1), 'the high one is in the sun still');
  s.reach(1); run(s, SUN.looks - 0.1); assert.equal(s.foot, 690, 'and at the tree it gives him time to look');
  run(s, 1); assert.ok(s.foot > 690);
});
test('a leaf that folds waits for whoever is coming down on it, and not for ever', () => {
  const a = new Sun(row), b = new Sun(row), t = 100 / SUN.v + SUN.droop + 0.15;
  run(a, t); run(b, t, true, 0);
  assert.equal(a.holds(0), false); assert.equal(b.holds(0), true);
  run(b, SUN.waits + SUN.droop, true, 0); assert.equal(b.holds(0), false);
});
test('after a fall all is as it was when he came to his last tree', () => {
  const s = new Sun(row); run(s, 4); s.again();
  assert.equal(s.foot, 200); assert.ok(s.holds(0)); run(s, 2, false); assert.equal(s.foot, 200);
});
test('a row that cannot be played is named', () => { assert.deepEqual(sunFaults(row), []); assert.equal(sunFaults({ ...row, trees: [row.trees[0]] }).length, 1); });
test('the first fork twice: who looks loses nothing; who always goes low pays for it; who always goes up is safe, slower, and has no petals', () => {
  for (const react of [9, 15]) {
    const read = sunPlay('first', react, 'read', 1), on = sunPlay('first', react, 'on', 1), up = sunPlay('first', react, 'up', 1);
    assert.ok(read.home && on.home && up.home);
    assert.deepEqual([read.falls, up.falls], [0, 0]); assert.ok(on.falls >= 1, `on lost ${on.falls}`);
    assert.ok(read.petals > up.petals && read.t < up.t, `read ${read.t} s, up ${up.t} s`);
  }
});
