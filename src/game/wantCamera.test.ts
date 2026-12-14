/**
 * A WANTING ANIMAL KEPT UNDER THE HUD (ENG-CAM39; engine.ts stepWants -> the frame rule, cameraFollow.ts WANT_NEAR, wantArt.ts wantBox).
 * DIRECT-39's stills on 3-9 sideways (844 x 390, he stands on the ground): the scared jaguar cub on its high ledge, its red tell rim
 * and the teach card's subject, drew UNDER the HUD band (the progress meter); the bat hanging from its root touched the meter's foot.
 * Upright both were fine. On the toys (3-81 the bat, 3-80 the cub: direct/wantHarness.ts), with the game's own camera at a phone's size
 * upright and sideways, both settings: standing on the ground near the animal, its drawn top (the bat's frames over its grip; the cub's
 * rim round its body) is under the HUD band, and he is whole in the view. Far across (more than WANT_NEAR), the view is not asked.
 * The drawn tops are worked out here from the art's own numbers (batArt.ts's roost frames, readable.ts's rim), not from the fix.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { GameEngine } from './engine.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { BAT_ROW, CUB_ROW, WANT_BAT_TOY, WANT_CUB_TOY, batToyLayout, cubToyLayout } from './direct/wantHarness.ts';
import { HUD_BAND } from './cameraFollow.ts';
import { FRUITBAT_ANIM, FRUITBAT_ANIM_UP, FRUITBAT_SEQ } from './fruitbatAnimData.ts';
import type { WantPlay } from './wantPlay.ts';
import type { Enemy } from './types.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';

type Eng = {
  camera: { x: number; y: number; viewportWidth: number; viewportHeight: number };
  player: { x: number; y: number };
  wants: WantPlay;
  camFrame: unknown;
  updateCamera: () => void; viewCssW: number; viewCssH: number; introT: number; zoom: number; applyZoom(): void; stop(): void;
};

/** the hanging bat's drawn top: its grip (the hook's height over its floor), 4 under it, less the tallest roost frame over its anchor
 *  at its drawn size (batArt.ts: ROOST_K 0.33 over the sheet's up) */
const batTop = (): number => {
  const names = ['roost_00', 'roost_01', 'roost_02', 'roost_03', 'roost_04', ...(FRUITBAT_SEQ.roost ?? []).slice(5)];
  const frames = FRUITBAT_ANIM as Record<string, { ay: number } | undefined>;
  const up = Math.max(...names.map((n) => frames[n]?.ay ?? 0));
  return BAT_ROW.floor - BAT_ROW.hookUp + 4 - (up * 0.33) / FRUITBAT_ANIM_UP;
};
/** the cub's drawn top: its rim round its middle (engine.ts: drawAura at 0.8 its size; readable.ts: the rim picture 1.5 that, each way) */
const cubTop = (e: Enemy): number => e.y - e.height * 0.8 * 1.5;

const TOYS: Array<{ id: string; layout: (s: Setting) => DirectLayout; floor: number; spots: number[]; far: number; top: (w: WantPlay) => number }> = [
  { id: WANT_BAT_TOY, layout: batToyLayout, floor: BAT_ROW.floor, spots: [820, 960, 1060], far: BAT_ROW.spawn, top: () => batTop() },
  { id: WANT_CUB_TOY, layout: cubToyLayout, floor: CUB_ROW.floor, spots: [1150, 1300, 1420], far: CUB_ROW.spawn + 100, top: (w) => cubTop(w.runs[0].body!) },
];

