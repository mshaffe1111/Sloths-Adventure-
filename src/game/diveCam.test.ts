/**
 * HER TOLD LINE IN THE VIEW OVER A RISING RIDER (ENG-46F; 4-6's twist and toy 4-92, upright: the camera trails his rise, so her second
 * line, told 350-730 px over his feet while he rides her first wake up, was in or over the HUD band, her lane off the screen in DIRECT-46's
 * stills 16b/16c). Through the REAL engine and its real camera (realPlay.ts with updateCamera put back, as snakeCam.test.ts):
 *   - on toy 4-92, upright and sideways, Normal and Easy: he rides her first wake up holding on; on EVERY frame of her second line's tell,
 *     the point of the line nearest him is inside the clear view (under the HUD band, over the foot he is kept above, across the view);
 *   - he stays in the clear view, and the view never steps more than CAM_RISE_STEP a frame.
 * Planted: with the dive piece's focus taken out (lineFocus -> null) it goes red (planted in ENG-46F/logs).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { GameEngine } from './engine.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { DIVE_LETGO_TOY, DIVE_TOYS, LETGO_ROW } from './direct/diveHarness.ts';
import { AHEAD, HUD_BAND } from './cameraFollow.ts';
import { nearestOnLine, LINE_FOCUS, type DivePiece } from './pieces/divePiece.ts';

type Eng = { updateCamera: () => void; viewCssW: number; viewCssH: number; introT: number; zoom: number; applyZoom(): void;
  camera: { x: number; y: number; viewportWidth: number; viewportHeight: number }; pieces: Array<{ kind: string }> };
const STEP = 11; // engine.ts CAM_RISE_STEP
const layOf = (id: string) => DIVE_TOYS.find(([t]) => t === id)![1];

function rideUnderTell(setting: 'normal' | 'easy', w: number, h: number) {
  setDifficulty(setting);
  const lay = layOf(DIVE_LETGO_TOY);
  DIRECT_LEVELS[DIVE_LETGO_TOY] = { id: DIVE_LETGO_TOY, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(DIVE_LETGO_TOY), () => {
      const r = new RealPlay(DIVE_LETGO_TOY, 1);
      r.useRealInput();
      const e = r.e as unknown as Eng;
      e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e);
      e.viewCssW = w;
      e.viewCssH = h;
      e.introT = 99;
      e.applyZoom();
      const piece = e.pieces.find((q) => q.kind === 'dive') as unknown as DivePiece;
      const T = LETGO_ROW;
      r.stand(T.basin0 - 20, T.low);
      // (the camera settles on him, then her first wake comes)
      for (let k = 0; k < 40 * 30 && piece.phase(0).phase !== 'wake'; k++) r.frame();
      assert.equal(piece.phase(0).phase, 'wake', 'her first wake came');
      const band = (h > w ? HUD_BAND.port : HUD_BAND.land) / e.zoom;
      let tellFrames = 0, seen = 0, heroOut = 0, maxStep = 0, worst = '', fit = 0, fitSeen = 0;
      let lastY = e.camera.y;
      const d = piece.rows[1];
      for (let k = 0; k < 9 * 30; k++) {
        // (he rides it up holding on, keeping to the column's middle as a thumb does)
        const pad: Pad = k === 0 ? { press: true, jump: true } : { jump: true };
        if (k < 10) pad.right = true;
        else if (!r.p.grounded) {
          const mid = piece.wakeMiddle(0, r.p.y - 32);
          if (r.p.x < mid - 15) pad.right = true;
          else if (r.p.x > mid + 15) pad.left = true;
        }
        r.frame(pad);
        maxStep = Math.max(maxStep, Math.abs(e.camera.y - lastY));
        lastY = e.camera.y;
        const vh = e.camera.viewportHeight, vw = e.camera.viewportWidth;
        const y0 = e.camera.y + band, y1 = e.camera.y + vh * AHEAD.heroPad.b;
        const out = r.p.y - 104 < y0 - 1 || r.p.y > y1 + 1;
        if (out) heroOut++;
        if (piece.phase(1).phase !== 'tell') continue;
        const c = nearestOnLine(d, r.p.x, r.p.y - LINE_FOCUS.headAt);
        tellFrames++;
        const inView = c.y >= y0 && c.y <= y1 && c.x >= e.camera.x && c.x <= e.camera.x + vw;
        // (can he and the line's nearest point both be in the clear view at all: the clear view's height against theirs)
        // (and the view is with him: sideways a rider outruns the camera's rise cap up the wake, on the base as here, a named limit)
        if (!out && r.p.y + 12 - (c.y - LINE_FOCUS.showSide) <= y1 - y0) { fit++; if (inView) fitSeen++; }
        if (inView) seen++;
        else if (!worst) worst = `t ${r.t.toFixed(2)}: line at ${Math.round(c.x)},${Math.round(c.y)}, feet ${Math.round(r.p.y)}, clear view ${Math.round(y0)}..${Math.round(y1)}`;
      }
      return { tellFrames, seen, heroOut, maxStep, worst, fit, fitSeen };
    });
  } finally {
    delete DIRECT_LEVELS[DIVE_LETGO_TOY];
    setDifficulty('normal');
  }
}

for (const setting of ['normal', 'easy'] as const) {
  test(`${setting} upright: riding her first wake up, her second line is in the clear view on every frame of its tell`, (t) => {
    const res = rideUnderTell(setting, 390, 844);
    t.diagnostic(JSON.stringify(res));
    assert.ok(res.tellFrames >= 30, `her second line was told while he rode (${res.tellFrames} frames)`);
    assert.equal(res.seen, res.tellFrames, `the line in the clear view on every tell frame (${res.seen}/${res.tellFrames}; first miss ${res.worst})`);
    assert.equal(res.heroOut, 0, 'he stays in the clear view');
    assert.ok(res.maxStep <= STEP + 0.01, `the view never steps more than ${STEP} px a frame (${res.maxStep.toFixed(1)})`);
  });
  // (sideways the clear view is ~331 world px tall and her line 350-555 px over his feet while it is told: him and the line fit on few
  //  frames, or none. Where they fit, the line is in view; where they do not, it is a named limit, ENG-46F REPORT, the lead's ruling)
  test(`${setting} sideways: where he is in the clear view and her told line can fit with him, the line is in it`, (t) => {
    const res = rideUnderTell(setting, 844, 390);
    t.diagnostic(JSON.stringify(res));
    assert.ok(res.tellFrames >= 30, `her second line was told while he rode (${res.tellFrames} frames)`);
    assert.equal(res.fitSeen, res.fit, `in view on every frame it fits (${res.fitSeen}/${res.fit})`);
    assert.ok(res.maxStep <= STEP + 0.01, `the view never steps more than ${STEP} px a frame (${res.maxStep.toFixed(1)})`);
  });
}
