import test from 'node:test';
import assert from 'node:assert/strict';
import { SKY, skyStop, skyPull, skyZoom, skyBloom, skyStars, skyWake, type GlowSky } from './glowSky.ts';

// a lip 600-760 at feet 2000 over a grotto 400-1500 wide (no stage: the sky is data any stage's dark may carry)
const sky: GlowSky = { lip: { x0: 600, x1: 760, y: 2000 }, x0: 400, x1: 1500, top: 2000 - SKY.above, bottom: 2000 + SKY.below };

test('the sky: a stop ON the named lip wakes it; a stop anywhere else never does', () => {
  assert.equal(skyStop(sky, 680, 2000), true, 'on the lip');
  assert.equal(skyStop(sky, 600, 2000), true, 'at its left end');
  assert.equal(skyStop(sky, 900, 2000), false, 'past its end');
  assert.equal(skyStop(sky, 680, 2210), false, 'on the shelf under it');
  assert.equal(skyStop(sky, 680, 1950), false, 'over it (in the air)');
});

test('the sky wakes ALL at once on the stop, never before (the engine\'s step, as a pure fold)', () => {
  // walking across the lip, then standing still: nothing wakes until GLOW_STILL of stillness ON the lip; then every light at that one moment
  const lights = [{ x: 500, y: 1500, sleep: true, id: 1 }, { x: 1400, y: 3000, sleep: true, id: 2 }, { x: 900, y: 2600, sleep: true, id: 3 }, { x: 700, y: 1900, id: 4 }];
  let st = { still: 0, at: undefined as number | undefined };
  const woke = new Map<number, number>();
  const dt = 1 / 30;
  let t = 0;
  // moving: never
  for (let i = 0; i < 60; i++, t += dt) st = skyWake(sky, st, { x: 600 + i * 2, feet: 2000, still: false }, t, lights, woke, dt);
  assert.equal(st.at, undefined, 'moving on the lip wakes nothing');
  assert.equal(woke.size, 0);
  // standing still off the lip: never
  for (let i = 0; i < 60; i++, t += dt) st = skyWake(sky, st, { x: 1000, feet: 2000, still: true }, t, lights, woke, dt);
  assert.equal(st.at, undefined, 'a stop off the lip wakes nothing');
  st = { still: 0, at: undefined };
  // standing still on it: just under GLOW_STILL, nothing; at it, everything at once
  const t0 = t;
  for (; t - t0 < SKY.still - 2 * dt; t += dt) st = skyWake(sky, st, { x: 680, feet: 2000, still: true }, t, lights, woke, dt);
  assert.equal(st.at, undefined, 'not before the stop has lasted');
  for (let i = 0; i < 4; i++, t += dt) st = skyWake(sky, st, { x: 680, feet: 2000, still: true }, t, lights, woke, dt);
  assert.ok(st.at !== undefined, 'woken by the stop');
  assert.deepEqual([...woke.keys()].sort(), [1, 2, 3], 'every sleeping light in the sky\'s dark, near or 1000 px down');
  assert.equal(new Set(woke.values()).size, 1, 'all at one moment (no ripple out by distance)');
  assert.equal([...woke.values()][0], st.at);
  // once woken it stays: a second stop changes nothing
  const at = st.at;
  for (let i = 0; i < 60; i++, t += dt) st = skyWake(sky, st, { x: 680, feet: 2000, still: true }, t, lights, woke, dt);
  assert.equal(st.at, at);
});

test('the camera pulls out while it wakes and comes back: eased, never a snap, home again', () => {
  assert.equal(skyZoom(undefined), 1, 'asleep: no pull');
  assert.equal(skyZoom(-0.1), 1);
  assert.equal(skyZoom(0), 1, 'starts from home');
  const end = SKY.pullIn + SKY.hold + SKY.pullOut;
  assert.ok(Math.abs(skyZoom(SKY.pullIn + SKY.hold / 2) - SKY.zoom) < 1e-9, 'held out at SKY.zoom');
  assert.equal(skyZoom(end), 1, 'home at the end');
  assert.equal(skyZoom(end + 10), 1, 'and stays home');
  // never a snap: no step bigger than a frame's share of the move
  let prev = skyZoom(0), worst = 0;
  for (let s = 1 / 30; s <= end + 0.5; s += 1 / 30) { const z = skyZoom(s); worst = Math.max(worst, Math.abs(z - prev)); prev = z; }
  assert.ok(worst < (1 - SKY.zoom) / 12, `largest step ${worst.toFixed(4)} per frame`);
  assert.ok(SKY.zoom >= 0.6 && SKY.zoom < 1, 'out, but not so far he is lost on a phone');
  assert.ok(skyPull(SKY.pullIn) === 1 && skyPull(0) === 0);
});

test('the sky\'s lights: thousands, inside its box, the same every time (seeded), and its bloom ramps on', () => {
  const a = skyStars(sky), b = skyStars(sky);
  assert.ok(a.length / 3 >= 1000, `${a.length / 3} lights`);
  assert.ok(a.length / 3 <= SKY.maxStars);
  assert.deepEqual(a, b, 'seeded: the same sky every load');
  for (let i = 0; i < a.length; i += 3) {
    assert.ok(a[i] >= sky.x0 && a[i] <= sky.x1 && a[i + 1] >= sky.top && a[i + 1] <= sky.bottom, `light ${i / 3} in the box`);
  }
  assert.equal(skyBloom(undefined), 0);
  assert.equal(skyBloom(0), 0);
  assert.ok(skyBloom(SKY.bloom / 2) > 0 && skyBloom(SKY.bloom / 2) < 1, 'ramps, never snaps on');
  assert.equal(skyBloom(SKY.bloom + 1), 1);
});
