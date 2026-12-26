/**
 * THE HORN FAR ABOVE (ENG-41A P4; pieces/hornPiece.ts, sfx.ts horn, audio.ts playHorn, direct/lay.ts Beat.horns), on the horn's toy row
 * (direct/hornHarness.ts, 4-83), on the REAL engine (RealPlay), both settings: it sounds once as he passes its x, never before it, never
 * again on a re-cross or after a respawn past its flag; it is a sound of its own (the synthesized horn: no recorded effect stands in), and
 * nothing else: no words, no hurt.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { HORN_TOY, HORN_ROW as T, hornToyLayout } from './direct/hornHarness.ts';
import { sound } from './audio.ts';
import { SFX } from '../audio/sfx.ts';
import { recFor } from '../audio/sfxRec.ts';

test('the horn is a sound of its own: the synthesized far horn, no recorded effect in its place', () => {
  assert.equal(typeof SFX.horn, 'function');
  assert.equal(recFor('horn', undefined), null);
});

for (const setting of ['normal', 'easy'] as const) {
  test(`${setting}: the horn sounds once as he passes it; never before, never again (a re-cross, a respawn); no words, no hurt`, () => {
    setDifficulty(setting);
    DIRECT_LEVELS[HORN_TOY] = { id: HORN_TOY, layouts: [{ normal: hornToyLayout('normal'), easy: hornToyLayout('easy') }] };
    const r = withFixtureConfig(threadFixtureLevel(HORN_TOY), () => new RealPlay(HORN_TOY, 1));
    const e = r.e as unknown as { player: { x: number; hp: number }; respawnAtCheckpoint(why: string): void; stop(): void };
    const was = sound.playHorn;
    const at: number[] = [];
    sound.playHorn = () => { at.push(Math.round(e.player.x)); };
    try {
      r.safe = false;
      const hp = e.player.hp;
      const said = r.said.length;
      for (let i = 0; i < 400 && e.player.x < T.horn - 30; i++) r.frame({ right: true });
      assert.deepEqual(at, [], 'not before its x');
      for (let i = 0; i < 400 && e.player.x < T.flag + 80; i++) r.frame({ right: true });
      assert.equal(at.length, 1, 'once as he passes');
      assert.ok(at[0] >= T.horn && at[0] < T.horn + 40, `at its x (${at[0]})`);
      for (let i = 0; i < 400 && e.player.x > T.horn - 200; i++) r.frame({ left: true });
      for (let i = 0; i < 400 && e.player.x < T.flag + 80; i++) r.frame({ right: true });
      e.respawnAtCheckpoint('pit');
      // (he lifts and pushes again: who holds on is told to, liftAgain.ts, and here nobody is to say a word)
      r.frame({});
      for (let i = 0; i < 60; i++) r.frame({ right: true });
      assert.equal(at.length, 1, 'never again: a re-cross, a respawn');
      assert.equal(e.player.hp, hp, 'no hurt');
      assert.equal(r.said.length, said, 'no words');
    } finally {
      sound.playHorn = was;
      e.stop();
      delete DIRECT_LEVELS[HORN_TOY];
      setDifficulty('normal');
    }
  });
}
