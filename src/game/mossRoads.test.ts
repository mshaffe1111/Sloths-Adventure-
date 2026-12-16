/**
 * TWO ROADS AT A LIP (ENG-47A piece 2; mossSlide.ts MossRun.lips and the lip's sharp joint MOSS.lipR, mossReach.ts lipFaults, direct/
 * lay.ts Beat.moss), on its toy row (direct/roadsHarness.ts, 4-40) in the REAL engine on the game's InputEngine, both settings:
 *   - nothing pressed: the lip throws him a little and he comes down on the same slope (the low road), never on the high ledge, and on
 *     to the floor; never a pit;
 *   - Jump pressed at the lip: he comes down on the high ledge (the high road) with its petals;
 *   - the level check reaches the ledge's petals and the shrine;
 *   - the builder's check (planted): a lip whose low road throws him off the run's end into a pit, and a lip with no ledge for a jump to
 *     reach, do not lay.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { ROADS_ROW as T, ROADS_TOY, roadsToyLayout, roadsToyRun } from './direct/roadsHarness.ts';
import { validateStage } from './levelCheck.ts';
import { RealReach } from './realReach.ts';

type Setting = 'normal' | 'easy';
const lay = (s: Setting, L: DirectLayout = roadsToyLayout(s)) => layDirect(threadFixtureLevel(ROADS_TOY), L, s);

/** from the top: Right until he is on the moss, then nothing, or Jump pressed on the last frame before the lip throws him (`jump`) */
function road(s: Setting, jump: boolean): { landY: number; landX: number; exitY: number; ledge: boolean } {
  setDifficulty(s);
  DIRECT_LEVELS[ROADS_TOY] = { id: ROADS_TOY, layouts: [{ normal: roadsToyLayout('normal'), easy: roadsToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(ROADS_TOY), () => {
      const r = new RealPlay(ROADS_TOY, 1);
      const e = r.e as unknown as { mossRide: { v: number } | null };
      r.useRealInput();
      r.stand(T.start - 60, T.top);
      let on = false, pressed = false, left = false, landY = NaN, landX = NaN, ledge = false;
      for (let i = 0; i < 30 * 14; i++) {
        const p = r.p;
        // (stopped on level moss, the run-out, or standing on ground past the lip (the ledge), he walks on)
        const pad: Parameters<RealPlay['frame']>[0] = !on || (e.mossRide && e.mossRide.v === 0) || (p.grounded && !e.mossRide && p.x > T.lip.x) ? { right: true } : {};
        // (the last frame on the run before the lip: his next step would cross it)
        if (jump && on && e.mossRide && !pressed && p.x + p.vx / 30 >= T.lip.x - 2) { pad.press = true; pad.jump = true; pressed = true; }
        else if (pressed && !p.grounded) pad.jump = true;
        r.frame(pad);
        on ||= !!e.mossRide;
        if (on && !e.mossRide && !p.grounded) left = true;
        // (where he first comes down past the lip)
        if (left && Number.isNaN(landY) && p.grounded && p.x > T.lip.x) { landY = p.y; landX = p.x; }
        ledge ||= p.grounded && Math.abs(p.y - T.high) < 2 && p.x > T.lip.x;
        if (p.grounded && !e.mossRide && Math.abs(p.y - T.floor) < 2) return { landY, landX, exitY: p.y, ledge };
      }
      return { landY, landX, exitY: NaN, ledge };
    });
  } finally {
    setDifficulty('normal');
  }
}

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: the toy lays with its lip, and the level check reaches the high ledge's petals and the shrine`, () => {
    setDifficulty(s);
    try {
      const st = lay(s);
      assert.deepEqual(st.moss![0].lips, [2]);
      assert.deepEqual(validateStage(st).errors, []);
      // (without the moss the ledge, its petals and the shrine are out of reach)
      assert.ok(validateStage({ ...st, moss: [] }).errors.length > 0);
    } finally {
      setDifficulty('normal');
    }
  });

  test(`${s}: nothing pressed takes the low road (down on the slope, on to the floor); Jump at the lip takes the high road (the ledge)`, () => {
    const low = road(s, false);
    assert.ok(!low.ledge, 'nothing pressed, he came onto the high ledge');
    assert.equal(low.exitY, T.floor, 'the low road never reached the floor');
    const high = road(s, true);
    assert.ok(Math.abs(high.landY - T.high) < 2 && high.landX >= T.high0[s], `the jump came down at (${high.landX}, ${high.landY}), not on the ledge`);
    assert.equal(high.exitY, T.floor, 'off the ledge he never reached the floor');
  });
}

test('the builder\'s check (planted): a low road into a pit, and a lip with no high road, do not lay', () => {
  // (planted: past the lip the run is cut short and ends in a lip of its own over nothing: nothing pressed throws him into the pit)
  const pit = roadsToyLayout('normal');
  const P = roadsToyRun().pts;
  pit.beats[1].moss = [{ pts: [P[0], P[1], P[2], { x: P[2].x + 80, y: P[2].y + 40 }], ends: ['ground', 'lip'], lips: [2] }];
  pit.beats[2].floors = [{ x0: 2900, x1: T.width, y: T.floor, style: 'moss_stone' }];
  pit.beats[2].x0 = 2900;
  assert.throws(() => lay('normal', pit), /low road .* throws him into a pit/);
  // (planted: the high ledge gone)
  const flat = roadsToyLayout('normal');
  flat.beats[1].floors = [];
  flat.beats[1].petals = [];
  assert.throws(() => lay('normal', flat), /no jump at the lip .* reaches a high road/);
});

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: the real-engine search takes both roads: the shrine and every petal on the high ledge, no place strands him`, () => {
    setDifficulty(s);
    DIRECT_LEVELS[ROADS_TOY] = { id: ROADS_TOY, layouts: [{ normal: roadsToyLayout('normal'), easy: roadsToyLayout('easy') }] };
    try {
      const r = withFixtureConfig(threadFixtureLevel(ROADS_TOY), () => new RealReach(ROADS_TOY, 1).search());
      assert.ok(r.exitReached, `the shrine is never reached: ${JSON.stringify(r.notes)}`);
      assert.deepEqual(r.missed.map((c) => `${c.type}@${Math.round(c.x)}`), []);
      assert.deepEqual(r.traps.map((a) => a.key), []);
    } finally {
      setDifficulty('normal');
    }
  });
}
