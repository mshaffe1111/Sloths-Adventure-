// diveTime: her dives in the quick route model (ENG-46A fault job C, 12-17): a ride's rise and the wait a great dive forces, a floor
import test from 'node:test';
import assert from 'node:assert/strict';
import { diveFloor, diveHolds } from './diveTime.ts';
import { GLIDE } from './glide.ts';
import { maxRise } from './protoCheck.ts';
import type { DiveRow } from './dive.ts';

const row = (x0: number, o: Partial<DiveRow> = {}, h = 600): DiveRow => ({
  from: { x: x0 + 100, y: 3000 }, to: { x: x0 + 100, y: 4000 }, width: 110, period: 9, offset: 2, tell: 1.6, dive: 1,
  wake: { x0, x1: x0 + 200, top: 4000 - h, bottom: 4000, time: 3.8 }, ...o,
});
// (his route at 100 px/s from x 0)
const own = (a: number, b: number) => (b - a) / 100;
const rise = (h: number) => h / GLIDE.liftMax;

test('no dives, a wake no higher than a jump, and a wake his route does not reach hold him nothing', () => {
  assert.equal(diveFloor({}, own, 0), 0);
  assert.equal(diveFloor({ dives: [row(1000, {}, Math.floor(maxRise()))] }, own, 0), 0);
  assert.equal(diveFloor({ dives: [row(1000)] }, () => NaN, 0), 0);
});

test('a ride on her cycle: its rise, less his own time across it (he can come to its lip as it blows: no wait is forced)', () => {
  assert.ok(Math.abs(diveFloor({ dives: [row(1000)] }, own, 0) - (rise(600) - 2)) < 1e-9);
  // (two dives over one column are one ride)
  assert.ok(Math.abs(diveFloor({ dives: [row(1000), row(1000, { offset: 6 })] }, own, 0) - (rise(600) - 2)) < 1e-9);
});

test('a great dive forces its tell and dive from his mark, and the hold pushes the next ride back', () => {
  const great = row(1000, { once: { at: 900, above: 3300, spire: { x: 1500, y: 2900 } }, period: 0, offset: 0, tell: 2, dive: 1.2, wake: { x0: 1000, x1: 1200, top: 3400, bottom: 4000, time: 5.8 } });
  const h = diveHolds({ dives: [great, row(3000)] }, own, 0);
  assert.equal(h.length, 2);
  // (armed at 9 s, it blows at 12.2 s; he is at its lip at 10 s: 2.2 s of wait, then the rise, less his 2 s across)
  assert.ok(Math.abs(h[0].wait - 2.2) < 1e-9 && Math.abs(h[0].seconds - (2.2 + rise(600) - 2)) < 1e-9, JSON.stringify(h[0]));
  assert.ok(Math.abs(h[1].arrive - (30 + h[0].seconds)) < 1e-9, 'the next ride is reached that much later');
});

test('the time model reads her dives from the pieces alone: each ride\'s rise once per column, a great dive\'s forced tell and dive', async () => {
  const { diveSeconds } = await import('./diveTime.ts');
  assert.equal(diveSeconds([], 200), 0);
  assert.ok(Math.abs(diveSeconds([row(1000), row(1000, { offset: 6 }), row(3000)], 200) - 2 * rise(600)) < 1e-9);
  const great = row(1000, { once: { at: 900, above: 3300, spire: { x: 1500, y: 2900 } }, tell: 2, dive: 1.2 });
  // (100 px from his mark to its lip at 200 px/s: 0.5 s of the 3.2 walked)
  assert.ok(Math.abs(diveSeconds([great], 200) - (rise(600) + 2.7)) < 1e-9);
  const { playedDiveSeconds, MODEL_TYPICAL, walkSpeed } = await import('./stageTime.ts');
  const { diveWaitSeconds } = await import('./diveTime.ts');
  const st = { dives: [row(1000), great] } as never;
  // (and his mean wait for the ride on her cycle to come round, diveWaitSeconds (ENG-46E); none for the great dive)
  assert.ok(diveWaitSeconds([row(1000), great]) > 1, 'the ride on her cycle is waited for');
  assert.ok(Math.abs(playedDiveSeconds(st) - diveSeconds([row(1000), great], walkSpeed(MODEL_TYPICAL)) - diveWaitSeconds([row(1000), great])) < 1e-9);
});
