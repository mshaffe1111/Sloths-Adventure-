// npx tsx --test tools/inspect/padRide.test.ts   (CI: gates.yml, the engine tools' tests)
/**
 * The bot toys for SINKING PADS (level.md rule 21, ENG-22; before 2-2 lays a pad): fixture stages rolled by gen2 the way the game rolls a
 * listed stage (listed.ts withTestStage, a planted one-seed list, the toy kit with a pad table, World 2's finish), each with ONE pond
 * section over deep water (a fall costs a life), crossed by the middle and child bots on both settings to the shrine:
 *   keep    four small weight pads (1.0 s each on Normal): KEEP-HOPPING, he never stands on a weight pad past its count
 *   rise    a beat row with a stone between (big, stone, big): WAIT-FOR-THE-RISE, at an edge he never hops for a pad that is down or
 *           shivering; he waits until it is up and still
 *   breath  two small beat pads in a row, no stone (470 px: 2.0 s of its 2.4 s up at padFaults pace) (2-2.md's breath: up 1.8 s, shiver 0.6 s, under 0.6 s): CROSS-ON-THE-BREATH, he starts
 *           only when the breath left covers the whole run
 *   spur    two small weight pads out to a dead-end stone, the way on the vine up from the near bank and the rope over (FIX-22): OUT-AND-
 *           BACK, he goes out to the stone (its flower), waits there for the pads he sank and comes back before he climbs
 * Each skill is planted: switched off (firsttimer.ts PAD_SKILL), its toy goes red where the same run crossed with it on (the on and off numbers
 * over four variants are pasted in BUILD-22's REPORT).
 */
import '../../src/game/headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { padFaults } from '../../src/game/gen2/rideLay.ts';
import { PAD_SKILL } from './firsttimer.ts';
import { crossed, fixtureSeed, padRun, padStage, told, TOY_PADS, type ToyPad } from './padToys.ts';
import type { Setting, Tier } from './tierBots.ts';

const RUNS: Array<[Tier, Setting]> = [['middle', 'normal'], ['middle', 'easy'], ['child', 'normal'], ['child', 'easy']];
/** bot runs a tier for each plant (variants 1..N: his own presses and timing, the fixture's one roll) */
const PLANT_VARIANTS = 4;
const SKILL_OF: Record<ToyPad, keyof typeof PAD_SKILL> = { keep: 'keepHopping', rise: 'waitRise', breath: 'breath', spur: 'outBack' };

for (const row of Object.keys(TOY_PADS) as ToyPad[]) {
  const seed = fixtureSeed(row);
  test(`the ${row} fixture: one pond of sinking pads (deep water; the spur splash-back, as 2-2's X), rolled clean and fair (padFaults)`, () => {
    const st = padStage(row, seed);
    assert.equal(st.platforms.filter((p) => p.pad).length, TOY_PADS[row].pads.filter((k) => k !== 'stone').length);
    assert.deepEqual(padFaults(st), []);
    const safe = !!(TOY_PADS[row] as { safe?: boolean }).safe;
    assert.ok(st.rivers?.some((r) => r.speed === 0 && !r.safe === !safe), safe ? 'still splash-back water under the pads (the spur, as 2-2\'s X)' : 'still deep water under the pads');
  });
  for (const [tier, setting] of RUNS) {
    test(`${row}: ${tier}, ${setting} crosses the pads and reaches the shrine`, () => {
      const r = padRun(row, tier, setting, seed);
      assert.ok(crossed(r, row), `${tier} ${setting}: ${told(r, row)}`);
    });
  }
  // (the rise plant lives on 2-2 below: R-165.432, ENG-PLANT-CI session 12)
  if (row !== 'rise') test(`planted: with ${SKILL_OF[row]} off, the ${row} pond takes a bot the skill carries across`, () => {
    // (BUILD-22: over PLANT_VARIANTS runs a tier, the skill-off run fails where the SAME run with the skill on crossed; one run a tier
    // was luck: once the floor-read fault was fixed (padRead), the breath plant went green on variant 1 by arrival timing alone)
    const on = new Map<string, boolean>();
    for (const [tier, setting] of RUNS) for (let v = 1; v <= PLANT_VARIANTS; v++) on.set(`${tier} ${setting} v${v}`, crossed(padRun(row, tier, setting, seed, v), row));
    PAD_SKILL[SKILL_OF[row]] = false;
    const off: string[] = [];
    let failed = 0;
    try {
      for (const [tier, setting] of RUNS) {
        for (let v = 1; v <= PLANT_VARIANTS; v++) {
          const r = padRun(row, tier, setting, seed, v);
          off.push(`${tier} ${setting} v${v}: ${told(r, row)}`);
          if (!crossed(r, row) && on.get(`${tier} ${setting} v${v}`)) failed++;
        }
      }
      assert.ok(failed >= 1, `with ${SKILL_OF[row]} off no run failed that crossed with it on: ${off.join('; ')}`);
    } finally {
      PAD_SKILL[SKILL_OF[row]] = true;
    }
  });
}

