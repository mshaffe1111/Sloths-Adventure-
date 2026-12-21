/**
 * A FLAG ON A MOSS RUN (ENG-MOSSBODY job 4, the lead's ruling 12-19: 4-7's runs are 2,300-6,300 px between floors, longer than the
 * flags' spacing, and a flag needed a floor). Put back at a flag on a run, he comes back RIDING it, at the speed a ride from the run's top
 * has there, so the lip after it throws him as it does on the way down (mossSlide.ts mossFlagRide, engine.ts mossPutBack). The level
 * check takes a flag on a run only where that ride reaches it on the moss, never in a valley nor before one his ride on stops in
 * (mossFlagFault): no set-back loop with the valley rule. Toy rows in the real engine on the InputEngine, both settings.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout, type Setting } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { MOSS_TOY } from './direct/mossHarness.ts';
import { validateStage } from './levelCheck.ts';
import { mossAt, mossFlagFault, mossFlagRide, mossPath, mossS, type MossRide, type MossRun } from './mossSlide.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const W = 4200;
/** a floor, a run down and up to a LIP that throws him onto the floor past it and under it (the exit); the flag on the run's long slope */
const RUN: MossRun = { pts: [{ x: 400, y: 600 }, { x: 1700, y: 1100 }, { x: 2000, y: 1040 }], r: 90, ends: ['ground', 'lip'] };
const FLAG_X = 1600;
const surf = (run: MossRun, x: number) => { const m = mossPath(run); return mossAt(m, mossS(m, x)).y; };
function layout(run: MossRun, flagX: number, far = { x0: 2050, y: 1300 }): DirectLayout {
  const P = run.pts, a = P[0], b = P[P.length - 1];
  return {
    width: W, height: 2000, spawn: { x: a.x - 200, floor: a.y }, exit: { x: W - 200, floor: far.y },
    beats: [
      { name: 'A floor', x0: 0, x1: a.x, floors: [{ x0: 0, x1: a.x, y: a.y, style: 'moss_stone' }] },
      { name: 'B the run', x0: a.x, x1: b.x, moss: [run], flags: [{ x: flagX, floor: surf(run, flagX) }] },
      { name: 'C far floor', x0: far.x0, x1: W, floors: [{ x0: far.x0, x1: W, y: far.y, style: 'moss_stone' }] },
    ],
  };
}

type Eng = { mossRide: MossRide | null; mossPaths: ReturnType<typeof mossPath>[]; checkpoint: { x: number; y: number }; respawnAtCheckpoint: (r: 'pit') => void };
type Ride = { atFlag: number; throwVx: number; throwX: number; landX: number };
/** from where he is, nothing pressed: his speed crossing the flag's x on the moss, the lip's throw (x, vx), where he comes down */
function rideOn(r: RealPlay, e: Eng, secs: number): Ride {
  let atFlag = NaN, throwVx = NaN, throwX = NaN, landX = NaN, was = !!e.mossRide;
  for (let i = 0; i < secs * 30; i++) {
    const before = r.p.x;
    r.frame({});
    if (e.mossRide && Number.isNaN(atFlag) && before < FLAG_X && r.p.x >= FLAG_X) atFlag = e.mossRide.v;
    if (was && !e.mossRide && Number.isNaN(throwVx)) { throwVx = r.p.vx; throwX = r.p.x; }
    if (!Number.isNaN(throwVx) && Number.isNaN(landX) && r.p.grounded) { landX = r.p.x; break; }
    was = !!e.mossRide;
  }
  return { atFlag, throwVx, throwX, landX };
}

function flagRide(s: Setting): { top: Ride; back: Ride; put: MossRide | null; want: { s: number; v: number } | null } {
  setDifficulty(s);
  const L = layout(RUN, FLAG_X);
  DIRECT_LEVELS[MOSS_TOY] = { id: MOSS_TOY, layouts: [{ normal: L, easy: L }] };
  try {
    return withFixtureConfig(threadFixtureLevel(MOSS_TOY), () => {
      const r = new RealPlay(MOSS_TOY, 1);
      r.useRealInput();
      const e = r.e as unknown as Eng;
      r.stand(L.spawn.x + 150, L.spawn.floor);
      // (walked onto the run from its top at his run, then nothing pressed)
      for (let i = 0; i < 60 && !e.mossRide; i++) r.frame({ right: true });
      assert.ok(e.mossRide, `${s}: never got onto the run`);
      const top = rideOn(r, e, 20);
      // (touched on the way down, riding past it; the toy's fixture travels UP, so a lower flag never replaces the spawn there as it does
      //  on a stage that runs right, 4-7: it is taken here as that stage takes it)
      const cp = (r.e as unknown as { currentStage: { checkpoints: Array<{ x: number; y: number; reached: boolean }> } }).currentStage.checkpoints[0];
      assert.ok(cp.reached, `${s}: the flag on the run was not touched on the way down`);
      e.checkpoint = { x: cp.x, y: cp.y };
      // (a life lost: back at the flag, as the engine puts him back)
      e.respawnAtCheckpoint('pit');
      const put = e.mossRide ? { ...e.mossRide } : null;
      // (held at his flag while the iris opens, his speed kept: seen at the flag before he goes)
      const iris = () => (r.e as unknown as { irisOpen: number }).irisOpen;
      let held = 0;
      while (put && iris() > 0 && held < 30) {
        r.frame({});
        held++;
        // (the frame the iris comes fully open in, he goes)
        if (iris() <= 0) break;
        assert.ok(Math.abs(r.p.x - cp.x) < 1 && e.mossRide && Math.abs(e.mossRide.v - put.v) < 1e-9, `${s}: moved off his flag while the iris opened (x ${r.p.x.toFixed(1)}, frame ${held})`);
      }
      assert.ok(!put || held >= 10, `${s}: held ${held} frames at the flag, the iris is 0.45 s`);
      const back = rideOn(r, e, 20);
      const want = mossFlagRide(e.mossPaths[0], FLAG_X, s === 'easy');
      return { top, back, put, want };
    });
  } finally {
    setDifficulty('normal');
  }
}

