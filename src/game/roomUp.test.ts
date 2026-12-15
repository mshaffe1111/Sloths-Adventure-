/**
 * ROOM UP in the real engine (ENG-CAM39 job 21; DIRECT-42's way back: sideways the view keeps only ~140 px clear over his feet under the
 * HUD band, so a shelf just out of a jump's reach was under the HUD or off the top). Sideways, once he has stood under such a shelf a
 * moment, its top is in the clear view; walking under a run of them never moves the view; upright nothing changes at all.
 * (This file imports nothing of ROOM_UP itself, so it runs on the build before it: there the first test is red. The rule's own numbers:
 * roomUpUnit.test.ts.)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { HUD_BAND } from './cameraFollow.ts';
import { RealPlay } from './realPlay.ts';
import { GameEngine } from './engine.ts';
import type { Platform } from './types.ts';

const FLOOR = 1500;
const floor = { id: 1, x: 0, y: FLOOR, width: 3200, height: 400, type: 'solid' } as Platform;
/** a shelf 220 px over the floor (4-2's spray door lifts 220 to its far shelf), 24 thick */
const shelf = (id: number, x: number, w = 500) => ({ id, x, y: FLOOR - 220, width: w, height: 24, type: 'solid' }) as Platform;

function world(w: number, h: number, plats: Platform[]) {
  const r = new RealPlay('1-3', 1);
  const e = r.e as unknown as Record<string, unknown> & { zoom: number; camera: { x: number; y: number; viewportWidth: number; viewportHeight: number }; applyZoom(): void };
  e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e);
  r.bare(plats);
  e.enemies = [];
  (e.currentStage as { config: Record<string, unknown> }).config = { ...(e.currentStage as { config: Record<string, unknown> }).config, levelHeight: 2400 };
  Object.assign(e, { viewCssW: w, viewCssH: h, introT: 99 });
  e.applyZoom();
  return { r, e };
}
/** css px of a world height on the screen now */
const sy = (e: { zoom: number; camera: { y: number } }, y: number) => (y - e.camera.y) * e.zoom;

test('sideways, standing under a shelf just out of reach: its top comes out from under the HUD into the clear view, his feet kept in', () => {
  for (const [w, h] of [[844, 390], [915, 412]] as const) {
    const { r, e } = world(w, h, [floor, shelf(2, 1300)]);
    // (settled first well clear of the shelf, then he hops in under it: the view as he lands is the usual one)
    r.stand(400, FLOOR);
    Object.assign(r.p, { facing: 1, vx: 0 });
    for (let i = 0; i < 60; i++) r.frame();
    r.fly(1500, FLOOR - 20, 0, 0);
    while (!r.p.grounded) r.frame();
    for (let i = 0; i < 3; i++) r.frame();
    const before = sy(e, FLOOR - 220);
    assert.ok(before < HUD_BAND.land, `${w}x${h}: the shelf's top is under the HUD as he lands (${Math.round(before)} css px from the top)`);
    for (let i = 0; i < 90; i++) r.frame();
    const after = sy(e, FLOOR - 220);
    assert.ok(after >= HUD_BAND.land, `${w}x${h}: after 3 s still, the shelf's top ${Math.round(after)} css px from the top, under the HUD band ${HUD_BAND.land}`);
    assert.ok(sy(e, r.p.y) <= h * (1 - 0.14) + 1, `${w}x${h}: his feet ${Math.round(sy(e, r.p.y))} css px down, past ${Math.round(h * 0.86)}`);
  }
});

test('sideways, walking on at a run under a row of such shelves: the view does not move for them (no bobbing)', () => {
  const trace = (plats: Platform[]) => {
    const { r, e } = world(844, 390, plats);
    r.stand(200, FLOOR);
    Object.assign(r.p, { facing: 1, vx: 0 });
    const ys: number[] = [];
    for (let i = 0; i < 270; i++) {
      r.frame({ right: true });
      ys.push(e.camera.y);
    }
    return { ys, x: r.p.x };
  };
  const plain = trace([floor]);
  const under = trace([floor, shelf(2, 600, 300), shelf(3, 1100, 300), shelf(4, 1600, 300), shelf(5, 2100, 300)]);
  assert.ok(under.x > 2300, `he walked under the whole row (x ${Math.round(under.x)})`);
  assert.deepEqual(under.ys, plain.ys, 'the view moved for the shelves he walked under');
});

test('upright, nothing changes: standing under that shelf, the view is exactly what it is with no shelf there', () => {
  const trace = (plats: Platform[]) => {
    const { r, e } = world(412, 915, plats);
    r.fly(1500, FLOOR - 20, 0, 0);
    Object.assign(r.p, { facing: 1 });
    const ys: number[] = [];
    for (let i = 0; i < 120; i++) {
      r.frame();
      ys.push(e.camera.y, e.zoom);
    }
    return ys;
  };
  assert.deepEqual(trace([floor, shelf(2, 1300)]), trace([floor]));
});
