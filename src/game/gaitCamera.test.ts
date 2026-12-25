/**
 * THE GIANT'S CAMERA (K6): a piece may ask the view to FRAME a box (PieceHost.frame), and the view eases wider to hold it
 * (bossCamera.ts frameWide, engine.ts frameWideStep). The pure rule, and the real engine's camera on the giant's toy row
 * (direct/gaitHarness.ts) at phone size, upright 390x844 and sideways 844x390: its whole height under the HUD band, him whole above the
 * view's foot, its head in the view on the look-back, never a snap, and the usual view again once he has left it.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GIANT_FRAME, frameWide, frameWideEase } from './bossCamera.ts';
import { HUD_BAND } from './cameraFollow.ts';
import { RealPlay } from './realPlay.ts';
import { GAIT_TOY, TOY, gaitCfg } from './direct/gaitHarness.ts';
import { withGaitToy } from './direct/gaitPlayHarness.ts';
import { gaitX } from './gait.ts';
import type { GaitPiece } from './pieces/gaitPiece.ts';

test('frameWide: 1 while the box fits; as wide as its width or its height under the HUD band asks; never past the cap', () => {
  const box = (w: number, h: number) => ({ x0: 0, x1: w, y0: -h, y1: 0 });
  assert.equal(frameWide(1000, 600, 100, 0.9, box(300, 200)), 1, 'it fits: the usual view');
  assert.equal(frameWide(1000, 600, 100, 0.9, { ...box(300, 200), close: 0.6 }), 0.6, 'a box that asks may bring the view in, so far and no further');
  assert.equal(frameWide(440, 950, 150, 0.9, box(600, 300)), (600 + 2 * GIANT_FRAME.padX + 8) / 440, 'upright: its width asks');
  assert.equal(frameWide(1170, 540, 155, 0.9, box(140, 470)), (470 + 2 * GIANT_FRAME.padY) / (540 * 0.9 - 155), 'sideways: its height under the band asks');
  assert.equal(frameWide(440, 950, 150, 0.9, box(2000, 300)), GIANT_FRAME.max, 'never wider than the cap: he stays a readable size');
});

test('frameWideEase: out and back with no overshoot and no snap, and it arrives', () => {
  let k = 1, worst = 0, n = 0;
  for (; k !== 1.5 && n < 400; n++) { const was = k; k = frameWideEase(k, 1.5, 1 / 30); assert.ok(k > was && k <= 1.5); worst = Math.max(worst, k - was); }
  assert.ok(n < 120 && worst <= 0.5 * GIANT_FRAME.rateOut / 30 + 1e-9, `out in ${n} frames, the largest step ${worst.toFixed(4)}`);
  for (n = 0; k !== 1 && n < 400; n++) { const was = k; k = frameWideEase(k, 1, 1 / 30); assert.ok(k < was && k >= 1); }
  assert.ok(n < 200, `back in ${n} frames`);
});

const SIZES = [{ id: 'upright', w: 390, h: 844 }, { id: 'sideways', w: 844, h: 390 }] as const;
/** the real engine on the toy row with its own camera running (realPlay.ts turns it off), at a phone's size */
function rig(size: (typeof SIZES)[number]) {
  const sim = new RealPlay(GAIT_TOY, 1, gaitCfg);
  const e = sim.e;
  delete e.updateCamera;
  e.canvas.getBoundingClientRect = () => ({ width: size.w, height: size.h, left: 0, top: 0 });
  e.resizeCanvas();
  const piece = (e.pieces as GaitPiece[]).find((q) => q.kind === 'gait')!;
  return { sim, e, piece, walk: piece.runs[0] };
}

for (const size of SIZES) {
  test(`${size.id} ${size.w}x${size.h}: under the walking giant the view holds its whole height under the HUD band and him above its foot; it eases, never snaps; on the look-back its head is in the view; away from it, the usual view again`, () => {
    withGaitToy(() => {
      const { sim, e, walk } = rig(size);
      assert.equal(e.frameWide, 1);
      let worst = 0, seenLook = 0, settled = 0, walkWide = 1, lookWide = 1;
      // (he keeps under it, behind its shoulder, as it walks its script through the look-back: always midway between two of its
      //  prints, where no foot comes down)
      const between = () => walk.def.x + 2 * walk.def.stride * Math.round((gaitX(walk.def, walk.s) - 260 - walk.def.x) / (2 * walk.def.stride));
      for (let f = 0; f < 30 * 40; f++) {
        const was = e.frameWide as number;
        sim.stand(between(), TOY.floor);
        sim.frame();
        worst = Math.max(worst, Math.abs((e.frameWide as number) - was));
        const cam = e.camera, vw = cam.viewportWidth as number, vh = cam.viewportHeight as number, band = (size.h > size.w ? HUD_BAND.port : HUD_BAND.land) / (e.zoom as number);
        const top = TOY.floor - walk.tall, beat = walk.set.beats[walk.s.beat % walk.set.beats.length];
        if (f > 150 && walk.s.phase !== 'wait') {
          settled++;
          assert.ok(top >= cam.y + band - 2, `frame ${f}: its back (${top}) is under the HUD band (${(cam.y + band).toFixed(0)})`);
          assert.ok(TOY.floor <= cam.y + vh * 0.9 + 2, `frame ${f}: his feet are above the view's foot`);
          assert.ok(sim.p.x > cam.x + 20 && sim.p.x < cam.x + vw - 20, `frame ${f}: he is in the view`);
        }
        // (the look-back, once the view has had its ease: its head and he are both in the view)
        if (walk.s.phase === 'walk') walkWide = e.frameWide as number;
        if (walk.s.phase === 'stop' && beat.kind === 'look' && walk.s.t > 1.6) {
          seenLook++;
          lookWide = Math.max(lookWide, e.frameWide as number);
          const head = gaitX(walk.def, walk.s) + 0.3 * walk.tall;
          assert.ok(head > cam.x && head < cam.x + vw, `frame ${f}: its head (${head.toFixed(0)}) is in the view ${cam.x.toFixed(0)}..${(cam.x + vw).toFixed(0)} on the look-back`);
        }
      }
      assert.ok(settled > 900 && seenLook > 20, `${settled} frames framed, ${seenLook} of the look-back`);
      assert.equal(walk.trod, 0, 'no foot came down on him where he stood');
      assert.ok(worst <= (GIANT_FRAME.max - 1) * GIANT_FRAME.rateOut / 30 + 1e-9, `the view never snapped: its largest step ${worst.toFixed(4)}`);
      // (upright the usual view already holds its height: it opens only for the look-back, to show its head. Sideways it is open for
      //  its height all along)
      if (size.h > size.w) assert.ok(walkWide === 1 && lookWide > 1.3, `upright: the usual view as it walks (${walkWide.toFixed(3)}), eased out on the look-back (${lookWide.toFixed(3)})`);
      else assert.ok(walkWide > 1.3, `sideways: open for its height as it walks (${walkWide.toFixed(3)})`);
      assert.ok(Math.max(walkWide, lookWide) <= GIANT_FRAME.max);
      // (he leaves it: back before its stretch, far from it)
      for (let f = 0; f < 30 * 6; f++) { sim.stand(200, TOY.floor); sim.frame(); }
      assert.equal(e.frameWide, 1, 'the usual view again');
    });
  });
}