test('put back at a flag on a run, he comes back riding it at the speed the ride from the top has there, held at the flag while the iris opens; the lip throws him as on the way down (both settings)', () => {
  for (const s of SETTINGS) {
    const { top, back, put, want } = flagRide(s);
    assert.ok(want, `${s}: the ride from the top reaches the flag (mossFlagRide)`);
    assert.ok(put, `${s}: back at the flag he is not on the moss (no ride)`);
    assert.ok(Math.abs(put!.v - top.atFlag) / top.atFlag < 0.03, `${s}: back at the flag at ${put!.v.toFixed(0)} px/s, the ride from the top had ${top.atFlag.toFixed(0)} there`);
    // (the ride from the top crosses the flag part way through a 1/30 s step, the ride from the flag starts on it: they meet the lip up
    //  to a step apart, about 10 px/s of the up-ramp's braking a step on Easy here (283 against 296 measured); two steps' worth allowed)
    assert.ok(Math.abs(back.throwVx - top.throwVx) <= 25, `${s}: thrown at the lip at vx ${back.throwVx.toFixed(0)} after the flag, ${top.throwVx.toFixed(0)} from the top`);
    assert.ok(Math.abs(back.landX - top.landX) < 30, `${s}: came down at x ${back.landX.toFixed(0)} after the flag, ${top.landX.toFixed(0)} from the top`);
  }
});

test('the level check: a flag on a run stands where the ride reaches it; refused in a valley, before a valley his ride stops in, past a throw (both settings)', () => {
  // (a valley: down, up a little, down again would roll on; this one rises to a ground end too high to reach: he stops in it)
  const VALLEY: MossRun = { pts: [{ x: 400, y: 600 }, { x: 1300, y: 900 }, { x: 1700, y: 900 }, { x: 2000, y: 760 }], r: 90, ends: ['ground', 'ground'] };
  for (const s of SETTINGS) {
    setDifficulty(s);
    try {
      const easy = s === 'easy';
      assert.equal(mossFlagFault(mossPath(RUN), FLAG_X, easy), null, `${s}: the plain flag`);
      assert.match(mossFlagFault(mossPath(VALLEY), 1500, easy) ?? '', /valley/, `${s}: a flag in the valley`);
      assert.match(mossFlagFault(mossPath(VALLEY), 900, easy) ?? '', /valley/, `${s}: a flag before the valley his ride stops in`);
      // (past a fork's inner lip: the ride from the top is thrown before it)
      // (4-7's fork, its two roads, moved: the inner lip at x 1300, the high road's shelf over the low one)
      const FORK: MossRun = { pts: [{ x: 400, y: 600 }, { x: 1100, y: 950 }, { x: 1300, y: 970 }, { x: 1900, y: 1330 }, { x: 2400, y: 1430 }, { x: 2700, y: 1430 }], ends: ['ground', 'ground'], lips: [2] };
      assert.match(mossFlagFault(mossPath(FORK), 1500, easy) ?? '', /never reaches/, `${s}: a flag in the fork's throw`);
      // (and validateStage reads it: the plain flag passes, the valley's flag is named)
      const ok = layDirect(threadFixtureLevel(MOSS_TOY), layout(RUN, FLAG_X), s);
      assert.deepEqual(validateStage(ok).errors.filter((x) => /checkpoint/.test(x)), [], `${s}: the plain flag refused`);
      // (a valley a ride stops in is refused by the lay itself, mossFaults: such a run is never laid; a flag in a fork's throw is)
      const P = FORK.pts, b = P[P.length - 1];
      const forkL: DirectLayout = {
        width: W, height: 2000, spawn: { x: 200, floor: 600 }, exit: { x: W - 200, floor: b.y },
        beats: [
          { name: 'A floor', x0: 0, x1: 400, floors: [{ x0: 0, x1: 400, y: 600, style: 'moss_stone' }] },
          { name: 'B the fork', x0: 400, x1: b.x, moss: [FORK], flags: [{ x: 1500, floor: surf(FORK, 1500) }], floors: [{ x0: 1460, x1: 2000, y: 900, style: 'moss_stone', thin: 24 }] },
          { name: 'C floor', x0: b.x, x1: W, floors: [{ x0: b.x, x1: W, y: b.y, style: 'moss_stone' }] },
        ],
      };
      const bad = layDirect(threadFixtureLevel(MOSS_TOY), forkL, s);
      assert.ok(validateStage(bad).errors.some((x) => /checkpoint at x=1500 on a moss run: .*never reaches/.test(x)), `${s}: ${JSON.stringify(validateStage(bad).errors)}`);
    } finally {
      setDifficulty('normal');
    }
  }
});