// (ENG-PLANT-CI session 12, R-165.432 re-plant at the SAME bar, the lead's ruling (A): from CI-14 bfbe09494 on (bisected: green through
//  CI-13) the rise fixture's plant has no live case: on CI-15 0ec009b4d, middle / child / expert, both settings, variants 1-40, waitRise
//  on and off, 200 runs, none crossed on and failed off (CI-14 reads the latch afresh at the stone, the fresh read waits for the rise).
//  The search on the stages that lay beat pads (2-2 and 2-5, World 2's only ones: ci-tools/s12-padstages), seeds 1-40, castRun as here,
//  waitRise on and off (reference/qa-reports/ENG-PLANT/data/ci/s12/rise/; stopped once 2-2 gave live cases: 2-2 kid, adult and child both
//  settings, 239 rows; 2-5 child N 1-39, kid N 1-25, nothing moved): on 2-2 the child on Normal, seeds 6, 22 and 24, crosses clean with
//  the skill and is rescued without it (and N 4, 10, 12, 19, 28, 32, 38 lose 5+ more lives); the extra lives are at the pads (seed 24:
//  beat pads #86 / #87 at x 21,7xx, weight pads #114 - #116 at x 28,6xx - 29,1xx), the skill's own work)
// (ENG-THUMB, R-165.465, the lead's ruling 3: the bar by LIVES. The kid-bot root fix made the child better at the pads with the skill off:
//  from C6 39ee096b7 at the latest (the CI line was not run on C1-C5; green on c73cb9766) the RESCUE plant above has no live case: 2-2
//  child Normal 6, 22 and 24 cross clean without the skill, and on C11 48af07540 all 40 seeds do (2-2 child N 1-40, waitRise on and off,
//  castRun as here: reference/qa-reports/ENG-THUMB/d/rise-c11-2-2-childnormal.txt). The skill still saves lives, the work it is planted
//  for: seeds 1, 4, 6, 7, 20, 26 and 39 lose more without it (3 -> 6, 3 -> 4, 2 -> 7, 4 -> 7, 1 -> 7, 3 -> 4, 0 -> 3: 22 lives over the
//  seven; the same seven on C8). Four seeds lose fewer without it (9: 2 -> 1, 15: 1 -> 0, 21: 5 -> 2, 25: 3 -> 1): 15 lives net over 40)
// (ENG-LIP, the lead's ruling C 12-12: re-planted at the SAME bar because the ENGINE moved it. The lip hoist no longer puts him back on a
//  floor he walks off (engine.ts lipL/lipR): seeds 7 and 26 part from the base at a walk-off long before the pads (7: t 83.1, x 8,605;
//  26: t 41.1, x 3,635, off block 10's end over a 113 px gap) and now run the same with the skill on and off. The search on fee74e33e
//  (2-2 child on Normal, seeds 1-40, waitRise on and off, castRun as here: reference/qa-reports/ENG-LIP/logs/plant-waitrise-head.txt):
//  more lives without it on 1 (+3), 4 (+1), 6 (+5), 15 (+4), 19 (+2), 20 (+6), 39 (+3); fewer on 21 (-8) and 25 (-2); net +14 over 40.
//  Seeds 7 and 26 are replaced by 15 and 19)
const RISE_LIVES: Array<[string, 'normal' | 'easy', number]> = [1, 4, 6, 15, 19, 20, 39].map((seed) => ['child', 'normal', seed]);

