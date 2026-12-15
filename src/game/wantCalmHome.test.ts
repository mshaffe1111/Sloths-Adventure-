/**
 * A CALMED BODY STANDS ITS CALM ON ITS FLOOR (ENG-BAT job 7; DIRECT-39's 3-9 card at x 14,794, upright: the cub's want was won on round 4
 * while its body still climbed back up its trunk from the fruit (y 1046 -> 836); it lay down where it was, y 892, frozen through 'lie'
 * and 'collar' on the slab's face under the bough top, then jumped down at 'go'). The rule (wantPlay.ts homing): a body calmed off its post
 * gets back to its post first, at its kind's own way back's pace, and only then lies down, shows its collar and walks on; the calm itself
 * (its moment `want:<id>:calm`, its line) is at once. On the cub's toy (3-80) on the REAL engine, both settings: the round won with its
 * body 150 px under its post, mid-climb; every frame of 'lie' and 'collar' its feet are on its post (the bough top), and the walk's parts
 * come in order after it.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import { CUB_ROW, WANT_CUB_TOY, cubToyLayout } from './direct/wantHarness.ts';
import { roundsOf } from './wants/core.ts';
import { wantMoments, type WantPlay } from './wantPlay.ts';
import type { CastPlay } from './castPlay.ts';

for (const setting of ['normal', 'easy'] as const) {
  test(`3-80 ${setting}: the cub's round won while it climbs back from the fruit: it gets back to its bough first, then lies and shows its collar there`, () => {
    setDifficulty(setting);
    DIRECT_LEVELS[WANT_CUB_TOY] = { id: WANT_CUB_TOY, layouts: [{ normal: cubToyLayout('normal'), easy: cubToyLayout('easy') }] };
    const r = withFixtureConfig(threadFixtureLevel(WANT_CUB_TOY), () => new RealPlay(WANT_CUB_TOY, 1));
    const e = r.e as unknown as { wants: WantPlay; cast: CastPlay; stop(): void };
    try {
      const run = e.wants.runs[0];
      const m = e.cast.member(run.body!)!;
      const post = { x: m.s.homeX, y: m.s.homeY };
      // (one round short, one act owed; he sits beside it, still; its body 150 px under its post, on its way back up: core.ts 'rest')
      run.s.rounds = roundsOf(run.def, setting === 'easy') - 1;
      run.acts = run.s.acts + 1;
      r.stand((CUB_ROW.seat[0] + CUB_ROW.seat[1]) / 2, CUB_ROW.boughY);
      for (let i = 0; i < 3; i++) r.frame();
      m.s.y = post.y + 150;
      m.s.phase = 'rest';
      let f = 0;
      for (; f < 90 && run.s.phase !== 'calm'; f++) r.frame();
      assert.equal(run.s.phase, 'calm', 'calmed: the round won');
      const calmedAt = { y: m.s.y };
      assert.ok(calmedAt.y > post.y + 60, `calmed off its post (y ${calmedAt.y.toFixed(0)}, its post ${post.y}): the case forced`);
      assert.ok(wantMoments(run).includes(`want:${run.row.id}:calm`), 'the calm moment is at once');
      const seen: string[] = [];
      const off: string[] = [];
      for (let i = 0; i < 30 * 8 && run.part !== 'go'; i++) {
        r.frame();
        const lying = run.s.phase === 'calm' && !(run as unknown as { homing: boolean }).homing && (run.part === 'lie' || run.part === 'collar');
        if (lying) {
          if (!seen.includes(run.part)) seen.push(run.part);
          if (Math.abs(m.s.y - post.y) > 1 || Math.abs(m.s.x - post.x) > 1) off.push(`${run.part} at ${m.s.x.toFixed(0)},${m.s.y.toFixed(0)}`);
        } else if (run.part === 'lie' || run.part === 'collar') {
          // (on its way back: never drawn lying, and no 'lie' moment yet)
          assert.ok(!wantMoments(run).includes(`want:${run.row.id}:lie`), `no lie moment while it climbs (${m.s.y.toFixed(0)})`);
        }
      }
      assert.deepEqual(off, [], `its lie and collar off its post (${post.x},${post.y})`);
      assert.deepEqual(seen, ['lie', 'collar'], 'it lay down and showed its collar, on its post');
      assert.equal(run.part, 'go', 'then on to its bar');
    } finally {
      e.stop();
      delete DIRECT_LEVELS[WANT_CUB_TOY];
      setDifficulty('normal');
    }
  });
}

test("3-80: a STAY body calmed off its floor goes home first, then keeps still THERE, and its wall lifts at once as before", async () => {
  const { JAGUAR_CUB } = await import('./wants/kinds.ts');
  const was = JAGUAR_CUB.calm;
  (JAGUAR_CUB as { calm?: 'walk' | 'stay' }).calm = undefined;
  setDifficulty('normal');
  DIRECT_LEVELS[WANT_CUB_TOY] = { id: WANT_CUB_TOY, layouts: [{ normal: cubToyLayout('normal'), easy: cubToyLayout('easy') }] };
  const r = withFixtureConfig(threadFixtureLevel(WANT_CUB_TOY), () => new RealPlay(WANT_CUB_TOY, 1));
  const e = r.e as unknown as { wants: WantPlay; cast: CastPlay; stop(): void };
  try {
    const run = e.wants.runs[0];
    const m = e.cast.member(run.body!)!;
    const post = { x: m.s.homeX, y: m.s.homeY };
    run.s.rounds = roundsOf(run.def, false) - 1;
    run.acts = run.s.acts + 1;
    r.stand((CUB_ROW.seat[0] + CUB_ROW.seat[1]) / 2, CUB_ROW.boughY);
    for (let i = 0; i < 3; i++) r.frame();
    m.s.y = post.y + 150;
    m.s.phase = 'rest';
    for (let i = 0; i < 90 && run.s.phase !== 'calm'; i++) r.frame();
    assert.equal(run.s.phase, 'calm');
    assert.ok(m.s.y > post.y + 60, `calmed off its floor (y ${m.s.y.toFixed(0)})`);
    for (let i = 0; i < 10; i++) r.frame();
    assert.equal(run.wall!.broken, true, 'its wall lifted at once');
    for (let i = 0; i < 30 * 6; i++) r.frame();
    assert.deepEqual({ x: m.s.x, y: m.s.y }, post, 'home on its post');
    for (let i = 0; i < 150; i++) r.frame();
    assert.deepEqual({ x: m.s.x, y: m.s.y }, post, 'and it keeps still there');
    assert.equal(run.part, 'done');
  } finally {
    (JAGUAR_CUB as { calm?: 'walk' | 'stay' }).calm = was;
    e.stop();
    delete DIRECT_LEVELS[WANT_CUB_TOY];
  }
});
