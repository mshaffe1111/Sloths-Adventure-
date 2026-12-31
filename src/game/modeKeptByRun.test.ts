/**
 * EN-F things-4b (the owner's check on things-4): the engine keeps the mode the stage was built on (engine.ts `easy`), and two places
 * outside it still read the menu's mode live, so a pause-menu switch mid-stage ("It starts from the next stage") changed them at once:
 *  (a) a guardian's openings (bossAI.ts, openMul), longer on Easy;
 *  (b) the input's jump buffer (inputEngine.ts pressKeep) changed length mid-stage.
 * Correct: both follow the mode the run is played on, handed in by the engine.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { headlessCanvas } from './headlessDom.ts';
import { RealPlay } from './realPlay.ts';
import { setDifficulty, switchDifficulty } from './difficulty.ts';
import { EASY_OPEN_MUL, type BossDef } from './bossAI.ts';
import { GameEngine } from './engine.ts';
import { InputEngine, pressKeep } from './inputEngine.ts';
import { levelConfig } from './saveEngineHarness.ts';

test("(a) a guardian fight begun on Easy keeps Easy's longer openings when the menu is switched to Normal", () => {
  // (the closing flicker of the weak point went with the two fights that had it, 2-10 and 3-10; what holds in the guardians' own levels: guardianKeepsSetting.test.ts)
  setDifficulty('easy');
  try {
    const e = new RealPlay('1-10', 1).e;
    switchDifficulty('normal');
    assert.ok((e.bossDef as BossDef)?.openCue, '1-10: openings that are longer on Easy');
    assert.equal(e.openMul, EASY_OPEN_MUL, 'the run keeps the Easy openings after the switch');
  } finally {
    setDifficulty('normal');
  }
});

test("(b) the jump buffer is the run's, set by the engine as it builds the stage", () => {
  const cbs = { onProgressUpdate() {}, onVictory() {}, onDefeat() {} };
  setDifficulty('easy');
  try {
    const inp = new InputEngine();
    new GameEngine(headlessCanvas(), levelConfig('1-2'), inp, cbs as never);
    switchDifficulty('normal'); // (the pause menu, mid-stage)
    inp.triggerTouchUp();
    assert.equal((inp as unknown as { jumpBufferTimer: number }).jumpBufferTimer, pressKeep(true), "the Easy stage keeps Easy's buffer");
    // the next stage is built on the menu's mode now, and the same input follows it
    new GameEngine(headlessCanvas(), levelConfig('1-2'), inp, cbs as never);
    inp.triggerTouchUp();
    assert.equal((inp as unknown as { jumpBufferTimer: number }).jumpBufferTimer, pressKeep(false), "the next stage has Normal's");
    assert.notEqual(pressKeep(true), pressKeep(false));
  } finally {
    setDifficulty('normal');
  }
});