test('planted: with waitRise off, 2-2 costs the child on Normal more lives on the seeds the skill carries (1, 4, 6, 15, 19, 20, 39: more lives lost without it on each)', async () => {
  const { castRun } = await import('./castBots.ts');
  const said = (r: { bot: string; setting: string; seed: number; end: string; rescues: number; lives: number }) => `${r.bot} ${r.setting} seed ${r.seed}: ${r.end}, rescues ${r.rescues}, lives ${r.lives}`;
  const withIt = RISE_LIVES.map(([bot, setting, seed]) => castRun(bot, setting, '2-2', seed));
  PAD_SKILL.waitRise = false;
  try {
    RISE_LIVES.forEach(([bot, setting, seed], i) => {
      const r = castRun(bot, setting, '2-2', seed);
      assert.ok(r.lives > withIt[i].lives, `waitRise off, no more lives lost: on ${said(withIt[i])}; off ${said(r)}`);
    });
  } finally {
    PAD_SKILL.waitRise = true;
  }
});

test("OUT-AND-BACK's pin: he is followed out to the stone first, and once he has stood there never back out to it from the way back (FIX-22: 2-2 Easy seed 12, a middle bot hopped stone to pad and back for 20 s)", async () => {
  const { Progress } = await import('./firsttimer.ts');
  // (out along y 730 from x 0 to 300, every 24 px, and back from 300 to 0 every 24 px from an offset: the two lines lie side by side)
  const out = Array.from({ length: 13 }, (_, i) => ({ x: i * 25, y: 730 }));
  const back = Array.from({ length: 13 }, (_, i) => ({ x: 312 - i * 25, y: 730 }));
  const pr = new Progress([...out, ...back]);
  pr.pins.push(12);
  pr.relocate({ x: 0, y: 730 });
  // (on the way out, at x 237, the way back's point at x 237 is never taken: he heads for the pin, 63 px on, past PIN_AT)
  for (const x of [50, 100, 150, 200, 237]) pr.step({ x, y: 730 });
  assert.ok(pr.cur <= 12, `followed to ${pr.cur}, past the pin before standing at it`);
  assert.deepEqual(pr.target({ x: 237, y: 730 }), out[12], 'he heads for the stone');
  pr.step({ x: 300, y: 730 });
  // (back on the pad at x 160: the way out's point at x 150 lies nearer than the way back's at 162 - 25k; he stays on the way back)
  for (const x of [280, 250, 220, 190, 160]) pr.step({ x, y: 730 });
  assert.ok(pr.cur > 12, `pulled back out to ${pr.cur} (the pin is 12)`);
  pr.relocate({ x: 100, y: 730 });
  assert.ok(pr.cur > 12, `a respawn put him back on the way out (${pr.cur})`);
});

// (R-165.465 C9, 2-2 middle Normal 7: a life lost past a spur's stone pin, the flag 1,895 px behind it; the pin floor, kept through a
//  respawn, left no point within the off-way reach, so every rewind counted as a fall from one top: 8 and a rescue. Each way: set down
//  ON the out-and-back ground the floor holds (never back out to the stone); set down behind the whole spur it rolls back)
test("OUT-AND-BACK's pin and a respawn: set down beside the way back he stays on it; set down behind the spur his place is found there and the stone is his to stand at again", async () => {
  const { Progress } = await import('./firsttimer.ts');
  // (2,000 px of way up to the spur at y 730, every 25 px; then out along it to the stone at x 300 and back, as the pin test lays it)
  const lead = Array.from({ length: 80 }, (_, i) => ({ x: -2000 + i * 25, y: 730 }));
  const out = Array.from({ length: 13 }, (_, i) => ({ x: i * 25, y: 730 }));
  const back = Array.from({ length: 13 }, (_, i) => ({ x: 312 - i * 25, y: 730 }));
  const pts = [...lead, ...out, ...back];
  const stone = lead.length + 12;
  const stood = () => {
    const pr = new Progress(pts);
    pr.pins.push(stone);
    pr.relocate({ x: -1990, y: 730 });
    for (let x = -1975; x <= 300; x += 25) pr.step({ x, y: 730 });
    assert.equal(pr.cur, stone, 'he stood at the stone');
    return pr;
  };
  // (one way: set down at x 237 on the way back, beside the way out: he is placed on the way back, never on the way out to the stone)
  const a = stood();
  a.relocate({ x: 237, y: 730 });
  assert.ok(a.cur >= stone, `set down beside the way back he was placed on the way out (point ${a.cur}, x ${pts[a.cur].x})`);
  // (the other: set down at a flag 1,900 px behind the spur: his place is where he is, and the way on heads out to the stone again)
  const b = stood();
  b.relocate({ x: -1900, y: 730 });
  assert.ok(Math.abs(pts[b.cur].x + 1900) < 30, `set down behind the spur his place stayed off the way (point ${b.cur}, x ${pts[b.cur].x})`);
  assert.ok(b.off({ x: -1900, y: 730 }) < 260, 'set down behind the spur he is off the way');
  for (let x = -1875; x <= 225; x += 25) b.step({ x, y: 730 });
  assert.ok(b.cur < stone, `walking out again he was followed past the stone he has not stood at again (point ${b.cur})`);
});

