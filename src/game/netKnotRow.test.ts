/**
 * DOT PICKS A KNOT WHILE HE HOLDS THE NET, in the REAL engine (ENG-45A piece 2; the toy direct/netKnotHarness.ts, 4-51), both settings.
 * Before: a knot asked only while he STOOD still (w4Play.ts: `still` = patience.ts isStill, grounded), so hanging under one on a net it
 * never fired. Now: hanging still on the knot's patch of mesh sends her up; she picks it; the net tied up beside him unrolls; he climbs
 * across onto it and up onto the ledge. Easy: she picks faster. Climbing through the patch without stopping does not send her.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { NET_KNOT_ROW as T, NET_KNOT_TOY, netKnotToyLayout } from './direct/netKnotHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { DOT_HELP, DOT_HELP_EASY } from './w4Kit.ts';
import type { Net } from './net.ts';

type S = 'normal' | 'easy';
const play = <R,>(s: S, fn: (r: RealPlay) => R): R => {
  setDifficulty(s);
  DIRECT_LEVELS[NET_KNOT_TOY] = { id: NET_KNOT_TOY, layouts: [{ normal: netKnotToyLayout('normal'), easy: netKnotToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(NET_KNOT_TOY), () => fn(new RealPlay(NET_KNOT_TOY, 1)));
  } finally {
    delete DIRECT_LEVELS[NET_KNOT_TOY];
    setDifficulty('normal');
  }
};
const knotOf = (r: RealPlay) => (r.e as unknown as { w4: { knots: Array<{ phase: string }> } }).w4.knots[0];
const net2 = (r: RealPlay) => (r.e as unknown as { nets: Net[] }).nets.find((n) => n.id === 2)!;

/** onto the first net and up to its top right corner, the knot's patch */
function toSpot(r: RealPlay) {
  r.stand(860, T.floor);
  for (let i = 0; i < 10; i++) r.frame({});
  for (let i = 0; i < 30 * 6 && !(r.p.netId === 1 && r.p.y <= T.spot.feet + 1 && r.p.x >= T.spot.x0 + 30); i++) r.frame({ up: true, right: true });
  assert.equal(r.p.netId, 1, 'on the first net');
  assert.ok(r.p.y <= T.spot.feet + 1 && r.p.x >= T.spot.x0, `at the knot's patch (${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)})`);
}

const times: Record<S, number> = { normal: 0, easy: 0 };
for (const s of ['normal', 'easy'] as const) {
  test(`${s}: hanging still on the net under the knot sends Dot; she picks it, the net unrolls, he climbs across and onto the ledge`, (t) => {
    play(s, (r) => {
      assert.equal(net2(r).off, true, 'the second net starts tied up');
      toSpot(r);
      let i = 0;
      for (; i < 30 * 6 && knotOf(r).phase !== 'free'; i++) r.frame({});
      times[s] = i / 30;
      t.diagnostic(`${s}: Dot freed the knot after ${(i / 30).toFixed(2)} s of hanging still`);
      assert.equal(knotOf(r).phase, 'free', 'she picked it');
      assert.equal(net2(r).off, false, 'the net unrolled');
      // across onto it, and up onto the ledge
      let j = 0;
      for (; j < 30 * 12 && !(r.p.grounded && Math.abs(r.p.y - T.ledge.y) < 2); j++) r.frame({ right: true, up: true });
      assert.ok(r.p.grounded && Math.abs(r.p.y - T.ledge.y) < 2 && r.p.x >= T.ledge.x0, `on the high ledge (${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)})`);
    });
  });

  test(`${s}: climbing through the knot's patch without stopping does not send her; the tied net cannot be climbed`, () => {
    play(s, (r) => {
      toSpot(r);
      for (let i = 0; i < 90; i++) r.frame(i % 6 < 3 ? { down: true } : { up: true });
      assert.equal(knotOf(r).phase, 'tied');
      for (let i = 0; i < 60; i++) r.frame({ right: true });
      assert.equal(r.p.netId, 1, 'the tied-up net is not taken across');
    });
  });
}

test('Easy: she picks faster than on Normal (DOT_HELP_EASY)', () => {
  assert.ok(times.easy > 0 && times.normal > 0, 'both runs timed');
  assert.ok(times.easy < times.normal - 0.5, `Easy ${times.easy} s, Normal ${times.normal} s`);
  const sum = (o: { ask: number; fly: number; pick: number }) => o.ask + o.fly + o.pick;
  assert.ok(sum(DOT_HELP_EASY) < sum(DOT_HELP));
});
