/**
 * THE HORN ON THE LINE (ENG-44A P2; 4-4 "Both Hands": "the line ahead jerks and sags (they're working a winch); stop on your line, wait
 * for it to settle, go"; direct/lay.ts Beat.winches, pieces/winchPiece.ts, engine.ts updateRope Rope.jerk; the horn toy
 * direct/linesHarness.ts, 4-71), on both settings:
 *   - a winch is laid on its line, on the bar in whole bars, and Easy's horn warns twice as long as Normal's; winchFaults refuses a winch
 *     on no line, with no tempo, off whole bars, a short warn, or no quiet spell;
 *   - in the REAL engine: hanging still on line A through three horns he never lets go (A never jerks), and a horn sounds at each warn,
 *     Dot looking up by his head (the guide's Dot held, the piece's drawn);
 *   - hanging on line B when its jerk comes, he is shaken off (RED on the base: there was no winch); a hop to B during its jerk is not
 *     caught, the same hop in the calm is.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, winchFaults } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { HANG_DROP } from './rope.ts';
import { sound } from './audio.ts';
import { offLight } from './dotLight.ts';
import { winchPhase, type Winch } from './pieces/winchPiece.ts';
import { HORN_LINE_ROW as T, HORN_LINE_TOY, hornLineToyLayout } from './direct/linesHarness.ts';
import type { TempoSpec } from './tempo.ts';

type Setting = 'normal' | 'easy';
const SETTINGS: Setting[] = ['normal', 'easy'];
const lay = (s: Setting) => layDirect(threadFixtureLevel(HORN_LINE_TOY), hornLineToyLayout(s), s);

function play<R>(s: Setting, fn: (r: RealPlay, w: Winch) => R): R {
  setDifficulty(s);
  DIRECT_LEVELS[HORN_LINE_TOY] = { id: HORN_LINE_TOY, layouts: [{ normal: hornLineToyLayout('normal'), easy: hornLineToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(HORN_LINE_TOY), () => {
      const r = new RealPlay(HORN_LINE_TOY, 1);
      return fn(r, r.e.currentStage.winches![0]);
    });
  } finally {
    delete DIRECT_LEVELS[HORN_LINE_TOY];
    setDifficulty('normal');
  }
}
/** frames until the winch is next in `phase` (at its start) */
function waitFor(r: RealPlay, w: Winch, phase: 'warn' | 'jerk' | 'calm', pad = {}) {
  for (let i = 0; i < 30 * w.period * 2; i++) {
    const was = winchPhase(w, r.t).phase;
    r.frame(pad);
    if (was !== phase && winchPhase(w, r.t).phase === phase) return;
  }
  throw new Error(`the winch never reached ${phase}`);
}

test('a winch is laid on its line, on the bar; Easy warns twice as long; winchFaults refuses what is wrong', () => {
  const n = lay('normal'), e = lay('easy');
  const B = n.ropes!.find((r) => r.x0 === T.b.x0)!;
  assert.equal(n.winches!.length, 1);
  assert.equal(n.winches![0].rope, B.id);
  assert.ok(Math.abs(n.winches![0].period - 3 * 2.85) < 1e-6 && Math.abs(e.winches![0].period - 3 * 3.3) < 1e-6, 'three bars of each setting');
  assert.equal(n.winches![0].warn, T.winch.warn);
  assert.equal(e.winches![0].warn, 2 * T.winch.warn, 'Easy: the horn warns twice as long');
  const tempo: TempoSpec = { beats: 4, bar: 2.85, easyStretch: 3.3 / 2.85, lock: 0 };
  const lines = [T.a, T.b];
  const w = { x: 1600, y: T.b.y, ...T.winch, beat: 'b' };
  for (const easy of [false, true]) assert.deepEqual(winchFaults(w, lines, tempo, easy), []);
  assert.match(winchFaults({ ...w, y: 300 }, lines, tempo, false).join(), /on no taut line/);
  assert.match(winchFaults(w, lines, undefined, false).join(), /no tempo/);
  assert.match(winchFaults({ ...w, every: 2.5 }, lines, tempo, false).join(), /whole number of bars/);
  assert.match(winchFaults({ ...w, warn: 0.5 }, lines, tempo, false).join(), /under 1 s/);
  assert.match(winchFaults({ ...w, every: 1 }, lines, tempo, true).join(), /no quiet spell on Easy/);
  const bad = hornLineToyLayout('normal');
  bad.beats[1].winches = [{ ...bad.beats[1].winches![0], y: 300 }];
  assert.throws(() => layDirect(threadFixtureLevel(HORN_LINE_TOY), bad, 'normal'), /on no taut line/);
});