// FIX-284 (R-165.284; the lead's ruling A, 11-19): A BREATHING ROW NEVER MEETS HIM IN LOCKSTEP. On 2-2's finale a first-timer drowned at a
// beat pair, was put back and ran back in two whole breaths, so every try met the pair at the same bad moment until the rescue
// (reference/qa-reports/FIX-284/phase.ts). The engine now turns every breathing row ahead of him at each put-back (breathAim.ts, in
// respawnAtCheckpoint while the iris is closed) to have just risen BREATH_AIM.lead before he comes to it: the soonest the first time, then
// at the pace he really came back at. Here a player who waits 0, 0.9 or 1.9 s at his flag and then runs and hops is put back six times on
// each setting: from his second try on, the row has risen exactly `lead` before he reaches its mark, whatever his pace. PLANTED: without
// the aim the row is wherever the clock happens to be (red).
test('the breath toy: put back again and again, the breathing row has just risen as he comes to it, at his own pace (FIX-284)', async () => {
  const { padPlay } = await import('./padToys.ts');
  const { DT } = await import('../../src/game/realPlay.ts');
  const { BREATH_AIM } = await import('../../src/game/breathAim.ts');
  const seed = fixtureSeed('breath');
  for (const setting of ['normal', 'easy'] as const) {
    padPlay('breath', seed, (r) => {
      const e = r.e as any;
      assert.equal(!!e.easy, setting === 'easy', 'the engine plays the setting');
      const first = (e.platforms as any[]).filter((q) => q.pad?.by === 'beat').sort((a, b) => a.x - b.x)[0];
      assert.ok(first, 'the toy lays a beat row');
      const mark = first.x - BREATH_AIM.near;
      // (his flag on the near bank, 400 px before the first pad: the floor under that point)
      const under = (e.platforms as any[]).filter((q) => !q.pad && q.x <= first.x - 400 && q.x + q.width >= first.x - 400).sort((a, b) => a.y - b.y)[0];
      e.checkpoint = { x: first.x - 400, y: under.y };
      const bad: string[] = [];
      for (const wait of [0, 0.9, 1.9]) for (let k = 0; k < 6; k++) {
        for (let i = 0; i < 5 + 3 * k; i++) r.frame();
        e.respawnAtCheckpoint('water');
        for (let i = 0; i < Math.round(wait / DT); i++) r.frame();
        let n = 0;
        while (e.player.x + e.player.width / 2 < mark && n++ < 300) r.frame({ right: true });
        const now = e.clock.read(first.pad.clock, first.pad.shift);
        // (try 0 at a new pace was aimed at the pace before it: he finds the row up, later into its up by the time he changed by)
        const ok = now.phase === 'off' && (k === 0 ? now.into <= wait + 0.6 : Math.abs(now.into - BREATH_AIM.lead) <= 2 * DT + 1e-6);
        if (!ok) bad.push(`wait ${wait} try ${k}: ${now.phase} ${now.into.toFixed(2)} s in`);
      }
      assert.deepEqual(bad, [], `${setting}: the row as he comes to it after each put-back`);
    }, setting);
  }
});
