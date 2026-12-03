import test from 'node:test';
import assert from 'node:assert/strict';
import { SKY, skyStop, skyPull, skyZoom, skyBloom, skyStars, skyWake, skyLook, skyLetGo, skyShade, skyHoles, roofShare, type GlowSky } from './glowSky.ts';
import { HERO_HEAD, RUN } from './cameraFollow.ts';
import { PHYS } from './physics.ts';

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

// the views at the HELD moment (the real page's numbers, sky.mjs on 3-1: upright 412x915 pulled out to zoom 0.655, his feet 0.40 down the
// view; sideways 915x412 at its home zoom 0.763, his feet 0.72 down it, looking up); the view centred on him across
const held = SKY.pullIn + SKY.hold / 2;
const him = { x: 680, feet: 2000 };
const upright = (feetAt: number) => { const w = 412 / 0.655, h = 915 / 0.655; return { x: him.x - w / 2, y: him.feet - feetAt * h, w, h }; };
const sideHome = () => { const w = 915 / 0.763, h = 412 / 0.763; return { x: him.x - w / 2, y: him.feet - 0.72 * h, w, h }; };

test('the stars are a ROOF: at the held moment most of the lights on screen sit in the view\'s top third, upright and sideways', () => {
  const stars = skyStars(sky);
  for (const fa of [0.4, 0.45, 0.5]) {
    const v = upright(fa), share = roofShare(stars, v);
    assert.ok(share >= 0.6, `upright (feet ${fa} down): ${(share * 100).toFixed(0)}% of the lights on screen in its top third`);
  }
  const home = sideHome();
  const v = { ...home, y: skyLook(home.y, sky, him.feet, home.h, skyPull(held)) };
  const share = roofShare(stars, v);
  assert.ok(share >= 0.6, `sideways (looking up): ${(share * 100).toFixed(0)}% of the lights on screen in its top third`);
  // (and a roof, not a smear: the band under the box's top holds most of them; below it they are sparse)
  let band = 0;
  for (let i = 1; i < stars.length; i += 3) if (stars[i] <= sky.top + SKY.roof) band++;
  assert.ok(band / (stars.length / 3) >= 0.65, `${band} of ${stars.length / 3} in the roof band`);
  // upright, none under the HUD's art (about 130 px of world at the pulled-out zoom: the hearts, the bar, the menu leaf; pass 3 (3))
  const u = upright(0.4);
  let under = 0;
  for (let i = 0; i < stars.length; i += 3) if (stars[i] >= u.x && stars[i] <= u.x + u.w && stars[i + 1] >= u.y && stars[i + 1] < u.y + 130) under++;
  assert.equal(under, 0, `${under} lights under the HUD upright`);
});

test('the long way down UNDER THE STARS: on every shelf of the descent the view\'s top third holds stars', () => {
  // at home zoom (upright 0.936: 440 x 977; sideways 0.763: 1199 x 540), him on shelves 120 .. 1200 px under the lip, his feet where the
  // real page puts them (upright 0.42-0.45 down from the top, sideways 0.6 down)
  const stars = skyStars(sky);
  for (const d of [120, 400, 700, 1000, 1200]) {
    for (const [w, h, fa] of [[440, 977, 0.43], [1199, 540, 0.6]] as const) {
      const v = { x: him.x - w / 2, y: him.feet + d - fa * h, w, h };
      let top = 0;
      for (let i = 0; i < stars.length; i += 3) if (stars[i] >= v.x && stars[i] <= v.x + w && stars[i + 1] >= v.y && stars[i + 1] < v.y + h / 3) top++;
      assert.ok(top >= 12, `${d} px down, view ${w}x${h}: ${top} lights in its top third`);
    }
  }
});

test('sideways the camera LOOKS UP at the roof and comes home: eased, him always in the view, his feet 15%+ above its foot', () => {
  const home = sideHome(), end = SKY.pullIn + SKY.hold + SKY.pullOut;
  let prev = home.y, worst = 0, most = 0;
  for (let s = 0; s <= end + 0.5; s += 1 / 30) {
    const y = skyLook(home.y, sky, him.feet, home.h, skyPull(s));
    assert.ok(y <= home.y + 1e-9, `never down (${s.toFixed(2)} s)`);
    assert.ok(him.feet <= y + 0.85 * home.h + 1e-9, `his feet at least 15% above the view's foot (${s.toFixed(2)} s)`);
    assert.ok(him.feet - HERO_HEAD >= y, `his head in the view (${s.toFixed(2)} s)`);
    worst = Math.max(worst, Math.abs(y - prev));
    most = Math.max(most, home.y - y);
    prev = y;
  }
  assert.ok(most >= 40, `it looks up (${most.toFixed(0)} px)`);
  assert.equal(skyLook(home.y, sky, him.feet, home.h, skyPull(end)), home.y, 'home again');
  assert.equal(skyLook(home.y, sky, him.feet, home.h, skyPull(undefined)), home.y, 'asleep: no look');
  assert.ok(worst <= 6, `largest step ${worst.toFixed(1)} px a frame (never a snap)`);
});

test('under a woken sky the grotto goes evenly back toward the dark: a shade under the roof band, the lift stays on the roof', () => {
  assert.equal(skyShade(sky, 0, 0).a, 0, 'before it opens: no shade');
  const sh = skyShade(sky, 1, him.feet - 560);
  assert.ok(sh.a >= 0.35 && sh.a <= 0.65, `open: the grotto under the band shaded ${sh.a}`);
  assert.equal(sh.y, sky.top + SKY.roof - (him.feet - 560), 'from the roof band\'s foot down');
  // the veil's lift: holes only over the roof band, none down the drop under him
  const holes: Array<{ x: number; y: number; r: number; a?: number }> = [];
  skyHoles(sky, 1, him.x - 315, him.feet - 560, 630, 1400, holes);
  assert.ok(holes.length > 0 && holes.length <= 16, `${holes.length} holes`);
  for (const h of holes) assert.ok(h.y + (him.feet - 560) <= sky.top + SKY.roof + 1e-9, `a hole at ${h.y + him.feet - 560} is under the roof band`);
});

test('sideways, ANY input during the look brings the camera home before he can leave the lip (the way down stays visible)', () => {
  // standing still on the lip's middle through the pull-in into the hold, then a touch to walk off: the eased camera (RUN.follow, the
  // engine's own ease) is home, within a few px, by the frame his feet pass the lip's end at his full walking acceleration
  const home = sideHome(), dt = 1 / 30;
  let cam = home.y, held = 1, x = (sky.lip.x0 + sky.lip.x1) / 2, vx = 0, s = 0, touch = false, offAt = NaN;
  for (let f = 0; f < 200; f++, s += dt) {
    if (s >= SKY.pullIn + 0.4) touch = true;
    held = skyLetGo(held, touch);
    const aim = skyLook(home.y, sky, him.feet, home.h, skyPull(s) * held);
    cam += (aim - cam) * Math.min(1, dt * RUN.follow);
    if (touch) { vx = Math.min(PHYS.maxRun, vx + PHYS.groundAcc * dt); x += vx * dt; }
    if (x > sky.lip.x1 && Number.isNaN(offAt)) { offAt = home.y - cam; break; }
  }
  assert.ok(!Number.isNaN(offAt), 'he walked off the lip');
  assert.ok(offAt <= 0.03 * home.h, `the camera is home (${offAt.toFixed(1)} px still looking up) as he leaves the lip`);
  // and it stays let go: stopping again on the lip in that same wake does not look up again
  assert.equal(skyLetGo(skyLetGo(1, true), false), 0);
});
