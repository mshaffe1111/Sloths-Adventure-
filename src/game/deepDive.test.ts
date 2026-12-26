/**
 * THE PICTURE IN DEEP OPEN WATER (deepDive.ts, engine.ts updateCamera; ENG-W6MUD), on the real engine and its real camera, upright and sideways, on a
 * pool 720 px deep and a shallow one:
 *   he is in it        down, along the bed, up and out by a leap: his whole body, on every frame, and under the hearts as he surges up
 *   it leads           going down there is more of the picture under him than when he swims along; going up, more over him
 *   no jump            never more than STEP px in a frame, whatever the thumb does
 *   shallow water      the swim's own picture, as it was, to the pixel
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { GameEngine } from './engine.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import type { DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { DEEP, deepLead, deepView } from './deepDive.ts';
import { setDifficulty } from './difficulty.ts';
import { SWIM } from './swim.ts';

const TOY = '6-91', LAND = 770, TOP = LAND + 14, PHONES: Array<[number, number]> = [[390, 844], [498, 1034], [844, 390], [932, 430]];
/** the glitch watch's camjump, this frame's most (px) */
const STEP = 40;
const pool = (deep: number): DirectLayout => ({
  width: 3400, height: TOP + deep + 500, spawn: { x: 200, floor: LAND }, exit: { x: 3200, floor: LAND },
  beats: [{
    name: 'the pool', x0: 0, x1: 3400, floors: [{ x0: 0, x1: 500, y: LAND }, { x0: 500, x1: 2900, y: TOP + deep }, { x0: 2900, x1: 3400, y: LAND }],
    water: [{ kind: 'clear', x0: 500, x1: 2900, y: TOP, bed: TOP + deep }],
  }],
});
interface Cam { x: number; y: number; targetY: number; viewportHeight: number }
type Eng = { updateCamera: () => void; viewCssW: number; viewCssH: number; introT: number; applyZoom(): void; camera: Cam };
function dive<R>(deep: number, w: number, h: number, fn: (r: RealPlay, c: Cam) => R): R {
  setDifficulty('normal');
  DIRECT_LEVELS[TOY] = { id: TOY, layouts: [{ normal: pool(deep), easy: pool(deep) }] };
  try {
    return withFixtureConfig(threadFixtureLevel(TOY), () => {
      const r = new RealPlay(TOY, 1), e = r.e as unknown as Eng;
      r.safe = false;
      e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e);
      e.viewCssW = w; e.viewCssH = h; e.introT = 99; e.applyZoom();
      r.p.x = 1100; r.p.y = TOP + 20; r.p.vx = r.p.vy = 0; r.p.grounded = false;
      for (let i = 0; i < 90; i++) r.frame({});
      assert.ok(r.p.swim?.open, 'he swims');
      return fn(r, e.camera);
    });
  } finally { delete DIRECT_LEVELS[TOY]; }
}

test('in deep water all of him is in the picture on every frame, down, along the bed, up and out by a leap; and it never jumps', () => {
  for (const [w, h] of PHONES) dive(720, w, h, (r, c) => {
    let last = c.y, most = 0, low = 0;
    const go = (n: number, pad: Pad) => { for (let i = 0; i < n; i++) {
      r.frame(pad);
      const at = (r.p.y - c.y) / c.viewportHeight;
      low = Math.max(low, at);
      assert.ok(at < 0.93 && r.p.y - 90 > c.y, `${w}x${h}: his feet at ${at.toFixed(2)} of it, y ${Math.round(r.p.y - TOP)}`);
      // (surging up from the bed he does not run ahead of it, up behind the hearts)
      if (r.p.swim && r.p.y > TOP + 60) assert.ok(at > 0.45, `${w}x${h}: at ${at.toFixed(2)} of it on his way up, ${Math.round(r.p.y - TOP)} down`);
      most = Math.max(most, Math.abs(c.y - last)); last = c.y;
    } };
    go(110, { down: true });
    assert.ok(r.p.y > TOP + 690, `on the bed: ${Math.round(r.p.y - TOP)}`);
    go(40, { down: true, right: true }); go(30, { right: true }); go(25, { down: true }); go(1, { press: true, jump: true }); go(70, { jump: true });
    // (a thumb that dips and lets go, over and over)
    for (let k = 0; k < 10; k++) { go(5, { down: true }); go(5, {}); }
    go(60, { down: true, left: true }); go(120, {});
    assert.ok(most <= STEP, `${w}x${h}: ${Math.round(most)} px in a frame`);
    assert.ok(low > 0.5);
  });
});

test('it leads him: more under him going down than swimming along, more over him going up', () => {
  dive(720, 844, 390, (r, c) => {
    const at = () => (r.p.y - c.y) / c.viewportHeight, seen: Record<string, number> = {};
    for (let i = 0; i < 40; i++) r.frame({ down: true });
    seen.down = at();
    assert.ok(r.p.y < TOP + 600, 'on his way still');
    for (let i = 0; i < 110; i++) r.frame({ down: true });
    for (let i = 0; i < 24; i++) r.frame({});
    seen.up = at();
    assert.ok(r.p.vy < -DEEP.goes, `he comes up: ${r.p.vy}`);
    assert.ok(seen.down < 0.62, `going down his feet are at ${seen.down.toFixed(2)}`);
    assert.ok(seen.up > 0.68, `${seen.up.toFixed(2)} going up`);
  });
  let q: number = DEEP.along;
  for (let i = 0; i < 90; i++) q = deepLead(q, 300, 1 / 30);
  assert.ok(Math.abs(q - DEEP.down) < 0.01);
  assert.ok(Math.abs(deepLead(DEEP.along, 300, 1 / 30) - DEEP.along) < 0.01, 'eased');
});

test('a shallow pool keeps the picture it had, to the pixel', () => {
  // (the pools that are laid, 260 to 330 deep, on every phone: he on the bed, along it, at the top, and leaping over it)
  for (const vh of [540, 595, 1168, 1431]) for (const deep of [130, 260, 330]) for (const y of [-150, 0, 22, deep / 2, deep]) for (const at of [DEEP.down, DEEP.along, DEEP.up]) {
    const half = Math.max(-60, Math.min(260, y - SWIM.float)) * 0.5 - vh * 0.46;
    assert.equal(deepView(half, y, 235, vh, 0, deep, at, 0.15), half, `vh ${vh}, ${deep} deep, he at ${y}`);
  }
});
