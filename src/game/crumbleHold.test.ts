/**
 * ENG-SPIRECRUMBLE job 2: a direct Floor's crumbleAfter (direct/lay.ts) is laid as the fragile platform's Platform.hold, the hold only,
 * and the engine's crumble reads it (engine.ts: crumbleAfter ?? creak ?? hold ?? CRUMBLE_HOLD). On the game clock in the real engine
 * (RealPlay steps it a 30 fps frame at a time): laid with 1.6 it crumbles at 1.6 s; absent, at the engine's 1.1. layDirect refuses a hold
 * under 1.1 on Easy (Easy never harder), one on a floor that does not crumble, and one that is no time. The hold is never World 7's ruin
 * tile (Platform.crumbleAfter): its look (platformPlan.ts baseLook) and the ruin-tile check (levelCheck.ts) never see it.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import { layDirect } from './direct/lay.ts';
import { CATCH_ROW, SPIRE_CATCH_TOY } from './direct/spireCatchHarness.ts';
import { spireCrumbleLayout } from './direct/spireCrumbleHarness.ts';
import { baseLook } from './platformPlan.ts';
import { CRUMBLE_HOLD } from './regrow.ts';

const Y2 = CATCH_ROW.foot - 2 * CATCH_ROW.ringH;

/** stand him on the run's third ledge on the toy (laid with `hold`, or none) and read the game time it breaks after he lands on it */
function breaksAt(s: 'normal' | 'easy', flat: boolean, hold?: number): number {
  setDifficulty(s);
  DIRECT_LEVELS[SPIRE_CATCH_TOY] = { id: SPIRE_CATCH_TOY, layouts: [{ normal: spireCrumbleLayout('normal', flat, hold), easy: spireCrumbleLayout('easy', flat, hold) }] };
  try {
    return withFixtureConfig(threadFixtureLevel(SPIRE_CATCH_TOY), () => {
      const r = new RealPlay(SPIRE_CATCH_TOY, 1);
      const L = r.platforms.filter((p) => p.type === 'fragile' && p.y === Y2).sort((a, b) => a.x - b.x);
      const third = L[2];
      assert.equal(third.hold, hold, 'laid as Platform.hold');
      assert.equal(third.crumbleAfter, undefined, 'never as World 7\'s ruin tile');
      r.stand(third.x + third.width / 2, Y2);
      let t0 = -1;
      for (let i = 0; i < 150; i++) {
        r.frame({});
        if (t0 < 0 && third.fragileTimer !== undefined) t0 = r.t;
        if (third.broken) return +(r.t - t0).toFixed(3);
      }
      throw new Error('never broke');
    });
  } finally {
    delete DIRECT_LEVELS[SPIRE_CATCH_TOY];
    setDifficulty('normal');
  }
}

for (const flat of [false, true]) {
  test(`${flat ? 'a flat stage' : 'a spire'}: a floor laid with crumbleAfter 1.6 crumbles at 1.6 s; absent, at the engine's 1.1`, () => {
    for (const s of ['normal', 'easy'] as const) {
      const with16 = breaksAt(s, flat, 1.6), none = breaksAt(s, flat);
      console.log(`# ${flat ? 'flat' : 'spire'} ${s}: laid 1.6 -> breaks ${with16} s after he lands; absent -> ${none} s (the engine's ${CRUMBLE_HOLD})`);
      // (the timer counts down a 30 fps frame at a time and breaks on the frame it reaches 0: within a frame of the hold)
      assert.ok(Math.abs(with16 - 1.6) <= 1 / 30 + 1e-6, `${s}: laid 1.6, broke at ${with16}`);
      assert.ok(Math.abs(none - CRUMBLE_HOLD) <= 1 / 30 + 1e-6, `${s}: absent, broke at ${none}`);
    }
  });
}

test('layDirect: a hold under 1.1 on Easy is refused (Easy never harder); on Normal it lays; on a floor that does not crumble, or no time, refused', () => {
  const cfg = threadFixtureLevel(SPIRE_CATCH_TOY);
  assert.throws(() => layDirect(cfg, spireCrumbleLayout('easy', true, 1.0), 'easy'), /crumbleAfter 1 s on Easy is under the engine's 1.1 s/);
  assert.doesNotThrow(() => layDirect(cfg, spireCrumbleLayout('easy', true, 1.1), 'easy'));
  assert.doesNotThrow(() => layDirect(cfg, spireCrumbleLayout('easy', true, 1.6), 'easy'));
  const st = layDirect(cfg, spireCrumbleLayout('normal', true, 1.0), 'normal');
  assert.ok(st.platforms.some((p) => p.type === 'fragile' && p.hold === 1.0), 'Normal lays 1.0');
  const L = spireCrumbleLayout('normal', true);
  const solid = { ...L, beats: L.beats.map((b) => ({ ...b, floors: b.floors!.map((f, i) => (i === 0 ? { ...f, crumbleAfter: 1.6 } : f)) })) };
  assert.throws(() => layDirect(cfg, solid, 'normal'), /crumbleAfter 1.6 on a floor that does not crumble/);
  assert.throws(() => layDirect(cfg, spireCrumbleLayout('normal', true, 0), 'normal'), /crumbleAfter 0 is not a time/);
  assert.throws(() => layDirect(cfg, spireCrumbleLayout('normal', true, Number.NaN), 'normal'), /is not a time/);
});

test('the hold is not World 7\'s ruin tile: the same look as a crumbling floor laid without one, and no ruin-tile field', () => {
  const cfg = threadFixtureLevel(SPIRE_CATCH_TOY);
  const a = layDirect(cfg, spireCrumbleLayout('normal', true, 1.6), 'normal').platforms.filter((p) => p.type === 'fragile');
  const b = layDirect(cfg, spireCrumbleLayout('normal', true), 'normal').platforms.filter((p) => p.type === 'fragile');
  assert.equal(a.length, b.length);
  a.forEach((p, i) => {
    assert.equal(baseLook(p), baseLook(b[i]));
    assert.equal(baseLook(p), 'plank');
    assert.equal(p.crumbleAfter, undefined);
    // (the two platforms differ in the hold alone)
    const { hold, ...rest } = p;
    assert.equal(hold, 1.6);
    assert.deepEqual(rest, b[i]);
  });
});