for (const toy of TOYS) {
  for (const setting of ['normal', 'easy'] as const) {
    for (const [w, h] of [[390, 844], [844, 390], [780, 360]] as const) {
      test(`${toy.id} ${setting} ${w}x${h}: standing near the wanting animal, its drawn top is under the HUD band and he is whole in view`, () => {
        setDifficulty(setting);
        DIRECT_LEVELS[toy.id] = { id: toy.id, layouts: [{ normal: toy.layout('normal'), easy: toy.layout('easy') }] };
        try {
          for (const x of toy.spots) {
            const r = withFixtureConfig(threadFixtureLevel(toy.id), () => new RealPlay(toy.id, 1));
            const e = r.e as unknown as Eng;
            e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e);
            e.viewCssW = w;
            e.viewCssH = h;
            e.introT = 99;
            e.applyZoom();
            try {
              r.stand(x, toy.floor);
              // (the view eases there: the frame's widening at GIANT_FRAME.rateOut, the aim at RUN.follow)
              for (let i = 0; i < 90; i++) r.frame();
              for (let i = 0; i < 30; i++) {
                r.frame();
                const band = (h > w ? HUD_BAND.port : HUD_BAND.land) / e.zoom;
                const cam = e.camera, top = toy.top(e.wants);
                const where = `he at x ${x}, frame ${i}: view y ${Math.round(cam.y)}..${Math.round(cam.y + cam.viewportHeight)}, band ${Math.round(band)}; its top ${Math.round(top)} draws at css y ${Math.round((top - cam.y) * e.zoom)} of ${h} (band ${h > w ? HUD_BAND.port : HUD_BAND.land})`;
                assert.ok(top - cam.y >= band - 0.5, `${where}: under the HUD band`);
                assert.ok(e.player.y - 104 >= cam.y + band - 0.5 && e.player.y <= cam.y + cam.viewportHeight, `${where}: he is whole in view (feet ${Math.round(e.player.y)})`);
              }
            } finally {
              e.stop();
            }
          }
          // (far across: the view is not asked)
          const r = withFixtureConfig(threadFixtureLevel(toy.id), () => new RealPlay(toy.id, 1));
          const e = r.e as unknown as Eng;
          try {
            r.stand(toy.far, toy.floor);
            for (let i = 0; i < 10; i++) r.frame();
            assert.equal(e.camFrame, null, `he at x ${toy.far}, far across: no frame`);
          } finally {
            e.stop();
          }
        } finally {
          delete DIRECT_LEVELS[toy.id];
          setDifficulty('normal');
        }
      });
    }
  }
}

