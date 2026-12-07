/**
 * The walking giant's FAIRNESS, FLOWN in the real engine through the game's own InputEngine (realPlay.ts useRealInput: the touch
 * layer's press keep and minimum hold, as reference/specs/sims/flight.ts wires it), on the toy row (direct/gaitHarness.ts), Normal and
 * Easy, every frame of each sweep:
 *   - he comes to rest within SETTLE of lifting his thumb at a full run;
 *   - a thumb lifted any time up to (grace - 3 frames) after the stop begins is never heard, and one frame later is (the check bites);
 *   - a jump pressed on ANY frame before the listen window opens (a flick, a held jump, a double jump) is never heard: a move that
 *     began before the window opened is never punished; the same jumps pressed inside the open window are heard;
 *   - a thumb put down again inside the stop's last `shut` s (jumping the walk) is never heard: a stop that is ending never punishes.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, type Pad } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { GAIT_TOY, TOY, gaitCfg } from './direct/gaitHarness.ts';
import { withGaitToy } from './direct/gaitPlayHarness.ts';
import { SETTLE, type GaitState } from './gait.ts';
import { STILLNESS } from './stillness.ts';
import type { GaitPiece } from './pieces/gaitPiece.ts';

type Setting = 'normal' | 'easy';
const SETTINGS: Setting[] = ['normal', 'easy'];
const frames = (s: number) => Math.round(s * 30);

/** s before its first stop a flight's thumb is first read: enough for a full run as the stop begins; the jump sweep's, 1.6 (its earliest
 *  press is 1.5 s before the stop) */
