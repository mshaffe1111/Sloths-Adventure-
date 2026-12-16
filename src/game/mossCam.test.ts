/**
 * THE SPEED CAMERA (ENG-47A piece 3; mossSlide.ts MOSS_CAM, mossCamBox; pieces/mossPiece.ts asks the engine's frame rule), on the moss
 * toy (4-95) in the real engine with its real camera (updateCamera put back, as cameraLead.test.ts does), upright 390x844 and sideways
 * 844x390, both settings, Leaf held at the lip:
 *   - at full speed down the long slope the view shows the ground he will be on MOSS_CAM.seen s ahead (across, and down the slope: the
 *     surface there is inside the view);
 *   - thrown off the lip, the landing (its near end and its top) is in the view well before he comes down on it;
 *   - stopped on the rest pool (he waits there 2 s, then walks on), the view has eased back to the usual one (no frame held).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { GameEngine } from './engine.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { MOSS_ROW as T, MOSS_TOY, mossToyLayout, mossToyRun } from './direct/mossHarness.ts';
import { MOSS_CAM, mossPath, mossY } from './mossSlide.ts';
import { PHYS } from './physics.ts';

type Setting = 'normal' | 'easy';
type Cam = { x: number; y: number; viewportWidth: number; viewportHeight: number };
type Eng = { camera: Cam; mossRide: { v: number } | null; frameWide: number; viewCssW: number; viewCssH: number; introT: number; applyZoom(): void; updateCamera(dt: number): void };
type Row = { x: number; y: number; vx: number; on: boolean; g: boolean; cx: number; cy: number; vw: number; vh: number; wide: number };

function slide(s: Setting, w: number, h: number): Row[] {
  setDifficulty(s);
  DIRECT_LEVELS[MOSS_TOY] = { id: MOSS_TOY, layouts: [{ normal: mossToyLayout('normal'), easy: mossToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(MOSS_TOY), () => {
      const r = new RealPlay(MOSS_TOY, 1);
      const e = r.e as unknown as Eng;
      e.updateCamera = (GameEngine.prototype as unknown as Record<string, (dt: number) => void>).updateCamera.bind(e);
      e.viewCssW = w;
      e.viewCssH = h;
      e.introT = 99;
      e.applyZoom();
      r.useRealInput();
      r.stand(T.start - 60, T.top);
      const rows: Row[] = [];
      let on = false, pressed = false, still = 0;
      for (let i = 0; i < 30 * 18; i++) {
        const p = r.p;
        still = e.mossRide && e.mossRide.v === 0 ? still + 1 : still;
        const pad: Parameters<RealPlay['frame']>[0] = on ? { right: still >= 60 && p.x > T.rest0 - 40 && p.x < T.rest1 + 60 } : { right: true };
        if (on && p.x >= T.lip.x - 4) { pad.jump = true; if (!pressed) { pad.press = true; pressed = true; } }
        r.frame(pad);
        on ||= !!e.mossRide;
        rows.push({ x: p.x, y: p.y, vx: p.vx, on: !!e.mossRide, g: p.grounded, cx: e.camera.x, cy: e.camera.y, vw: e.camera.viewportWidth, vh: e.camera.viewportHeight, wide: e.frameWide });
        if (p.grounded && !e.mossRide && p.x > T.lip.x + 100) break;
      }
      return rows;
    });
  } finally {
    setDifficulty('normal');
  }
}

const WAYS = [{ name: 'upright', w: 390, h: 844 }, { name: 'sideways', w: 844, h: 390 }] as const;
const run = mossPath(mossToyRun());

for (const s of ['normal', 'easy'] as const) for (const way of WAYS) {
  test(`${s} ${way.name}: at speed the view shows the ground a second ahead; off the lip it shows the landing; at rest it eases back`, () => {
    const rows = slide(s, way.w, way.h);
    // (the long first slope at full speed, once the view has had a second to open: the frames from 1 s after he passes 1.5x his run)
    const fastAt = rows.findIndex((q) => q.on && q.vx > 1.5 * PHYS.maxRun);
    assert.ok(fastAt > 0, 'never fast');
    const slope = rows.slice(fastAt + 30).filter((q) => q.on && q.x < T.dip.x - 60 && q.vx > MOSS_CAM.from * PHYS.maxRun);
    assert.ok(slope.length >= 3, `only ${slope.length} frames at speed on the slope`);
    for (const q of slope) {
      const ax = q.x + q.vx * MOSS_CAM.seen, ay = mossY(run, Math.min(ax, T.dip.x));
      // (the point ahead and the surface there in the view: across to its right edge, and over its foot)
      assert.ok(q.cx + q.vw >= Math.min(ax, T.dip.x) - 2, `${s} ${way.name} x ${q.x.toFixed(0)}: the view ends at ${(q.cx + q.vw).toFixed(0)}, the point a second ahead is ${ax.toFixed(0)} (${q.vx.toFixed(0)} px/s)`);
      assert.ok(q.cy + q.vh >= ay, `${s} ${way.name} x ${q.x.toFixed(0)}: the surface ahead (y ${ay.toFixed(0)}) is under the view's foot ${(q.cy + q.vh).toFixed(0)}`);
      assert.ok(q.x >= q.cx + 20, 'he left the view behind');
    }
    // (off the lip: the landing's near end and its top in the view half a second and more before he is down)
    const down = rows.length - 1;
    assert.ok(rows[down].g && Math.abs(rows[down].y - T.land) < 2, `did not land on the landing: ${JSON.stringify(rows[down])}`);
    const land0 = T.land0[s];
    const seen = rows.findIndex((q, i) => i > fastAt && !q.on && q.x > T.lip.x && q.cx + q.vw >= land0 + 60 && q.cy + q.vh >= T.land + 12 && q.cy <= T.land - 104);
    assert.ok(seen > 0 && down - seen >= 15, `${s} ${way.name}: the landing came into view ${seen > 0 ? ((down - seen) / 30).toFixed(2) + ' s' : 'never'} before he landed`);
    // (at rest on the rest pool: the frame let go, the view back to the usual)
    const rest = rows.filter((q) => q.on && Math.abs(q.vx) < 1 && q.x > T.rest0 && q.x < T.rest1);
    assert.ok(rest.length > 30, 'never at rest on the rest pool');
    // (the frame let go as he slowed on the rise; the view eases back at the engine's own rate, GIANT_FRAME.rateIn: within 5% of the usual
    //  view by the end of his 2 s there, and still closing)
    const a = rest[0].wide, b = rest[rest.length - 1].wide;
    assert.ok(b < 1.05 && b <= a, `still framed wide at rest: ${a.toFixed(3)} -> ${b.toFixed(3)}`);
  });
}