for (const [w, h] of [[390, 844], [844, 390]] as const) {
  test(`job 7b, 3-81 ${w}x${h}: while the calmed bat's own calmed line is up, he dropped off the hook and walking on, the bat stays in view across whenever it fits with him; he whole`, async () => {
    const { readMs } = await import('./dotGuide.ts');
    const { HUD_BAND: BAND, WANT_NEAR } = await import('./cameraFollow.ts');
    const CALMED = "Look! It's copying you.";
    const L = batToyLayout('normal');
    (L.beats[1].wants![0] as { say?: unknown }).say = { calmed: CALMED };
    DIRECT_LEVELS[WANT_BAT_TOY] = { id: WANT_BAT_TOY, layouts: [{ normal: L, easy: L }] };
    try {
      const r = withFixtureConfig(threadFixtureLevel(WANT_BAT_TOY), () => new RealPlay(WANT_BAT_TOY, 1));
      const e = r.e as unknown as Eng & { ropes: Array<{ id: number; x0: number; x1: number; y: number }>; ropeId: number; gameTime: number; wants: { runs: Array<{ calmAt: number; s: { phase: string }; row: { hook?: { x0: number; x1: number } } }> } };
      e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e);
      e.viewCssW = w;
      e.viewCssH = h;
      e.introT = 99;
      e.applyZoom();
      try {
        const run = e.wants.runs[0];
        const k = run.row.hook!;
        const rope = e.ropes.find((q) => q.x0 === k.x0 && q.x1 === k.x1)!;
        for (let i = 0; i < 30 * 3 && run.s.phase !== 'calm'; i++) {
          Object.assign(e.player, { x: (k.x0 + k.x1) / 2, y: rope.y + 86, vx: 0, vy: 0, grounded: false, climbing: false, hanging: true });
          e.ropeId = rope.id;
          r.frame();
        }
        assert.equal(run.s.phase, 'calm');
        // (he drops at once and walks on)
        Object.assign(e.player, { hanging: false });
        const readS = readMs(CALMED) / 1000;
        const batX0 = BAT_ROW.bat - 80, batX1 = BAT_ROW.bat + 10;
        let checked = 0;
        for (let i = 0; i < 30 * 6; i++) {
          r.frame({ right: true });
          const since = e.gameTime - run.calmAt;
          if (since > readS || since < 1.2) continue;
          const vw = e.camera.viewportWidth, cam = e.camera;
          // (the rule holds while he is within WANT_NEAR of the bat's drawn box (batArt.ts hangBatBox: its right edge ~119 past its grip))
          const near = e.player.x - (BAT_ROW.bat + 119) <= WANT_NEAR;
          const fits = near && (e.player.x + 30) - batX0 + 2 * 40 + 1 <= vw;
          const band = (h > w ? BAND.port : BAND.land) / e.zoom;
          assert.ok(e.player.x - 30 >= cam.x - 0.5 && e.player.x + 30 <= cam.x + vw + 0.5 && e.player.y - 104 >= cam.y + band - 0.5, `he is whole (he ${Math.round(e.player.x)}, view ${Math.round(cam.x)}..${Math.round(cam.x + vw)})`);
          if (!fits) continue;
          assert.ok(batX0 >= cam.x - 0.5 && batX1 <= cam.x + vw + 0.5, `${since.toFixed(1)} s after the calm, he at ${Math.round(e.player.x)}: the bat ${batX0}..${batX1} in the view ${Math.round(cam.x)}..${Math.round(cam.x + vw)}`);
          checked++;
        }
        assert.ok(checked >= 10, `frames checked: ${checked}`);
      } finally {
        e.stop();
      }
    } finally {
      delete DIRECT_LEVELS[WANT_BAT_TOY];
    }
  });
}

for (const [w, h] of [[390, 844], [844, 390]] as const) {
  test(`job 10, 3-81 ${w}x${h}: the engine says whether a want is in the camera's view (wantInView): the calmed bat in view by it, out once he has walked far on`, () => {
    const L = batToyLayout('normal');
    DIRECT_LEVELS[WANT_BAT_TOY] = { id: WANT_BAT_TOY, layouts: [{ normal: L, easy: L }] };
    try {
      const r = withFixtureConfig(threadFixtureLevel(WANT_BAT_TOY), () => new RealPlay(WANT_BAT_TOY, 1));
      const e = r.e as unknown as Eng & { wantInView?: (id: string) => boolean; wants: { runs: Array<{ s: { phase: string } }> } };
      e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e);
      e.viewCssW = w;
      e.viewCssH = h;
      e.introT = 99;
      e.applyZoom();
      try {
        assert.equal(typeof e.wantInView, 'function', 'engine.ts wantInView');
        r.stand(BAT_ROW.bat - 150, BAT_ROW.floor);
        for (let i = 0; i < 60; i++) r.frame();
        assert.equal(e.wantInView!('bat'), true, 'by the bat: in view');
        r.stand(BAT_ROW.exit, BAT_ROW.floor);
        for (let i = 0; i < 90; i++) r.frame();
        assert.equal(e.wantInView!('bat'), false, `far on (he at ${Math.round(e.player.x)}, view ${Math.round(e.camera.x)}..${Math.round(e.camera.x + e.camera.viewportWidth)}): out of view`);
        assert.equal(e.wantInView!('nobody'), true, 'an id no want has: not out (nothing to end)');
      } finally {
        e.stop();
      }
    } finally {
      delete DIRECT_LEVELS[WANT_BAT_TOY];
    }
  });
}
