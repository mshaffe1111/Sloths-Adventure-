/**
 * AT REST ON A GAP'S EDGE, HE CAN SEE WHERE HE WILL LAND (ENG-CAM39 job 17; DIRECT-42's 4-2 way-back stills: standing still at a door
 * facing the gap, the landing was a sliver in the bottom corner sideways and off the edge upright). cameraFollow.ts REST_LAND: at rest the
 * view is asked for the landing's near part (REST_LAND.into) and the air over it (over); upright, where that cannot fit beside him, he and
 * its first REST_LAND.frame px are framed (restFrame) and the view widens for them. On the real page: job17/measures (m17.mjs).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { heroBox, landingAhead, REST_LAND, restFrame, type Ledge } from './cameraFollow.ts';
import { RealPlay } from './realPlay.ts';
import { GameEngine } from './engine.ts';
import type { Platform } from './types.ts';

const ledge: Ledge = { x: 13030, y: 1100, width: 1600 };
const far: Ledge = { x: 11400, y: 1240, width: 1245 }; // its east end at 12645: the gap 385 wide, 140 down (4-2's fence door on Easy)

test('at rest the landing asked for is its near part and the air over it; walking, its lip as before', () => {
  const lip = landingAhead(13129, -1, ledge, [ledge, far])!;
  assert.ok(lip && lip.x1 - lip.x0 === 60, `walking: the 60 px lip (${lip.x0}..${lip.x1})`);
  const rest = landingAhead(13129, -1, ledge, [ledge, far], [], false, true)!;
  assert.equal(rest.x1, 12645 + 20, 'from just past its near edge');
  assert.equal(rest.x0, 12645 - REST_LAND.into, `its first ${REST_LAND.into} px`);
  assert.equal(rest.y0, 1240 - REST_LAND.over, 'and the air over it he comes down through');
  assert.equal(rest.y1, 1240 + REST_LAND.under);
  // (a short landing: no further than its far end)
  const short: Ledge = { x: 12545, y: 1240, width: 100 };
  const r2 = landingAhead(13129, -1, ledge, [ledge, short], [], false, true)!;
  assert.equal(r2.x0, 12545, 'no further than its far end');
  // (no landing across: nothing, as before)
  assert.equal(landingAhead(13129, -1, ledge, [ledge], [], false, true), null);
});

test('upright: him and the landing\'s first REST_LAND.frame px framed together', () => {
  const rest = landingAhead(13129, -1, ledge, [ledge, far], [], false, true)!;
  const fb = restFrame(13129, 1100, -1, rest);
  const me = heroBox(13129, 1100);
  assert.equal(fb.x1, me.x1, 'his far side');
  assert.equal(fb.x0, rest.x1 - REST_LAND.frame, `the landing's first ${REST_LAND.frame} px`);
  assert.ok(fb.y0 <= me.y0 && fb.y1 >= rest.y1, 'his head and the landing\'s face');
});

// ── the real engine and its real camera (realPlay.ts with updateCamera put back, as swingCam.test.ts), upright 412 x 915 ──
function fenceDoor() {
  const r = new RealPlay('1-3', 1);
  const e = r.e as unknown as Record<string, unknown> & { zoom: number; camera: { x: number; y: number; viewportWidth: number; viewportHeight: number }; applyZoom(): void };
  e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e);
  r.bare([{ id: 1, ...ledge, height: 400, type: 'solid' }, { id: 2, ...far, height: 400, type: 'solid' }] as Platform[]);
  e.enemies = [];
  (e.currentStage as { config: Record<string, unknown> }).config = { ...(e.currentStage as { config: Record<string, unknown> }).config, levelHeight: 1700 };
  Object.assign(e, { viewCssW: 412, viewCssH: 915, introT: 99 });
  e.applyZoom();
  // (settled first well back from the door, facing it: no landing to show there, the usual view)
  r.stand(14200, 1100);
  Object.assign(r.p, { facing: -1, vx: 0 });
  for (let i = 0; i < 90; i++) r.frame();
  return { r, e, usual: e.zoom };
}

test('the real engine, upright: a short stop at the door\'s edge (land, then hop) moves nothing; a long one frames the landing (REST_LAND.dwell)', () => {
  assert.equal(REST_LAND.dwell, 0.4);
  // 0.25 s at the edge, then a jump on across: the zoom stays put (< 0.01) and the at-rest look never starts
  {
    const { r, e, usual } = fenceDoor();
    // (he lands there from a hop: the dwell counts from his landing)
    r.fly(13129, 1080, 0, 0);
    Object.assign(r.p, { facing: -1 });
    while (!r.p.grounded) r.frame();
    let moved = 0, rested = 0;
    for (let i = 0; i < 8; i++) {
      r.frame();
      moved = Math.max(moved, Math.abs(e.zoom - usual));
      if (e.camLandRest) rested++;
    }
    for (let i = 0; i < 45; i++) {
      r.frame({ left: true, jump: i < 10, press: i === 0 });
      moved = Math.max(moved, Math.abs(e.zoom - usual));
      if (e.camLandRest) rested++;
    }
    assert.ok(!r.p.grounded || r.p.x < 13030, `he did jump off the door's edge (x ${Math.round(r.p.x)})`);
    assert.equal(rested, 0, 'the at-rest look started on a 0.25 s stop');
    assert.ok(moved < 0.01, `the upright zoom moved ${moved.toFixed(4)} on a 0.25 s stop`);
  }
  // 1 s at the edge: the look starts at REST_LAND.dwell and the view widens until the landing's near edge is well in view
  {
    const { r, e, usual } = fenceDoor();
    // (he lands there from a hop: the dwell counts from his landing)
    r.fly(13129, 1080, 0, 0);
    Object.assign(r.p, { facing: -1 });
    while (!r.p.grounded) r.frame();
    let first = -1;
    for (let i = 0; i < 30; i++) {
      r.frame();
      if (e.camLandRest && first < 0) first = i + 1;
    }
    assert.ok(first > 0, 'the at-rest look started within 1 s');
    assert.ok(Math.abs(first / 30 - REST_LAND.dwell) <= 1 / 30 + 1e-9, `it started at ${(first / 30).toFixed(2)} s, not REST_LAND.dwell`);
    for (let i = 0; i < 60; i++) r.frame();
    assert.ok(e.zoom < usual / 1.3, `the view widened for him and the landing (zoom ${e.zoom.toFixed(3)} vs ${usual.toFixed(3)})`);
    const edgeIn = 12645 - e.camera.x;
    assert.ok(edgeIn >= 40, `the landing's near edge ${Math.round(edgeIn)} px of world inside the view's left edge`);
    assert.ok(r.p.x <= e.camera.x + e.camera.viewportWidth - 40, 'and he is in view');
  }
});
