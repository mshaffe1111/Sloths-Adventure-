/**
 * A PATIENCE SPOT'S WAIT IS NO STALL (ENG-43A-BOTS, the lead 12-15; tools/inspect/firsttimer.ts spotHeld): standing still on a spot
 * while it fills, and riding a bud's pad up, are the spot's own wait. The bots' no-progress clock holds through them, as it does
 * while he hides. It had run: on 4-3 a bud's fill and its ride to a petal shelf the way runs under came to 9 s with no step on, so
 * every run noted room 6's ride, 'the way on is 260 px down' (180 of 180), and room 7's (48). Read off castBots' rows, those notes
 * were taken for the cause of 35 rescues that all fired in room 4.
 * On the shade toy (direct/shadeHarness.ts, 4-31: bud B lifts him to a petal shelf the way runs under, room 6's shape), as built and
 * with B lifting him two storeys, every cast bot on both settings fills B, rides it up, and no stuck note is opened on its pad or its
 * shelf. `noSpotHold` (the clock runs on through the wait and the ride) is its plant; the two-storey ride alone outlasts the clock, so a
 * hold for the fill but not the ride is red too.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { SHADE_ROW as T, SHADE_TOY, shadeToyLayout } from './direct/shadeHarness.ts';
import type { DirectLayout } from './direct/lay.ts';
const { CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const { firstTimer } = await import('../../tools/inspect/firsttimer.ts');

/** the toy as built (one storey), or with B lifting him two storeys to a shelf that high: the ride alone outlasts the clock's 8 s at
 *  the bud's speed (PATIENCE.lift), as 4-3's two-storey lift does (DIRECT-43, the lead's 5:58 ruling) */
const layout = (s: 'normal' | 'easy', storeys: number): DirectLayout => {
  const L = shadeToyLayout(s);
  const rise = storeys * (T.low - T.high), top = T.low - rise;
  const b = L.beats[0];
  b.floors![1].y = top;
  b.patience![0].rise = rise;
  b.petals![0].floor = top;
  return L;
};

for (const [s, storeys] of [['normal', 1], ['easy', 1], ['normal', 2], ['easy', 2]] as const) {
  test(`${s}, ${storeys === 1 ? 'one storey' : 'two storeys'}: every cast bot fills bud B and rides it up to the petal shelf with no stuck note on its pad or shelf (the clock holds)`, (t) => {
    setDifficulty(s);
    DIRECT_LEVELS[SHADE_TOY] = { id: SHADE_TOY, layouts: [{ normal: layout('normal', storeys), easy: layout('easy', storeys) }] };
    try {
      withFixtureConfig(threadFixtureLevel(SHADE_TOY), () => {
        for (const bot of Object.keys(CAST_BOTS)) {
          const who = CAST_BOTS[bot][s];
          if (!who) continue;
          let rode = 0;
          const r = firstTimer(SHADE_TOY, 1, who, { cap: 1200, dotSetting: true, onFrame: (sim) => {
            const w4 = sim.w4 as unknown as { spot(i: number): { lift?: number } } | null;
            rode = Math.max(rode, w4?.spot(0).lift ?? 0);
          } });
          const notes = (r.stuck as Array<{ x: number; y: number; dur: number; what: string }>).filter((q) => q.x >= T.pad0 - 40 && q.x <= T.shelf1 + 40);
          t.diagnostic(`${bot} ${s} ${storeys}: ${r.end} in ${r.time.toFixed(1)} s, rescues ${r.rescues}, B rose ${rode.toFixed(0)} px, notes on B's ride ${JSON.stringify(notes)}`);
          assert.equal(r.end, 'shrine', `${bot} ${s}: at the shrine`);
          assert.equal(r.rescues, 0, `${bot} ${s}: never rescued`);
          assert.ok(rode >= storeys * (T.low - T.high) - 1, `${bot} ${s}: he rode B all the way up (${rode} px)`);
          assert.deepEqual(notes, [], `${bot} ${s}: no stall noted on B's pad or shelf`);
        }
      });
    } finally {
      delete DIRECT_LEVELS[SHADE_TOY];
    }
  });
}
