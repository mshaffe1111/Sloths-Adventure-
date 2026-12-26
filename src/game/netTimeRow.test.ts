/**
 * TIMING HER TRIPS in the REAL engine (ENG-45A piece 6; w4Kit.ts DotKnot.timed, w4Net.ts tripHazard; the toy direct/netTimeHarness.ts,
 * 4-53), both settings. Her way up to the knot crosses a gust lane and a rock's fall line. The lead's rule (12-15): Dot is never struck
 * and never shown hurt. Sent just before a rock: she sees its shadow and ducks back to him (a beat early): no frame of the falling rock
 * comes near her; the knot stays tied. Sent just before a gust: she flaps back to him, the knot stays tied. Sent in the quiet: she picks it.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { NET_TIME_ROW as T, NET_TIME_TOY, netTimeToyLayout } from './direct/netTimeHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { tripHazard } from './w4Net.ts';
import { dotAtKnot, knotTimes, type DotKnot, type KnotState } from './w4Kit.ts';
import { ROCK, rockAt, type RockDrop } from './rockfall.ts';
import { zoneState, type Zone } from './zones.ts';
import type { Net } from './net.ts';

type S = 'normal' | 'easy';
const play = <R,>(s: S, fn: (r: RealPlay) => R): R => {
  setDifficulty(s);
  DIRECT_LEVELS[NET_TIME_TOY] = { id: NET_TIME_TOY, layouts: [{ normal: netTimeToyLayout('normal'), easy: netTimeToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(NET_TIME_TOY), () => fn(new RealPlay(NET_TIME_TOY, 1)));
  } finally {
    delete DIRECT_LEVELS[NET_TIME_TOY];
    setDifficulty('normal');
  }
};
type W4 = { knots: KnotState[]; w4: { knots: DotKnot[]; rocks: RockDrop[] }; knotHim?: Array<{ x: number; feet: number } | undefined>; knotCue?: Array<{ out: boolean } | undefined> };
const w4 = (r: RealPlay) => (r.e as unknown as { w4: W4 }).w4;
const net2 = (r: RealPlay) => (r.e as unknown as { nets: Net[] }).nets.find((n) => n.id === 2)!;
// (her trip as the engine plays it and draws it: from beside him on the spot when he is there, w4Play.ts knotHim, ENG-W4MID)
const hz = (r: RealPlay, t: number) => (tripHazard as (...a: unknown[]) => ReturnType<typeof tripHazard>)(w4(r).w4.knots[0], (r.e.currentStage.zones ?? []) as Zone[], w4(r).w4.rocks, t, w4(r).knotHim?.[0]);

/** the gust lane is not blowing at game time t (its own clock) */
const laneQuiet = (r: RealPlay, t: number) => ((r.e.currentStage.zones ?? []) as Zone[]).every((z: Zone) => z.kind !== 'wind' || zoneState(z, t).phase !== 'active');

/** onto the net, to the knot's patch, and held there with the thumb up (not still) */
function toSpot(r: RealPlay) {
  r.stand(860, T.floor);
  for (let i = 0; i < 10; i++) r.frame({});
  for (let i = 0; i < 30 * 6 && !(r.p.netId === 1 && r.p.y <= T.spot.feet + 1 && r.p.x >= T.spot.x0 + 30); i++) r.frame({ up: true, right: true });
  assert.equal(r.p.netId, 1);
}
/** the first time from now (on the frame clock) where `ok(t)` holds */
function nextTime(r: RealPlay, ok: (t: number) => boolean): number {
  for (let t = r.t + 0.5; t < r.t + 60; t += 1 / 30) if (ok(t)) return t;
  throw new Error('no such moment in a minute');
}
/** thumb held (not still) until game time `at`, then still for `secs`; every frame `each` */
function stillFrom(r: RealPlay, at: number, secs: number, each: () => void = () => {}) {
  while (r.t < at - 1e-6) r.frame({ up: true });
  for (let i = 0; i < secs * 30; i++) {
    r.frame({});
    each();
  }
}

for (const s of ['normal', 'easy'] as const) {
  const K = knotTimes(s === 'easy');
  test(`${s}: sent just before a rock, she ducks back on its shadow; no frame of the falling rock comes near her; the knot stays tied`, (t) => {
    play(s, (r) => {
      toSpot(r);
      // the rock's shadow starts 0.3 s into her flight, the way clear until then
      // (scheduled on the rock's and the lane's own clocks, not on tripHazard: the plant that blinds her to rocks must fail the safety check)
      const rock = w4(r).w4.rocks[0];
      const quiet = (q: number) => rockAt(rock, q).phase === 'idle' && laneQuiet(r, q);
      const at = nextTime(r, (q) => rockAt(rock, q + K.ask + 0.3).phase === 'warn' && [0, 0.1, 0.2].every((d) => quiet(q + K.ask + d)) && laneQuiet(r, q + K.ask + 1.5));
      let back = false, closest = Infinity;
      stillFrom(r, at, K.ask + 0.3 + 3, () => {
        const st = w4(r).knots[0];
        if (st.phase === 'back') back = true;
        const d = (dotAtKnot as (...a: unknown[]) => ReturnType<typeof dotAtKnot>)(w4(r).w4.knots[0], st, r.t, K, w4(r).knotCue?.[0]?.out, w4(r).knotHim?.[0]);
        const rk = rockAt(rock, r.t);
        if (d && rk.phase === 'fall') closest = Math.min(closest, Math.hypot(d.x - rock.x, d.y - (rk.y - ROCK.radius)));
      });
      t.diagnostic(`${s}: turned back ${back}; nearest the falling rock came to her: ${closest.toFixed(0)} px`);
      assert.ok(back, 'she turned back');
      assert.ok(closest > ROCK.radius + 24, `the rock never near her (${closest.toFixed(0)} px)`);
      assert.notEqual(w4(r).knots[0].phase, 'free');
      assert.equal(net2(r).off, true, 'the knot stays tied');
    });
  });

  test(`${s}: sent just before a gust, she flaps back to him; the knot stays tied`, () => {
    play(s, (r) => {
      toSpot(r);
      const rock = w4(r).w4.rocks[0];
      const at = nextTime(r, (q) => !laneQuiet(r, q + K.ask + 0.2) && laneQuiet(r, q + K.ask + 0.1) && [0, 0.3, 0.6].every((d) => rockAt(rock, q + K.ask + d).phase === 'idle'));
      let back: string | undefined;
      stillFrom(r, at, K.ask + 0.6, () => { const st = w4(r).knots[0]; if (st.phase === 'back') back = st.by; });
      assert.equal(back, 'gust', 'blown back');
      assert.equal(net2(r).off, true);
    });
  });

  test(`${s}: sent in the quiet (the chimes still, no shadow), she picks it and the net unrolls`, (t) => {
    play(s, (r) => {
      toSpot(r);
      const trip = K.ask + K.fly + K.pick;
      const at = nextTime(r, (q) => { for (let d = K.ask; d <= trip + 0.1; d += 0.1) if (hz(r, q + d) !== null) return false; return true; });
      stillFrom(r, at, trip + 0.5);
      t.diagnostic(`${s}: sent at ${at.toFixed(1)} s, the knot ${w4(r).knots[0].phase}`);
      assert.equal(w4(r).knots[0].phase, 'free');
      assert.equal(net2(r).off, false);
    });
  });
}
