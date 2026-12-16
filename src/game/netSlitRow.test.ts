/**
 * HOLD IT OPEN in the REAL engine (ENG-45A piece 3; w4Net.ts; the toy direct/netSlitHarness.ts, 4-52), both settings: hanging still at
 * the slit on the net holds it open; Dot slips through and flies on to the far knot (no place under it for him), picks it, and the net
 * beyond unrolls. Climbing past the slit does nothing; letting go while she is in it sends her back out (unhurt) and the knot stays tied.
 * Easy: the slit is wider (held open sooner, from a wider place).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { NET_SLIT_ROW as T, NET_SLIT_TOY, netSlitToyLayout } from './direct/netSlitHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { SLIT, SLIT_EASY, atSlit, newSlit, stepSlit, type Slit } from './w4Net.ts';
import type { Net } from './net.ts';

type S = 'normal' | 'easy';
const play = <R,>(s: S, fn: (r: RealPlay) => R): R => {
  setDifficulty(s);
  DIRECT_LEVELS[NET_SLIT_TOY] = { id: NET_SLIT_TOY, layouts: [{ normal: netSlitToyLayout('normal'), easy: netSlitToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(NET_SLIT_TOY), () => fn(new RealPlay(NET_SLIT_TOY, 1)));
  } finally {
    delete DIRECT_LEVELS[NET_SLIT_TOY];
    setDifficulty('normal');
  }
};
type W4 = { knots: Array<{ phase: string }>; slits: Array<{ phase: string }> };
const w4 = (r: RealPlay) => (r.e as unknown as { w4: W4 }).w4;
const net2 = (r: RealPlay) => (r.e as unknown as { nets: Net[] }).nets.find((n) => n.id === 2)!;

/** onto the net and to the slit's place as the stage laid it (its own x0..x1 and feet, w4Net.ts slitSpot) */
function toSlit(r: RealPlay) {
  const sl = (r.e as unknown as { w4: { w4: { slits: Slit[] } } }).w4.w4.slits[0];
  const cx = (sl.x0 + sl.x1) / 2;
  r.stand(cx, T.floor);
  for (let i = 0; i < 10; i++) r.frame({});
  for (let i = 0; i < 30 * 6 && !(r.p.netId === 1 && r.p.y <= sl.feet); i++) r.frame({ up: true });
  assert.equal(r.p.netId, 1);
  assert.ok(Math.abs(r.p.y - sl.feet) < 6 && r.p.x >= sl.x0 && r.p.x <= sl.x1, `at the slit's place (${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)})`);
}

test('the slit: held still it opens and she slips through; let go while she is in it, she backs out; Easy is wider', () => {
  const s: Slit = { x: 800, y: 380, side: -1, x0: 760, x1: 840, feet: 470, knot: 0 };
  let st = newSlit();
  for (let i = 0; i < Math.ceil(SLIT.hold * 30) + 1; i++) st = stepSlit(st, true, 1 / 30);
  assert.equal(st.phase, 'through');
  st = stepSlit(st, false, 1 / 30);
  assert.equal(st.phase, 'shut', 'let go: she backs out');
  assert.ok(SLIT_EASY.hold < SLIT.hold && SLIT_EASY.wider > SLIT.wider);
  assert.equal(atSlit(s, 755, 470, SLIT), false);
  assert.equal(atSlit(s, 755, 470, SLIT_EASY), true);
});

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: hanging still at the slit holds it open; Dot slips through, picks the far knot, the net beyond unrolls`, (t) => {
    play(s, (r) => {
      toSlit(r);
      let i = 0;
      for (; i < 30 * 8 && w4(r).knots[0].phase !== 'free'; i++) r.frame({});
      t.diagnostic(`${s}: the far knot freed ${(i / 30).toFixed(2)} s after he stopped at the slit`);
      assert.equal(w4(r).slits[0].phase, 'done');
      assert.equal(w4(r).knots[0].phase, 'free');
      assert.equal(net2(r).off, false);
    });
  });

  test(`${s}: climbing past the slit does nothing; letting go while she slips through sends her back, the knot stays tied`, () => {
    play(s, (r) => {
      toSlit(r);
      for (let i = 0; i < 60; i++) r.frame(i % 4 < 2 ? { up: true } : { down: true });
      assert.equal(w4(r).slits[0].phase, 'shut');
      const T2 = s === 'easy' ? SLIT_EASY : SLIT;
      let i = 0;
      for (; i < 30 * 4 && w4(r).slits[0].phase !== 'through'; i++) r.frame({});
      assert.equal(w4(r).slits[0].phase, 'through');
      r.frame({ down: true });
      r.frame({ down: true });
      assert.equal(w4(r).slits[0].phase, 'shut', 'he let go: she backs out');
      for (let j = 0; j < 30 * 3; j++) r.frame({ down: true });
      assert.equal(w4(r).knots[0].phase, 'tied');
      assert.equal(net2(r).off, true);
      assert.ok(i / 30 >= T2.hold - 0.1);
    });
  });
}

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: he holds the slit from its EDGE: while Dot slips through, his body is clear of its middle (the lead 12-15, no new pose)`, (t) => {
    play(s, (r) => {
      toSlit(r);
      const sl = (r.e as unknown as { w4: { w4: { slits: Slit[] } } }).w4.w4.slits[0];
      assert.equal(sl.side, -1);
      let through = 0, worst = Infinity;
      for (let i = 0; i < 30 * 4 && w4(r).slits[0].phase !== 'done'; i++) {
        r.frame({});
        if (w4(r).slits[0].phase === 'through') {
          through++;
          // his body (38 wide) against the held opening's middle (Dot's way, +-20 of the slit's middle)
          worst = Math.min(worst, sl.side * (r.p.x - sl.x) - 19 - 20);
        }
      }
      t.diagnostic(`${s}: ${through} frames slipping through; clearance between his body and the slit's middle: ${worst.toFixed(0)} px`);
      assert.ok(through > 0, 'she slipped through');
      assert.ok(worst >= 0, `his body clear of the slit's middle (${worst.toFixed(0)} px)`);
      assert.equal(w4(r).slits[0].phase, 'done');
    });
  });
}

import { dotAtSlit } from './w4Net.ts';

test('Dot at the slit: waiting in its open middle and slipping through away from his side, never at his head (the lead 12-15)', () => {
  for (const side of [-1, 1] as const) {
    const s: Slit = { x: 800, y: 380, side, x0: 0, x1: 0, feet: 450, knot: 0 };
    const wait = dotAtSlit(s, { phase: 'shut', t: 0.5 }, 0)!;
    assert.ok(Math.abs(wait.x - s.x) <= 2, `waiting in the middle (side ${side}: ${wait.x})`);
    for (let u = 0.1; u <= 1; u += 0.1) {
      const d = dotAtSlit(s, { phase: 'through', t: u * SLIT.through }, 0)!;
      assert.ok(side * (d.x - s.x) <= 0.01, `going away from his side (side ${side}, u ${u.toFixed(1)}: ${d.x})`);
    }
  }
});