const RUN_UP = 0.4, JUMP_RUN_UP = 1.6;
/** one flight on the toy row: he stands on its stretch as it sets off; `thumb` is asked each frame (stop0: the frame its first stop began, -1 before). Ends when it walks again */
function fly(setting: Setting, thumb: (f: number, stop0: number, s: GaitState) => Pad, runUp = RUN_UP) {
  setDifficulty(setting);
  try {
    return withGaitToy(() => {
      const sim = new RealPlay(GAIT_TOY, 1, gaitCfg);
      // (a phone held sideways, the wider of its two views: the engine's own camera runs on a stage with a giant, realPlay.ts)
      sim.e.canvas.getBoundingClientRect = () => ({ width: 844, height: 390, left: 0, top: 0 });
      sim.e.resizeCanvas();
      sim.useRealInput();
      const run = (sim.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait')!.runs[0];
      // (he runs AHEAD of it: its feet come down behind him, so these flights are of the listening alone)
      sim.stand(1950, TOY.floor);
      let stop0 = -1, rest = -1, lift = -1;
      // (he stands until RUN_UP before its first stop, then the thumb flies: a full run, its stop's start inside his view. A giant whose
      //  whole body is out of his view hears nothing (gait.ts, ENG-33Q): run from the first frame he was 900 px ahead of it at its stop)
      const runFrom = run.set.beats[0].steps * frames(run.set.stepS) - 1 - frames(runUp);
      for (let f = 0; f < 600; f++) {
        const pad = thumb(f, stop0, run.s);
        if (stop0 < 0 && f < runFrom) pad.right = false;
        if (stop0 >= 0 && lift < 0 && !pad.right) lift = f;
        sim.frame(pad);
        if (stop0 < 0 && run.s.phase === 'stop') stop0 = f;
        if (lift >= 0 && rest < 0 && sim.p.grounded && Math.abs(sim.p.vx) <= STILLNESS[setting].speed) rest = f;
        if (stop0 >= 0 && run.s.phase === 'walk') break;
      }
      return { stop0, rest, lift, misses: run.s.misses, stamps: run.s.stamps, set: run.set };
    });
  } finally {
    setDifficulty('normal');
  }
}
const SET = Object.fromEntries(SETTINGS.map((s) => [s, fly(s, () => ({})).set])) as Record<Setting, ReturnType<typeof fly>['set']>;
/** the frame the toy's first stop begins: its first beat's footfalls */
const stopAt = (s: Setting) => SET[s].beats[0].steps * frames(SET[s].stepS) - 1;

test('he comes to rest within SETTLE (0.2 s) of lifting his thumb at a full run, both settings', () => {
  for (const setting of SETTINGS) {
    const t = fly(setting, (_f, stop0) => ({ right: stop0 < 0 }));
    assert.ok(t.rest - t.lift <= frames(SETTLE), `${setting}: at rest ${t.rest - t.lift} frames after the lift`);
    assert.equal(t.misses, 0);
  }
});

test('the release sweep: a thumb lifted up to grace - 3 frames after the stop begins is never heard; one frame later it is', () => {
  for (const setting of SETTINGS) {
    const last = frames(SET[setting].grace) - 3;
    for (let R = 0; R <= last; R++) {
      const t = fly(setting, (f, stop0) => ({ right: stop0 < 0 || f < stop0 + R }));
      assert.equal(t.misses, 0, `${setting}: lifted ${R} frames into the stop`);
    }
    assert.ok(fly(setting, (f, stop0) => ({ right: stop0 < 0 || f < stop0 + last + 1 })).misses >= 1, `${setting}: lifted ${last + 1} frames in, it hears him`);
    // (the budget a thumb has from the moment the stop is announced, the head lifting)
    assert.ok((last / 30) + SET[setting].announce >= (setting === 'easy' ? 1.6 : 0.85), `${setting}: ${(last / 30 + SET[setting].announce).toFixed(2)} s from the announce`);
  }
});

/** the jumps a thumb makes: a flick (the touch's minimum hold), a held jump, a flick and a second flick in the air */
const JUMPS: Record<string, (f: number, at: number) => Pad> = {
  flick: (f, at) => ({ press: f === at }),
  held: (f, at) => ({ press: f === at, jump: f > at && f < at + 12 }),
  double: (f, at) => ({ press: f === at || f === at + 9 }),
};

test('the jump sweep: a jump pressed on any frame before the listen window opens is never heard (flick, held, double), thumb lifted as the stop begins', () => {
  for (const setting of SETTINGS) {
    const s0 = stopAt(setting), open = frames(SET[setting].grace);
    let flown = 0;
    for (const [name, jump] of Object.entries(JUMPS)) {
      // (from 1.5 s before the stop to the last frame before the window opens; a double's second press must be before it too)
      const lastIn = open - 1 - (name === 'double' ? 9 : 0);
      for (let J = -45; J <= lastIn; J++) {
        const t = fly(setting, (f, stop0) => ({ right: stop0 < 0, ...jump(f, s0 + J) }), JUMP_RUN_UP);
        assert.equal(t.stop0, s0);
        assert.equal(t.misses, 0, `${setting} ${name}: pressed ${J} frames from the stop's start`);
        flown++;
      }
    }
    assert.ok(flown >= 150, `${setting}: ${flown} jumps flown`);
  }
});

test('the same jumps pressed inside the open window are heard (the sweep bites)', () => {
  for (const setting of SETTINGS) {
    const s0 = stopAt(setting), open = frames(SET[setting].grace);
    for (const [name, jump] of Object.entries(JUMPS)) {
      const t = fly(setting, (f, stop0) => ({ right: stop0 < 0, ...jump(f, s0 + open + 2) }), JUMP_RUN_UP);
      assert.ok(t.misses >= 1, `${setting} ${name}`);
    }
  }
});

test('a stop that is ending never punishes: a thumb put down again in its last `shut` s is never heard; a frame earlier it is', () => {
  for (const setting of SETTINGS) {
    const set = SET[setting], end = stopAt(setting) + frames(set.beats[0].stop), shut = frames(set.shut);
    for (let K = 1; K <= shut; K++) {
      const t = fly(setting, (f, stop0) => ({ right: stop0 < 0 || f >= end - K }));
      assert.equal(t.misses, 0, `${setting}: down again ${K} frames before the walk`);
    }
    // (the engine reads the thumb a frame after it comes down: two frames earlier is the first it can hear)
    assert.ok(fly(setting, (f, stop0) => ({ right: stop0 < 0 || f >= end - shut - 3 })).misses >= 1, `${setting}: ${shut + 3} frames before, it hears him`);
  }
});
