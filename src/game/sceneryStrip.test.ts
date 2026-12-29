import { test } from 'node:test';
import assert from 'node:assert/strict';
import { devScale, snapDev, stripTop, STRIP_FIT, farScale, farCoverTop } from './scenery.ts';

const ctxWith = (a: number) => ({ getTransform: () => ({ a, b: 0 }) }) as unknown as CanvasRenderingContext2D;

test('the backdrop layers are placed on whole device pixels (AN-4)', () => {
  assert.equal(devScale(ctxWith(3)), 3);
  assert.equal(devScale({} as CanvasRenderingContext2D), 1, 'a context without getTransform counts one pixel a unit');
  for (const v of [0.1, 12.34, -7.77, 1000.49]) {
    const k = 2.6;
    const x = snapDev(v, k);
    assert.ok(Math.abs(x * k - Math.round(x * k)) < 1e-9, `${v} lands on a device pixel`);
    assert.ok(Math.abs(x - v) <= 0.5 / k + 1e-9, `${v} moves at most half a device pixel`);
  }
});

test('the far layer moves every frame at a run, instead of standing still then jumping (AN-4)', () => {
  // 200 units/s at 30 fps, the far strip's parallax 0.05, a dpr 3 phone at zoom 1
  const k = 3, par = 0.05;
  let still = 0, worstJump = 0;
  let prev = snapDev(-(0 * par), k);
  for (let f = 1; f <= 60; f++) {
    const x = snapDev(-((f * 200) / 30) * par, k);
    const d = Math.abs(x - prev) * k;
    if (d === 0) still++;
    worstJump = Math.max(worstJump, d);
    prev = x;
  }
  assert.equal(still, 0, 'never still for a frame');
  assert.ok(worstJump <= 2, `the biggest step is ${worstJump} device pixels`);
});

test('upright, the painted strips are drawn at the size sideways uses, on the same ground line, with room above for their sky (Matt 2026-10-29)', () => {
  // a 390x844 phone upright: the engine passes the sideways height for the same width of world (WORLD_VIEW_H 540 over PORTRAIT_VIEW_W 440)
  const vh = 844, stripVh = (540 * 390) / 440;
  const H = 720; // scenery.ts design height
  const old = vh / H, now = stripVh / H;
  assert.ok(now / old < 0.6, 'no longer drawn about twice as close as sideways');
  for (const part of ['far', 'mid', 'near'] as const) {
    const a = stripTop(part, vh, old), b = stripTop(part, vh, now);
    // the strip's land (row a) stays at the same height on screen: the trees stand where they stood, on the floor Pokey runs on
    const f = STRIP_FIT[part];
    assert.ok(Math.abs(a.top + f.a * a.dh - (b.top + f.a * b.dh)) < 1e-6, `${part} keeps its ground line`);
  }
  // the far strip's top comes down into view: that is the room its painted sky fills
  assert.ok(stripTop('far', vh, now).top > 0);
  // sideways nothing changes: the strip height is the view height
  assert.deepEqual(stripTop('mid', 390, 390 / H), stripTop('mid', 390, Math.min(390, 390) / H));
});

// (no DOM under the test runner: a stand-in canvas class, so scenery.ts can tell a baked layer from a picture)
(globalThis as { HTMLCanvasElement?: unknown }).HTMLCanvasElement ??= class {};

test('upright, a far strip without a painted sky is drawn just large enough to reach the top of the view; with one, at the strips\' size', () => {
  const vh = 844, s = (540 * 390) / 440 / 720;
  const sky = { naturalWidth: 2640, naturalHeight: 513 } as unknown as HTMLImageElement;
  const far = { naturalWidth: 2640, naturalHeight: 1302 } as unknown as HTMLImageElement;
  assert.equal(farScale(sky, vh, s, 0), s);
  const k = farScale(null, vh, s, 0);
  assert.ok(Math.abs(stripTop('far', vh, k, 0).top) < 1e-6, 'its top meets the top of the view');
  assert.ok(k / s < 1.3, 'only a little larger than sideways');
  assert.ok(farCoverTop(far, null, vh, s, 0) <= 1e-6, 'nothing above it needs the drawn sky');
  assert.ok(farCoverTop(far, sky, vh, s, 0) < 0, 'the painted sky reaches above the top of a phone');
  // sideways nothing changes: the far strip already reaches the top
  assert.equal(farScale(null, 390, 390 / 720, 0), 390 / 720);
});

test("while a painted world's strips are still coming, the plain sky in their place has the hour the level shows: World 8's night is blue from top to foot, never its look's rose (ENG-W6HERD, the lead 12-26)", async () => {
  const { standInSky } = await import('./scenery.ts'), look = { sky: ['#0b1238', '#1d3470', '#74559a', '#f0a088'] } as Parameters<typeof standInSky>[0], rgb = (c: string) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16));
  for (const c of standInSky(look, 'w8night')) { const [r, g, b] = rgb(c); assert.ok(b > g && g > r, c); }
  // (every hour of World 8 that a level shows and that is not its look's own rose, 12-27: 8-9's gray wood opened under a pink sky on a slow line; a new one without colours of its own is red here)
  const { FAR_BY_STAGE } = await import('./stageBackdrops.ts');
  for (const stem of new Set(Object.values(FAR_BY_STAGE[8]))) if (!['w8sunset', 'w8dawn'].includes(stem)) for (const c of standInSky(look, stem)) { const [r, g, b] = rgb(c); assert.ok(Math.max(g, b) >= r, `${stem}: ${c} is rose`); }
  assert.notDeepEqual(standInSky(look, 'a new hour'), standInSky(look, 'w8gray'), 'planted: a set without colours of its own has the look\'s, and its foot is rose'); assert.ok(rgb(standInSky(look, 'a new hour')[1])[0] > rgb(standInSky(look, 'a new hour')[1])[2]);
  for (const other of ['w8sunset', 'w1', 'w5']) assert.deepEqual(standInSky(look, other), ['#0b1238', '#f0a088'], `${other}: as it was`);
});
