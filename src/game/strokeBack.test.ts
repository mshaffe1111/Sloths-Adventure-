/**
 * THE LOOK BACK CAN ALWAYS BE LEFT (ENG-W6STROKE; the lead, 12-23: a held picture that cannot be left would be refused by the store). While the whole
 * climb is on the screen its leaf is faded out, so: the app left, the browser's back and Android's back button each pause it where it is, and it goes on
 * from there; and a tap ends it. Android's button and the app going away reach the game by App.tsx androidBack and androidAway, which ask only what
 * screen is up: it is 'playing' until the engine says the level is won, and the engine says so only when the look back is over.
 */
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { STROKE_TOY, strokeToyLayout } from './direct/strokeHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { lookBackSecs } from './stroke.ts';

type Eng = Record<string, any>;
const frames = (e: Eng, n: number) => { for (let i = 0; i < n; i++) e.loop((e.__t = (e.__t ?? 0) + 1000 / 30)); };

test('paused in the look back it holds, goes on from there, and only then is the level won; a tap ends it', () => {
  DIRECT_LEVELS[STROKE_TOY] = { id: STROKE_TOY, layouts: [{ normal: strokeToyLayout('normal'), easy: strokeToyLayout('easy') }] };
  withFixtureConfig(threadFixtureLevel(STROKE_TOY), () => {
    for (const tap of [false, true]) {
      const e = new RealPlay(STROKE_TOY, 1).e as unknown as Eng, piece = e.pieces.find((q: Eng) => q.kind === 'stroke');
      let won = 0;
      e.render = () => {};
      e.callbacks = { ...e.callbacks, onVictory: () => void won++ };
      e.isRunning = true; e.isPaused = false; e.lastRenderTime = e.lastTime = 0;
      frames(e, 3);
      const door = { x: e.currentStage.exitTotemX, y: e.currentStage.exitTotemY };
      for (let i = 0; i < 90 && !(piece.back >= 0); i++) { Object.assign(e.player, { x: door.x - 20, y: door.y, vx: 60, vy: 0, grounded: true }); frames(e, 1); }
      assert.ok(piece.back >= 0, 'he is at the door: it begins');
      frames(e, 45);
      const at = piece.back;
      assert.ok(at > 0.3 && at < lookBackSecs);
      e.pause();
      frames(e, 300);
      assert.equal(piece.back, at, 'ten seconds behind the menu: not a moment further');
      assert.equal(won, 0);
      e.lastRenderTime = e.lastTime = e.__t;
      e.resume();
      if (tap) { e.input.state.jumpPressed = true; frames(e, 1); e.input.state.jumpPressed = false; assert.ok(piece.back >= lookBackSecs, 'a tap ends it'); }
      else { frames(e, 30); assert.ok(piece.back > at && piece.back < lookBackSecs, 'and on from there'); assert.equal(won, 0); }
      frames(e, 30 * 14);
      assert.equal(won, 1);
      e.isRunning = false;
    }
  });
});

test('Android: Back and the app going away pause whatever is being played, and nothing of the look back takes Back for itself', () => {
  const app = readFileSync(new URL('../App.tsx', import.meta.url), 'utf8'), at = app.indexOf('androidBack.current = () => {'), away = app.indexOf('androidAway.current = () => {');
  const back = app.slice(at, app.indexOf('};', at)), gone = app.slice(away, app.indexOf('};', away));
  assert.match(back, /if \(screen === 'playing'\) pauseGame\(\);/);
  assert.match(gone, /if \(screen === 'playing'\) pauseGame\(\);/);
  assert.match(app, /addListener\('backButton', \(\) => androidBack\.current\(\)\)/);
  for (const f of ['./pieces/strokePiece.ts', './strokeArt.ts', './stroke.ts']) assert.doesNotMatch(readFileSync(new URL(f, import.meta.url), 'utf8'), /useBack|pushBack|backStack|setScreen/);
});
