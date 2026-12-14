/**
 * THE SHELTER IN VIEW SIDEWAYS (ENG-CAM39 job 12, the lead's ruling (c) 12-14: a camera rule, never a level that dodges the HUD). 4-1 teaches
 * "grit falls, a rock is coming, get under the ledge": the shelter is an OVERHANG, a shelf over the floor he stands on (direct/lay.ts
 * Beat.rocks: a shelf over a rock's column is an overhang, and a rock never falls there). Sideways the slab sat partly behind the HUD band:
 * the player could not see the roof he is told to get under. Here, on the claw toy (direct/clawHarness.ts, 4-82: the same shelf 4-1 lays,
 * a lip of the face 30 px thick over the ledge, with its loose rock a step before it), sideways: under the overhang, and coming to it
 * with the rock between, its drawn lip's top is under the band at every frame and he is whole in view. Upright the view already holds it.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { GameEngine } from './engine.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { CLAW_TOY, CLAW_ROW as T, clawToyLayout } from './direct/clawHarness.ts';
import { HUD_BAND, HERO_HEAD } from './cameraFollow.ts';

type Eng = {
  camera: { x: number; y: number; viewportWidth: number; viewportHeight: number };
  player: { x: number; y: number };
  updateCamera: () => void; viewCssW: number; viewCssH: number; introT: number; zoom: number; applyZoom(): void; stop(): void;
};

/** the overhang's drawn top: its lip picture's top (the toy lays it 12 px over the shelf's top), and the shelf's underside */
const shelfTop = T.ledge - T.overhangUp;
const lipTop = shelfTop - 12;
const shelfFoot = shelfTop + 30;

/** under it (its middle and near both ends), and coming to it a step before the rock, the rock between him and it */
const SPOTS = [T.overhang[0] + 30, (T.overhang[0] + T.overhang[1]) / 2, T.overhang[1] - 30, T.rock.x - 150];

for (const setting of ['normal', 'easy'] as const) {
  for (const [w, h] of [[844, 390], [780, 360]] as const) {
    test(`4-82 ${setting} ${w}x${h}: under the overhang, and coming to it with the rock between, its lip and underside are under the HUD band and he is whole`, () => {
      setDifficulty(setting);
      DIRECT_LEVELS[CLAW_TOY] = { id: CLAW_TOY, layouts: [{ normal: clawToyLayout('normal'), easy: clawToyLayout('easy') }] };
      try {
        for (const x of SPOTS) {
          const r = withFixtureConfig(threadFixtureLevel(CLAW_TOY), () => new RealPlay(CLAW_TOY, 1));
          const e = r.e as unknown as Eng;
          e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e);
          e.viewCssW = w;
          e.viewCssH = h;
          e.introT = 99;
          e.applyZoom();
          try {
            r.stand(x, T.ledge);
            // (the view eases there: at most CAM_RISE_STEP a frame, then the aim's own ease)
            for (let i = 0; i < 120; i++) r.frame();
            for (let i = 0; i < 45; i++) {
              r.frame();
              const band = HUD_BAND.land / e.zoom;
              const cam = e.camera;
              const where = `he at x ${x}, frame ${i}: view y ${Math.round(cam.y)}..${Math.round(cam.y + cam.viewportHeight)}, band ${Math.round(band)}; the lip's top ${lipTop} draws ${Math.round(lipTop - cam.y)} into the view`;
              assert.ok(lipTop - cam.y >= band - 0.5, `${where}: under the HUD band`);
              assert.ok(shelfFoot <= cam.y + cam.viewportHeight, `${where}: its underside in view`);
              assert.ok(e.player.y - HERO_HEAD >= cam.y + band - 0.5 && e.player.y <= cam.y + cam.viewportHeight, `${where}: he is whole in view (feet ${Math.round(e.player.y)})`);
            }
          } finally {
            e.stop();
          }
        }
      } finally {
        delete DIRECT_LEVELS[CLAW_TOY];
        setDifficulty('normal');
      }
    });
  }
}
