/** NEARER, SIDEWAYS (bossCamera.ts NEAR, FocusBox.near; ENG-W6HERD, the lead 12-29), on the real engine with its own camera, on phones of two sizes */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NEAR, nearHolds, nearLimits } from './bossCamera.ts';
import { HUD_BAND, PORTRAIT_VIEW_W } from './cameraFollow.ts';
import { GUARDIAN_TOY, guardianLayout, WATCHMAN } from './direct/guardianHarness.ts';
import { guardianToy } from './guardianPlay.ts';
import type { FocusBox } from './stagePiece.types.ts';

const F = 900;
/** the view after two seconds of this box, he at x 380 */
function view(w: number, h: number, box: FocusBox | null) {
  const look = WATCHMAN.look; WATCHMAN.look = () => box;
  try {
    const { sim } = guardianToy(GUARDIAN_TOY, guardianLayout, 'normal'), e = sim.e as unknown as { updateCamera?: unknown; canvas: { getBoundingClientRect: () => object }; resizeCanvas: () => void; zoom: number; camera: { x: number; y: number; viewportWidth: number; viewportHeight: number } };
    delete e.updateCamera; e.canvas.getBoundingClientRect = () => ({ width: w, height: h, left: 0, top: 0 }); e.resizeCanvas(); sim.stand(380, F); for (let i = 0; i < 240; i++) sim.frame({});
    const c = e.camera; return { zoom: e.zoom, pokey: e.zoom * NEAR.pokey, x0: c.x, x1: c.x + c.viewportWidth, y0: c.y, y1: c.y + c.viewportHeight, band: HUD_BAND.land / e.zoom };
  } finally { WATCHMAN.look = look; }
}
const room = (w: number, h: number): FocusBox => ({ x0: 380 - w / 2, x1: 380 + w / 2, y0: F - h, y1: F + 4 });

test('sideways a room that asks comes nearer: its box whole in the picture, Pokey 60 px or taller, and no nearer than an upright phone shows the same paint', () => {
  for (const [w, h] of [[844, 390], [932, 430]]) for (const [bw, bh] of [[300, 130], [560, 200], [600, 235]]) {
    const usual = view(w, h, room(bw, bh)), near = view(w, h, { ...room(bw, bh), near: true });
    assert.ok(near.pokey >= NEAR.px - 0.5, `${w} ${bw} ${near.pokey}`); assert.ok(near.zoom >= usual.zoom - 1e-6 && near.zoom <= h / PORTRAIT_VIEW_W + 1e-6, `${near.zoom} ${usual.zoom}`);
    assert.ok(near.x0 <= 380 - bw / 2 && near.x1 >= 380 + bw / 2, 'across'); assert.ok(near.y0 + near.band <= F - bh + 3 && near.y1 >= F + 4, `under the hearts and over the foot: ${near.y0 + near.band} ${F - bh}`);
  }
  assert.ok(view(844, 390, { ...room(300, 130), near: true }).zoom > view(844, 390, room(300, 130)).zoom * 1.15, 'a small room: really nearer');
});
test('a box too big for that: he stays 60 px and in the picture; and nearHolds says how much fits', () => {
  const v = view(844, 390, { ...room(620, 700), near: true }); assert.ok(v.pokey >= NEAR.px - 0.5); assert.ok(v.x0 < 350 && v.x1 > 410 && v.y0 < F - 100 && v.y1 > F);
  const m = nearHolds(844, 390, HUD_BAND.land, 0.9); assert.ok(m.w > 1000 && m.w < 1040 && m.h > 255 && m.h < 275, JSON.stringify(m));
});
test('upright nothing is another, and a room that does not ask keeps its view', () => {
  for (const [w, h] of [[390, 844], [360, 740]]) assert.deepEqual(view(w, h, { ...room(560, 300), near: true }), view(w, h, room(560, 300)));
  assert.equal(view(844, 390, room(300, 130)).zoom, view(844, 390, null).zoom); const l = nearLimits(0.72, 390); assert.ok(l.least < 1 && l.least > 0.8 && l.most <= 1);
});