for (const s of SETTINGS) {
  test(`${s}: hanging still on line A through three horns he never lets go; each horn sounds, Dot looks up`, () => {
    play(s, (r, w) => {
      const A = r.ropes.find((q) => q.x0 === T.a.x0)!;
      const was = sound.playHorn;
      const heard: number[] = [];
      sound.playHorn = () => { heard.push(r.t); };
      try {
        r.hang(A, A.x1 - 30, A.y + HANG_DROP);
        let looked = 0;
        const end = r.t + 3 * w.period;
        while (r.t < end) {
          r.frame({});
          assert.ok(r.p.hanging && r.e.ropeId === A.id, `still on A at t ${r.t.toFixed(2)}`);
          assert.ok(!A.jerk, 'A never jerks');
          if (winchPhase(w, r.t).phase === 'warn') {
            const light = offLight();
            for (const pc of (r.e as unknown as { pieces: Array<{ kind: string; dotLight?(h: unknown, o: typeof light): void }> }).pieces) if (pc.kind === 'winch') pc.dotLight?.(null, light);
            if (light.held) looked++;
          }
        }
        assert.ok(heard.length >= 3, `a horn at every warn (${heard.length})`);
        for (const t of heard) assert.equal(winchPhase(w, t).phase, 'warn');
        assert.ok(looked > 0, 'Dot looks up in the warn');
      } finally {
        sound.playHorn = was;
      }
    });
  });

  test(`${s}: on line B when its jerk comes he is shaken off`, () => {
    play(s, (r, w) => {
      const B = r.ropes.find((q) => q.x0 === T.b.x0)!;
      waitFor(r, w, 'calm');
      r.hang(B, (B.x0 + B.x1) / 2, B.y + HANG_DROP);
      r.frame({});
      assert.ok(r.p.hanging, 'on B in the calm');
      waitFor(r, w, 'jerk');
      r.frame({});
      assert.ok(!r.p.hanging, 'shaken off as B jerks');
      let low = r.p.y;
      for (let i = 0; i < 30; i++) { r.frame({}); low = Math.max(low, r.p.y); }
      assert.ok(low > B.y + HANG_DROP + 100, 'and falls');
    });
  });

  test(`${s}: a hop from A to B is caught in the calm, and not during the jerk`, () => {
    for (const when of ['calm', 'jerk'] as const) {
      play(s, (r, w) => {
        const A = r.ropes.find((q) => q.x0 === T.a.x0)!, B = r.ropes.find((q) => q.x0 === T.b.x0)!;
        r.hang(A, A.x1, A.y + HANG_DROP);
        // (press so he reaches B in the middle of the phase: the hop takes about half a second)
        waitFor(r, w, when === 'calm' ? 'calm' : 'warn');
        if (when === 'jerk') for (let i = 0; i < Math.round(30 * (w.warn - 0.2)); i++) r.frame({});
        // (a grab is heard: the catch's own sound; during the jerk there is none, not even for a frame)
        const was = sound.playVineGrab;
        let grabs = 0;
        sound.playVineGrab = () => { grabs++; };
        try {
          r.frame({ right: true, press: true, jump: true });
          let caught = false;
          for (let i = 0; i < 40 && !caught; i++) { r.frame({ right: true }); caught = !!r.p.hanging && r.e.ropeId === B.id; }
          assert.equal(caught, when === 'calm', `${when}: caught ${caught}`);
          assert.equal(grabs, when === 'calm' ? 1 : 0, `${when}: grabs ${grabs}`);
        } finally {
          sound.playVineGrab = was;
        }
      });
    }
  });
}
