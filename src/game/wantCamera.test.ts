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
