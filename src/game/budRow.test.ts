/**
 * THE BUD (ENG-43A P2; patience.ts 'bud', w4Play.ts, direct/lay.ts Beat.patience; the bud toy direct/budHarness.ts, 4-30):
 *   - it opens while he stands still on its pad, then lifts him one storey while he keeps still; moving on it stops it where it is, and
 *     it never sinks under him or under a jump over it; left EMPTY it settles back to its floor (PATIENCE.sink, after PATIENCE.sinkAfter),
 *     its bloom still open, and a second wait lifts him again (the lead's ruling 12-15: a pad that stayed up was a dead end);
 *   - in the REAL engine, both settings: the face is too tall for any jump; the bud lifts him level with the high floor; the shrine is held
 *     shut by the great bud (Dot says why, its own words), which opens while he stands before it, in under 4 s on Normal, and he is in;
 *   - the builder's check refuses a great bud with no words, a great bud that lifts, and one far from the shrine;
 *   - planted: the pad's `rises` field off (lift.ts pickFloor), the pad lifts without him.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { validateStage } from './levelCheck.ts';
import { BUD_ROW as T, BUD_TOY, budToyLayout } from './direct/budHarness.ts';
import { PATIENCE, newPatience, stepPatience, type PatienceSpot } from './patience.ts';
import { DOUBLE_RISE } from './physics.ts';

const bud: PatienceSpot = { kind: 'bud', x0: 100, x1: 220, y: 900, fill: 2, rise: 200, platformId: 9 };
const run = (st = newPatience(), secs: number, here: boolean, still: boolean, shaded = false, over = here) => {
  for (let i = 0; i < Math.round(secs * 30); i++) st = stepPatience(bud, st, here, still, 1 / 30, shaded, over);
  return st;
};

test('a bud opens while he waits, then lifts him; moving on it stops it; left empty it settles back to its floor, open, and lifts him again', () => {
  let st = run(newPatience(), PATIENCE.settle + bud.fill / 2, true, true);
  assert.ok(st.level > 0.4 && st.level < 0.6 && st.lift === 0, `half open, not lifting yet (${st.level}, ${st.lift})`);
  st = run(st, PATIENCE.settle + bud.fill / 2 + 1, true, true);
  assert.ok(st.level === 1 && st.lift > PATIENCE.lift && st.lift < (1.1 + PATIENCE.settle) * PATIENCE.lift, `open, lifting (${st.lift})`);
  const was = st.lift;
  st = run(st, 3, true, false);
  assert.equal(st.lift, was, 'moving on it moved it');
  st = run(st, 3, false, false, false, true);
  assert.equal(st.lift, was, 'over it in a jump, it settled from under him');
  // (empty: it waits PATIENCE.sinkAfter, then settles at PATIENCE.sink to its floor, its bloom still open)
  st = run(st, PATIENCE.sinkAfter - 0.1, false, true);
  assert.equal(st.lift, was, 'empty, it settled before its wait was over');
  st = run(st, 1.1, false, true);
  assert.ok(Math.abs(st.lift - (was - PATIENCE.sink)) <= PATIENCE.sink / 15, `empty, it settles at ${PATIENCE.sink} px/s (${was} -> ${st.lift})`);
  st = run(st, was / PATIENCE.sink + 1, false, true);
  assert.deepEqual([st.lift, st.level, st.done], [0, 1, false], 'back on its floor, its bloom open');
  // (a second wait lifts him again, all the way; at the top with him on it, it stays; empty again, it settles)
  st = run(st, PATIENCE.settle + bud.rise! / PATIENCE.lift + 0.2, true, true);
  assert.ok(st.done && st.lift === bud.rise, `a second wait: at the top (${st.lift})`);
  st = run(st, 5, true, false);
  assert.ok(st.done && st.lift === bud.rise, 'with him on it, it stays at the top');
  st = run(st, PATIENCE.sinkAfter + 1, false, false);
  assert.ok(!st.done && st.lift < bud.rise, `empty again, it settles (${st.lift})`);
});

test('the builder\'s check: a great bud with no words, one that lifts, or one far from the shrine does not lay; nor a bud on no floor', () => {
  const tryRow = (f: (L: ReturnType<typeof budToyLayout>) => void) => () => { const L = budToyLayout('normal'); f(L); return layDirect(threadFixtureLevel(BUD_TOY), L, 'normal'); };
  assert.doesNotThrow(tryRow(() => {}));
  assert.throws(tryRow((L) => { delete L.beats[2].patience![0].say; }), /Dot says why/);
  assert.throws(tryRow((L) => { L.beats[2].patience![0].rise = 100; }), /only opens/);
  assert.throws(tryRow((L) => { L.beats[2].patience![0].x0 -= 600; L.beats[2].patience![0].x1 -= 600; }), /just before the shrine/);
  assert.throws(tryRow((L) => { L.beats[1].patience![0].floor -= 100; L.beats[1].patience![0].rise = 0; }), /no floor/);
});

test('planted: a pad without its `rises` field (lift.ts pickFloor) rises without him: he is left on the ground it grew from', () => {
  DIRECT_LEVELS[BUD_TOY] = { id: BUD_TOY, layouts: [{ normal: budToyLayout('normal'), easy: budToyLayout('easy') }] };
  try {
    withFixtureConfig(threadFixtureLevel(BUD_TOY), () => {
      const r = new RealPlay(BUD_TOY, 1);
      const pad = r.platforms.find((q) => q.art === 'bud' && q.x === T.pad0)!;
      assert.equal(pad.rises, true, 'the laid pad rises');
      delete pad.rises;
      for (let i = 0; i < 30 * 20 && r.p.x < T.pad0 + 50; i++) r.frame({ right: true });
      // (it lifts until its top is out of his reach, PATIENCE.reach, and stops: he is no longer on its spot)
      for (let i = 0; i < 30 * 8; i++) r.frame({});
      assert.ok(pad.y < T.low - 20, `the pad lifted (${pad.y})`);
      assert.ok(Math.abs(r.p.y - T.low) < 2, `he stayed on the ground (${r.p.y}): the field is what carries him`);
    });
  } finally {
    delete DIRECT_LEVELS[BUD_TOY];
  }
});

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: in the real engine the bud lifts him up the face no jump climbs, and the great bud opens the shrine for him`, (t) => {
    setDifficulty(s);
    DIRECT_LEVELS[BUD_TOY] = { id: BUD_TOY, layouts: [{ normal: budToyLayout('normal'), easy: budToyLayout('easy') }] };
    try {
      withFixtureConfig(threadFixtureLevel(BUD_TOY), () => {
        assert.ok(T.low - T.high > DOUBLE_RISE + 20, 'the face is more than any jump climbs');
        const st = layDirect(threadFixtureLevel(BUD_TOY), budToyLayout(s), s);
        assert.ok(validateStage(st).ok, validateStage(st).errors.join('; '));
        const r = new RealPlay(BUD_TOY, 1);
        const pad = r.platforms.find((q) => q.art === 'bud' && q.x === T.pad0)!;
        // walk to the pad and stop on it
        for (let i = 0; i < 30 * 20 && r.p.x < T.pad0 + 50; i++) r.frame({ right: true });
        for (let i = 0; i < 15; i++) r.frame({});
        assert.ok(r.p.grounded && Math.abs(r.p.y - T.low) < 2, 'on the pad');
        // he waits a little, steps off and back: it stopped where it was, and has not sunk
        let f = 0;
        while (pad.y > T.low - 60 && f++ < 30 * 12) r.frame({});
        const part = pad.y;
        assert.ok(part < T.low - 40 && Math.abs(r.p.y - pad.y) < 2, `lifted part way, he on it (${part}, he ${r.p.y})`);
        // moving on it: it stops where it is
        let rose = 0;
        for (let i = 0; i < 8; i++) { const y0 = pad.y; r.frame({ left: true }); if (i >= 1) rose += y0 - pad.y; }
        assert.equal(rose, 0, 'it went on lifting while he moved');
        // off it, down on the low floor: left empty, it settles back to its floor (its bloom open), never while he was on it
        for (let i = 0; i < 60 && r.p.x > pad.x - 40; i++) r.frame({ left: true });
        for (let i = 0; i < 10; i++) r.frame({});
        assert.ok(r.p.grounded && Math.abs(r.p.y - T.low) < 2, 'off it, on the low floor');
        assert.ok(pad.y < T.low - 40, `still up as he lands: it waits before it settles (${pad.y})`);
        for (let i = 0; i < 30 * 10 && pad.y < T.low; i++) r.frame({});
        assert.equal(pad.y, T.low, 'empty, it settled back to its floor');
        assert.equal(r.e.w4!.spot(0).level, 1, 'its bloom stays open');
        // he walks back on: a second wait lifts him all the way up to the high floor
        for (let i = 0; i < 60 && !(r.p.grounded && Math.abs(r.p.y - pad.y) < 2 && r.p.x > pad.x + 30); i++) r.frame({ right: true });
        for (let i = 0; i < 10; i++) r.frame({});
        assert.ok(r.p.grounded && Math.abs(r.p.y - pad.y) < 2, 'back on it');
        for (let i = 0; i < 30 * 12 && pad.y > T.high; i++) r.frame({});
        assert.equal(pad.y, T.high, 'it lifted him level with the high floor');
        assert.ok(Math.abs(r.p.y - T.high) < 2 && r.p.grounded, 'and he rode it up');
        // on to the shrine: held shut, Dot says why, the great bud opens while he stands before it
        const said0 = r.said.length;
        let atDoor = -1;
        for (let i = 0; i < 30 * 30 && !(r.e as unknown as { exitTotemReached: boolean }).exitTotemReached; i++) {
          const shutLine = r.said.slice(said0).some((q) => q.text === T.shut);
          if (shutLine && atDoor < 0) atDoor = r.t;
          r.frame(shutLine && r.t - atDoor < 30 ? (r.e.w4!.exitShut() === null ? { right: true } : {}) : { right: true });
        }
        const opened = (r.e as unknown as { exitTotemReached: boolean }).exitTotemReached;
        t.diagnostic(`${s}: the shrine shut with Dot's line at ${atDoor.toFixed(2)} s; in at ${r.t.toFixed(2)} s`);
        assert.ok(atDoor > 0, 'Dot said why the shrine is shut, in the great bud\'s own words');
        assert.ok(opened, 'he got in once it opened');
        assert.ok(r.t - atDoor < 4 + 1.5, `the great bud opened in under 4 s (${(r.t - atDoor).toFixed(2)} s, walking in included)`);
      });
    } finally {
      delete DIRECT_LEVELS[BUD_TOY];
      setDifficulty('normal');
    }
  });
}
