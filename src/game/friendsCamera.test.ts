/**
 * THE FRIENDS' FRAMING (ENG-BAT job 3; friends.ts friendsFocus, pieces/friendsPiece.ts, the engine's one focus rule PieceHost.focus ->
 * cameraFollow.ts focusY): while a friend is coming, and its piece until he reaches it, the view keeps him AND it below the HUD band.
 * DIRECT-39's stills on 3-9 sideways: as the bats brought the root (FRIENDS.gap after the step) it drew at about y 95 of 780 with the bats
 * along the top edge, under the HUD (cameraFollow.ts HUD_BAND, to ~y 150), while he stood at the foot or on the step. On the toy (3-77,
 * direct/friendsHarness.ts), with the game's own camera at a phone's size upright and sideways, both settings: from the bats' half-way
 * to the root hung, the carried root's drawn top (its bats included: friendsArt.ts drawBatsRoot) is in the view and under the HUD band,
 * and he is whole in the view.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { GameEngine } from './engine.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { FRIENDS_ROW, FRIENDS_TOY, friendsToyLayout } from './direct/friendsHarness.ts';
import { HUD_BAND } from './cameraFollow.ts';
import { FRIENDS, comeU, type FriendsRun } from './friends.ts';
import type { WantPlay } from './wantPlay.ts';

type Eng = {
  camera: { x: number; y: number; viewportWidth: number; viewportHeight: number };
  player: { x: number; y: number };
  wants: WantPlay;
  pieces: Array<{ kind: string; chimneys?: Array<{ run: FriendsRun }> }>;
  updateCamera: () => void; viewCssW: number; viewCssH: number; introT: number; zoom: number; applyZoom(): void; stop(): void;
};
const T = FRIENDS_ROW;
/** where he stands as the bats come: at the foot, and on the pangolins' step (its top: FRIENDS.step.h over the floor) */
const SPOTS = [{ name: 'at the foot', x: T.foot + 20, y: T.floor }, { name: 'on the step', x: T.step.normal, y: T.floor - FRIENDS.step.h }] as const;
/** the carried bats' top over the root's line as they fly in (u: 0..1; friendsArt.ts drawBatsRoot: it lifts 40 eased out, the bats ride
 *  16 over it, the flying cycle's frames reach 43 over their anchor at batArt.ts FLY_K) */
const carriedTop = (rootY: number, u: number) => rootY - 40 * (1 - u) * (1 - u) - 16 - 43;

for (const setting of ['normal', 'easy'] as const) {
  for (const [w, h] of [[390, 844], [844, 390], [780, 360]] as const) {
    test(`3-77 ${setting} ${w}x${h}: as the bats bring the root, it and its bats are under the HUD band and he is whole in view`, () => {
      setDifficulty(setting);
      DIRECT_LEVELS[FRIENDS_TOY] = { id: FRIENDS_TOY, layouts: [{ normal: friendsToyLayout('normal'), easy: friendsToyLayout('easy') }] };
      try {
        for (const spot of SPOTS) {
          const r = withFixtureConfig(threadFixtureLevel(FRIENDS_TOY), () => new RealPlay(FRIENDS_TOY, 1));
          const e = r.e as unknown as Eng;
          e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e);
          e.viewCssW = w;
          e.viewCssH = h;
          e.introT = 99;
          e.applyZoom();
          try {
            for (const run of e.wants.runs) { run.s.phase = 'calm'; run.calmAt = 0; if (run.wall) run.wall.broken = true; }
            const c = e.pieces.find((q) => q.kind === 'friends')!.chimneys![0];
            const rootY = T.cliff.y - T.root.up;
            // (he walks up to the foot from a little back, as he would, then stands where the spot is, once the step is there)
            r.stand(T.foot - 300, T.floor);
            for (let i = 0; i < 60; i++) r.frame();
            for (let i = 0; i < 90 && e.player.x < T.foot + 20; i++) r.frame({ right: true });
            for (let i = 0; i < 36; i++) r.frame();
            r.stand(spot.x, spot.y);
            const q = c.run.pieces[1];
            let checked = 0;
            for (let i = 0; i < 150 && !(q.phase === 'landed' && r.e.gameTime - q.landed > 0.5); i++) {
              r.frame();
              const u = comeU(q, r.e.gameTime);
              if (u < 0.5) continue;
              const band = (h > w ? HUD_BAND.port : HUD_BAND.land) / e.zoom;
              const cam = e.camera;
              const top = carriedTop(rootY, Math.min(1, u));
              const where = `${spot.name} u ${u.toFixed(2)} ${q.phase}: view y ${Math.round(cam.y)}..${Math.round(cam.y + cam.viewportHeight)}, band ${Math.round(band)}; the root's top ${Math.round(top)} draws at css y ${Math.round((top - cam.y) * e.zoom)} of ${h}`;
              assert.ok(top - cam.y >= band - 0.5, `${where}: under the HUD band`);
              assert.ok(e.player.y - 80 >= cam.y + band - 0.5 && e.player.y <= cam.y + cam.viewportHeight, `${where}: he is whole in view (feet ${Math.round(e.player.y)})`);
              checked++;
            }
            assert.ok(checked >= 15, `${spot.name}: frames checked ${checked}`);
          } finally {
            e.stop();
          }
        }
      } finally {
        delete DIRECT_LEVELS[FRIENDS_TOY];
        setDifficulty('normal');
      }
    });
  }
}

test('friendsFocus: a coming piece is framed; a landed one until he reaches its hold or FRIENDS.hold s pass; never one landed by a respawn, nor far across', async () => {
  const { friendsChimney } = await import('./direct/friendsHarness.ts');
  const { friendsFocus, friendsRespawn, friendsStep, newFriendsRun } = await import('./friends.ts');
  const f = { ...friendsChimney('normal'), dir: 1 as const };
  const run = newFriendsRun(f);
  const landed: number[] = [];
  const on = () => true;
  assert.equal(friendsFocus(f, run, 0, T.foot + 20, T.floor), null, 'nothing before the foot');
  friendsStep(f, run, 10, T.foot + 20, on, landed);
  assert.ok(friendsFocus(f, run, 10, T.foot + 20, T.floor), 'the step coming: framed');
  for (let t = 10; t <= 12.3; t += 1 / 30) friendsStep(f, run, t, T.foot + 20, on, landed);
  const rootY = T.cliff.y - T.root.up;
  const b = friendsFocus(f, run, 12.3, T.foot + 20, T.floor)!;
  assert.ok(b && b.y0 <= rootY - FRIENDS.batsUp, 'the root (landed) framed with its bats over it');
  assert.ok(friendsFocus(f, run, 12.3, T.foot + 20 + 9000, T.floor) === null, 'far across: not framed');
  // (all three landed; past the hold: nothing)
  for (let t = 12.3; t <= 20; t += 1 / 30) friendsStep(f, run, t, T.foot + 20, on, landed);
  assert.equal(friendsFocus(f, run, 20, T.foot + 20, T.floor), null, `past FRIENDS.hold (${FRIENDS.hold} s): the usual follow`);
  // (a respawn lands them at once: nothing arrives, nothing framed)
  const run2 = newFriendsRun(f);
  run2.started = true;
  friendsRespawn(f, run2, 30, on, landed);
  assert.equal(friendsFocus(f, run2, 30, T.foot + 20, T.floor), null, 'landed by a respawn: not framed');
});
