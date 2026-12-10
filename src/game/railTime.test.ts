/**
 * railTime (REL-0109): the time models' floor under a roof-rail head asleep over dry leaves, read off the script's own numbers.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { railFloor, railHold, type RailHead } from './railTime.ts';
import { HUSH } from './hush.ts';
import { OLD_THORN } from './predators/world3.ts';

const head = (l0: number, l1: number): RailHead => ({ def: OLD_THORN, loop: [l0, l1] });
const L = HUSH.leaves;

test('a head over bare floor, or whose loop is not wholly over one strip of leaves, holds him nothing', () => {
  assert.equal(railHold(head(1000, 1400), []), null, 'no leaves');
  assert.equal(railHold(head(1000, 1400), [{ x0: 1450, x1: 2000, y: 0 }]), null, 'leaves past its loop');
  assert.equal(railHold(head(1000, 1400), [{ x0: 900, x1: 1100, y: 0 }, { x0: 1300, x1: 1600, y: 0 }]), null, 'a bare gap under its loop');
  assert.equal(railHold({ def: { ...OLD_THORN, rail: undefined }, loop: [1000, 1400] }, [{ x0: 0, x1: 3000, y: 0 }]), null, 'not a rail head');
  assert.equal(railFloor([head(1000, 1400)], [], () => 0), 0);
});

test('a head asleep over leaves holds him for its creep band, its look and its drift, each from the script', () => {
  const h = railHold(head(1000, 1400), [{ x0: 0, x1: 3000, y: 0 }])!;
  assert.deepEqual([h.x0, h.x1], [1200 - L.walk, 1200 + L.walk], 'the band: a walk\'s reach either side of the loop\'s middle');
  const want = (2 * L.walk) / L.creepV + OLD_THORN.hears! + (L.creep - L.step) / OLD_THORN.speed.rest;
  assert.ok(Math.abs(h.seconds - want) < 1e-9, `${h.seconds} vs ${want}`);
  // (clipped to its strip)
  const c = railHold(head(1000, 1400), [{ x0: 1000, x1: 1400, y: 0 }])!;
  assert.deepEqual([c.x0, c.x1], [1000, 1400]);
  // (Easy hears less: the band and the drift shrink by rail.easyHear)
  const e = railHold(head(1000, 1400), [{ x0: 0, x1: 3000, y: 0 }], true)!;
  assert.ok(e.seconds < h.seconds && e.x1 - e.x0 === 2 * L.walk * OLD_THORN.rail!.easyHear);
});

test('the floor adds only what the script holds over the model\'s own time on the band, never less than 0, and nothing off the route', () => {
  const strips = [{ x0: 0, x1: 3000, y: 0 }];
  const h = railHold(head(1000, 1400), strips)!;
  assert.ok(Math.abs(railFloor([head(1000, 1400)], strips, () => 2) - (h.seconds - 2)) < 1e-9);
  assert.equal(railFloor([head(1000, 1400)], strips, () => h.seconds + 5), 0);
  assert.equal(railFloor([head(1000, 1400)], strips, () => NaN), 0, 'a route that does not cross the band');
});
