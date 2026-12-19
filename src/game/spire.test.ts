/**
 * THE TURNING SPIRE's numbers (spire/spire.ts; ENG-49A's first proof, toy 4-96 direct/spireHarness.ts): the game stays flat and only the draw
 * is round, so the proof of "a true round tower" is that the flat strip REPEATS every turn and the round draw maps a copy one turn
 * round to the same place on the screen. In the real engine the view's middle is always him (walking turns the spire).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { angleAt, circ, lipLimit, sideX, SLICE, sliceWidth, spireCamX, stripU, unroll, type SpireSpec } from './spire/spire.ts';
import { SPIRE_ROW, SPIRE_TOY, spireToyRings, spireToySpec } from './direct/spireHarness.ts';
import { buildThreadFixtureStage, threadFixtureLevel } from './threadFixtureStage.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { spireToyLayout } from './direct/spireHarness.ts';

const S: SpireSpec = spireToySpec();
const C = circ(S);

test('a copy one turn round is the same picture: its angle and its strip column are the same, seen one turn on', () => {
  for (const x of [S.x0, S.x0 + 37.5, S.x0 + C * 0.6, S.x0 + C * 3 + 812]) {
    for (const centre of [S.x0 + 100, S.x0 + C * 2.3]) {
      assert.ok(Math.abs(angleAt(S, x, centre) - angleAt(S, x + C, centre + C)) < 1e-9, `angle at ${x}`);
    }
    assert.ok(Math.abs(stripU(S, x) - stripU(S, x + C)) < 1e-6 && Math.abs(stripU(S, x) - stripU(S, x + 5 * C)) < 1e-6, `strip column at ${x}`);
    assert.ok(stripU(S, x) >= 0 && stripU(S, x) < C);
  }
});

test('the rings laid flat repeat every turn, and the toy as the game builds it is exactly that strip, both settings', () => {
  const flat = unroll(S, spireToyRings());
  assert.equal(flat.length, spireToyRings().length * S.turns);
  for (const l of flat) {
    if (l.turn === S.turns - 1) continue;
    const next = flat.find((m) => m.turn === l.turn + 1 && Math.abs(m.x0 - (l.x0 + C)) < 1e-6 && m.y === l.y && Math.abs(m.x1 - m.x0 - (l.x1 - l.x0)) < 1e-6);
    assert.ok(next, `the ledge at ${l.x0.toFixed(1)} (ring y ${l.y}) has its copy one turn on`);
  }
  for (const s of ['normal', 'easy'] as const) {
    const st = buildThreadFixtureStage(threadFixtureLevel(SPIRE_TOY), s);
    assert.deepEqual(st.spire, S, `${s}: the stage carries its spire`);
    const plats = st.platforms;
    t0: for (const pl of plats) {
      if (pl.x + C > S.x0 + S.turns * C - 1) continue t0;
      const twin = plats.find((q) => Math.abs(q.x - (pl.x + C)) < 1 && q.y === pl.y && Math.abs(q.width - pl.width) < 1);
      assert.ok(twin, `${s}: the platform at ${pl.x.toFixed(1)},${pl.y} repeats one turn on`);
    }
    assert.ok(plats.length >= spireToyRings().length * S.turns, `${s}: every ledge of every turn is laid (${plats.length})`);
  }
});

test('the round draw: the front is the middle of the spire, the edge is R out, a ledge lip shows past the rock only so far, and every sheared slice stays on the curve', () => {
  assert.equal(sideX(S, 0, S.depth), 0);
  assert.ok(Math.abs(sideX(S, Math.PI / 2) - S.r) < 1e-9 && Math.abs(sideX(S, -Math.PI / 2, S.depth) + S.r + S.depth) < 1e-9);
  const lim = lipLimit(S, S.depth);
  assert.ok(lim > Math.PI / 2 && lim < Math.PI, `a lip shows a little past the edge (${lim.toFixed(3)} rad)`);
  assert.ok(Math.abs(sideX(S, lim, S.depth) - S.r) < 1e-6, 'at the limit the lip is exactly at the rock edge');
  assert.equal(lipLimit(S, 0), Math.PI / 2);
  // the slices round the front half, as the draw walks them (left to right), each SHEARED to the curve at its two sides (spireArt.ts
  // shearStamp, ENG-49B: it replaced ENG-49A's square slices, whose tops stepped): every slice's straight edges stay within SLICE.tol
  // device px of the true curve, across (x goes as sin) and up (the look down's rise goes as 1 - cos), at the tilt the draw uses
  // (spireArt.ts SPIRE_TILT 0.16) and a phone's 2x; or the slice is held to its few px on the screen near the edge
  const tiltSin = Math.sin(0.16), k = 2;
  const x = (a: number) => S.r * Math.sin(a) * k, y = (a: number) => S.r * (1 - Math.cos(a)) * tiltSin * k;
  let n = 0, worst = 0;
  for (let a = -Math.PI / 2; a < Math.PI / 2 - 1e-6; n++) {
    const b = Math.min(Math.PI / 2, a + sliceWidth(a, S.r, tiltSin, k));
    assert.ok(b - a >= Math.min(SLICE.min, Math.PI / 2 - a) - 1e-12 && b - a <= SLICE.max + 1e-12);
    // (the chord's worst stray: sampled along the slice against the straight line between its ends)
    let stray = 0;
    for (let i = 1; i < 8; i++) {
      const t = i / 8, m = a + (b - a) * t;
      stray = Math.max(stray, Math.abs(x(m) - (x(a) + (x(b) - x(a)) * t)), Math.abs(y(m) - (y(a) + (y(b) - y(a)) * t)));
    }
    const onScreen = Math.abs(x(b) - x(a));
    assert.ok(stray <= SLICE.tol + 0.05 || onScreen <= SLICE.px * 1.6 + 0.5, `a slice at ${a.toFixed(3)} strays ${stray.toFixed(2)} px over ${onScreen.toFixed(2)} px`);
    if (onScreen > SLICE.px * 1.6 + 0.5) worst = Math.max(worst, stray);
    a = b;
  }
  assert.ok(n < 60, `${n} slices round the front half`);
  console.log(`# the rock in ${n} slices; the worst stray of a slice's straight edge ${worst.toFixed(2)} device px`);
});

test('in the real engine, on the spire the view\'s middle is always him: walking turns the spire', () => {
  DIRECT_LEVELS[SPIRE_TOY] = { id: SPIRE_TOY, layouts: [{ normal: spireToyLayout('normal'), easy: spireToyLayout('easy') }] };
  try {
    withFixtureConfig(threadFixtureLevel(SPIRE_TOY), () => {
      const r = new RealPlay(SPIRE_TOY, 1);
      r.e.spire = S;
      // (the harness skips the camera as cosmetic: here it is the thing under test, so the engine's own runs)
      delete r.e.updateCamera;
      const ring1 = SPIRE_ROW.foot - SPIRE_ROW.ringH;
      r.stand(S.x0 + 2 * C + 60, ring1);
      let worst = 0;
      for (let i = 0; i < 90; i++) {
        r.frame({ right: true });
        // (the view's width is read each frame: the zoom eases in at the start)
        worst = Math.max(worst, Math.abs(r.e.camera.x + r.e.camera.viewportWidth / 2 - r.p.x));
      }
      t_diag(`walked ${Math.round(r.p.x - (S.x0 + 2 * C + 60))} px; the view's middle was at most ${worst.toFixed(2)} px off him`);
      assert.ok(r.p.x > S.x0 + 2 * C + 300, 'he walked round');
      assert.ok(worst < 0.01, `the view's middle stays on him (${worst})`);
      assert.equal(spireCamX(500, 400), 300);
    });
  } finally {
    delete DIRECT_LEVELS[SPIRE_TOY];
  }
});

function t_diag(s: string) {
  console.log(`# ${s}`);
}
