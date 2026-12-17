/**
 * THE SOLDIERS' LINES (ENG-44A P1; 4-4 "Both Hands": "hanging is his rest, not the ground"; direct/lay.ts Beat.lines and LianaRow.line,
 * engine.ts updateRope lineHeld; the lines toy direct/linesHarness.ts, 4-70), on both settings, in the REAL engine:
 *   - a taut line is a required Rope with the 'line' look, a hanging line a swing liana with `line`; lineFaults refuses a short line;
 *   - hanging is his rest: at a line's end, his thumb held on outward, he holds on (a rope over a ledge lets him walk off its end);
 *   - a line is caught FALLING from a line: a tapped hop (no thumb on Up) from one line's end to the next is caught (RED on the base:
 *     a falling catch needed Up, or a jump from the rope's own ledge, engine.ts ownJump, and over the white he never stands);
 *   - the toy's whole way: the teach line from the ledge, line A to its end, the hop onto the hanging line, the let-go onto line B.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, lineFaults, LINE, type DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { HANG_DROP } from './rope.ts';
import { LINES_ROW as T, LINES_TOY, linesToyLayout } from './direct/linesHarness.ts';

type Setting = 'normal' | 'easy';
const SETTINGS: Setting[] = ['normal', 'easy'];

/** play `layout` (both settings' the same) as the lines toy's id, in the real engine */
function play<R>(layout: (s: Setting) => DirectLayout, s: Setting, fn: (r: RealPlay) => R): R {
  setDifficulty(s);
  const was = DIRECT_LEVELS[LINES_TOY];
  DIRECT_LEVELS[LINES_TOY] = { id: LINES_TOY, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(LINES_TOY), () => fn(new RealPlay(LINES_TOY, 1)));
  } finally {
    if (was) DIRECT_LEVELS[LINES_TOY] = was; else delete DIRECT_LEVELS[LINES_TOY];
    setDifficulty('normal');
  }
}

/** two taut lines over the white, `gap` px apart, end to end at one height (the hop between lines) */
const HOP = { y: 400, a: [500, 1000], floor: 700 } as const;
const twoLines = (gap: number) => (_s: Setting): DirectLayout => ({
  width: 3000, height: 1100, spawn: { x: 150, floor: HOP.floor }, exit: { x: 2800, floor: HOP.floor },
  beats: [{ name: 'A two lines', x0: 0, x1: 3000, floors: [{ x0: 0, x1: 400, y: HOP.floor }, { x0: 2500, x1: 3000, y: HOP.floor }],
    lines: [{ x0: HOP.a[0], x1: HOP.a[1], y: HOP.y }, { x0: HOP.a[1] + gap, x1: HOP.a[1] + gap + 600, y: HOP.y }] }],
});

test('a taut line is a required rope with the line look, a hanging line a swing liana with line; a short line is refused', () => {
  const st = layDirect(threadFixtureLevel(LINES_TOY), linesToyLayout('normal'), 'normal');
  assert.deepEqual(st.ropes!.map((r) => [r.x0, r.x1, r.y, r.look, r.required]), [
    [T.teach.x0, T.teach.x1, T.teach.y, 'line', true], [T.a.x0, T.a.x1, T.a.y, 'line', true], [T.b.x0, T.b.x1, T.b.y, 'line', true],
  ]);
  const sw = st.vines.filter((v) => v.isSwingingVine);
  assert.deepEqual(sw.map((v) => [v.x, v.topY, v.bottomY, v.line]), [[T.swing.x, T.swing.top, T.swing.bottom, true]]);
  assert.deepEqual(lineFaults([{ x0: 0, x1: 400, y: 300, beat: 'a' }], { width: 1000, height: 900 }), []);
  assert.match(lineFaults([{ x0: 0, x1: LINE.min - 1, y: 300, beat: 'a' }], { width: 1000, height: 900 }).join(), /under 120 px long/);
  assert.match(lineFaults([{ x0: 0, x1: 400, y: 300, foot: 200, beat: 'a' }], { width: 1000, height: 900 }).join(), /not under it/);
  const bad = linesToyLayout('normal');
  bad.beats[1].lines = [{ x0: 900, x1: 950, y: 554 }];
  assert.throws(() => layDirect(threadFixtureLevel(LINES_TOY), bad, 'normal'), /under 120 px long/);
});

for (const s of SETTINGS) {
  test(`${s}: hanging is his rest: at a line's end, his thumb held on outward for 3 s, he holds on`, () => {
    play(linesToyLayout, s, (r) => {
      const A = r.ropes.find((q) => q.x0 === T.a.x0)!;
      r.hang(A, A.x1 - 40, A.y + HANG_DROP);
      for (let i = 0; i < 90; i++) {
        r.frame({ right: true });
        assert.ok(r.p.hanging, `still hanging at frame ${i} (x ${Math.round(r.p.x)})`);
      }
      assert.equal(Math.round(r.p.x), A.x1);
    });
  });

  test(`${s}: a tapped hop from one line's end is caught by the next line, falling, with no thumb on Up`, () => {
    for (const gap of [80, 100]) {
      play(twoLines(gap), s, (r) => {
        r.useRealInput(80);
        const [A, B] = r.ropes;
        r.hang(A, A.x1 - 50, A.y + HANG_DROP);
        for (let i = 0; i < 5; i++) r.frame({ right: true });
        r.frame({ right: true, press: true, jump: true });
        let caught = -1, fell = false;
        for (let i = 0; i < 60 && caught < 0; i++) {
          r.frame({ right: true });
          if (r.p.hanging && r.e.ropeId === B.id) caught = i;
          if (r.p.vy > 40 && caught < 0) fell = true;
        }
        assert.ok(fell, `gap ${gap}: he was falling before he caught it (a falling catch)`);
        assert.ok(caught >= 0, `gap ${gap}: line B caught (he is at x ${Math.round(r.p.x)}, y ${Math.round(r.p.y)})`);
      });
    }
  });

  test(`${s}: the toy's way: the teach line from the ledge, line A, the hop onto the hanging line, the let-go onto line B`, () => {
    play(linesToyLayout, s, (r) => {
      // the teach line: a jump from the ledge under it puts his hands on it
      r.stand((T.teach.x0 + T.teach.x1) / 2, T.floor);
      r.frame({ press: true, jump: true });
      let hung = false;
      for (let i = 0; i < 30 && !hung; i++) { r.frame({ jump: i < 6 }); hung = !!r.p.hanging; }
      assert.ok(hung, 'the teach line caught from the ledge');
    });
    // line A's end, the hop onto the hanging line, and a let-go onto line B: some wait at A's end makes the whole way
    let made = -1;
    for (let wait = 0; wait < 90 && made < 0; wait += 3) {
      play(linesToyLayout, s, (r) => {
        const A = r.ropes.find((q) => q.x0 === T.a.x0)!, B = r.ropes.find((q) => q.x0 === T.b.x0)!;
        r.hang(A, A.x1, A.y + HANG_DROP);
        for (let i = 0; i < wait; i++) r.frame({});
        r.frame({ right: true, press: true, jump: true });
        let swung = 0;
        for (let i = 0; i < 240; i++) {
          // (on the swing: a tap as it swings forward, toward line B, after a moment on it)
          swung = r.p.isVineSwinging ? swung + 1 : 0;
          const fwd = swung > 20 && (r.p.swingAngularVelocity ?? 0) > 0.3 && (r.p.swingAngle ?? 0) > 0.05;
          r.frame(swung ? { right: true, press: fwd || undefined, jump: false } : { right: true, jump: i < 8 });
          if (r.p.hanging && r.e.ropeId === B.id) { made = wait; break; }
          if (r.p.y > T.mistTop + 100) break;
        }
      });
    }
    assert.ok(made >= 0, 'line A, the hanging line and line B make the way over the white');
  });
}
