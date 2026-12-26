/**
 * 4-9's piece 2, A MISS LANDS ON THE RING BELOW (spire/ringCatch.ts; toy 4-97 direct/spireCatchHarness.ts; ENG-49B): every ledge edge of
 * every ring above the spire's foot, flown off in the real engine on the phone's InputEngine, a drop and a full-speed run-off, Easy and
 * Normal: each comes down on the ring under it, never past the foot. The plant: one of ring 1's ledges taken out, and the check names the
 * edges of ring 2 that now drop two rings.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import { CATCH_ROW, SPIRE_CATCH_TOY, spireCatchLayout, spireCatchSpec } from './direct/spireCatchHarness.ts';
import { ringCatchFaults, ringEdges, flyOff } from './spire/ringCatch.ts';
import { firstTimer } from '../../tools/inspect/firsttimer.ts';
import { CAST_BOTS } from '../../tools/inspect/castBots.ts';

type S = 'normal' | 'easy';
const S = spireCatchSpec();

/** the check on the toy, as laid with `without` of ring 1's ledges taken out, on a setting */
function check(s: S, without: number[] = []): { faults: string[]; edges: number } {
  setDifficulty(s);
  DIRECT_LEVELS[SPIRE_CATCH_TOY] = { id: SPIRE_CATCH_TOY, layouts: [{ normal: spireCatchLayout('normal', without), easy: spireCatchLayout('easy', without) }] };
  try {
    return withFixtureConfig(threadFixtureLevel(SPIRE_CATCH_TOY), () => {
      const make = () => new RealPlay(SPIRE_CATCH_TOY, 1);
      return { faults: ringCatchFaults(S, make, { turn: 'middle' }), edges: ringEdges(S, make().e.platforms, { turn: 'middle' }).length };
    });
  } finally {
    delete DIRECT_LEVELS[SPIRE_CATCH_TOY];
    setDifficulty('normal');
  }
}

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: on the ring-catch toy every miss, a drop or a full-speed run-off off any ledge edge, lands on the ring below`, () => {
    const { faults, edges } = check(s);
    // (ring 2's two ledges, two ends each, one turn; ring 1 runs all the way round)
    assert.equal(edges, 4, `${s}: the edges flown`);
    assert.deepEqual(faults, []);
    console.log(`# ${s}: ${edges} edges, ${edges * 2} flights, every one caught`);
  });
}

test('both flights off ring 2 land on ring 1, and the run-off comes down inside the catch', () => {
  setDifficulty('normal');
  DIRECT_LEVELS[SPIRE_CATCH_TOY] = { id: SPIRE_CATCH_TOY, layouts: [{ normal: spireCatchLayout('normal'), easy: spireCatchLayout('easy') }] };
  try {
    withFixtureConfig(threadFixtureLevel(SPIRE_CATCH_TOY), () => {
      const make = () => new RealPlay(SPIRE_CATCH_TOY, 1);
      const edge = ringEdges(S, make().e.platforms, { turn: 'middle' }).find((e) => e.y === CATCH_ROW.foot - 2 * CATCH_ROW.ringH && e.side > 0)!;
      for (const f of flyOff(make, edge)) assert.equal(f.landedY, edge.y + CATCH_ROW.ringH, `${f.how}: lands on ring 1`);
      // where across: fly the run-off again and read his x on landing
      const r = make();
      r.useRealInput();
      r.stand(edge.x - 90, edge.y);
      Object.assign(r.p, { vx: 285, facing: 1 });
      let off = false;
      for (let i = 0; i < 120; i++) {
        r.frame({ right: true });
        if (!r.p.grounded) off = true;
        else if (off) break;
      }
      const out = r.p.x - edge.x;
      console.log(`# a full-speed run-off off ring 2 lands ${out.toFixed(0)} px out (the toy's catch reaches ${CATCH_ROW.catch})`);
      assert.ok(out > 60 && out < CATCH_ROW.catch, `the run-off lands ${out} px out`);
    });
  } finally {
    delete DIRECT_LEVELS[SPIRE_CATCH_TOY];
  }
});

test('PLANT: one of ring 1\'s ledges taken out, the check names the ring 2 edges over it, both settings', () => {
  for (const s of ['normal', 'easy'] as const) {
    const { faults } = check(s, [0]);
    assert.ok(faults.length > 0, `${s}: the check goes red`);
    assert.ok(faults.every((f) => /ring 2/.test(f) && /fell past|past the ring below/.test(f)), `${s}: ${faults.join(' | ')}`);
    console.log(`# planted ${s}: ${faults.length} faults, e.g. "${faults[0]}"`);
  }
});

const p_ok = (harms: unknown[]): boolean => harms.length === 0;

// THE BOTS (piece 8 inside piece 2): the first-timer kid, both settings, on the game's own InputEngine, walks the toy from ring 2 to its
// exit on the foot: the way off the rings drops him off ring 2's end onto ring 1 and off ring 1's end onto the foot, so he falls off on
// purpose twice and lands on the ring below each time, never past the foot, with no rescue.
// NOT YET: a bot that knows the leaf (adult, child, middle, expert) presses Jump the moment he steps off a drop of LEAF_DEEP (180) or more
// to open it (firsttimer.ts overDeep); still in coyote time that press is a jump, and steering back to the route's drop line he lands back
// on the ledge, until rescued ('a drop of 270 px ahead', 20 s). Every ring is 270 apart. A rule change in firsttimer.ts moves those bots
// on every World 4 stage, so it is the lead's to place (ENG-49B REPORT.md). Those bots climb the moves toy, misses and all (spireMoves.test.ts)
for (const [name, by] of Object.entries(CAST_BOTS).filter(([n]) => n === 'kid')) for (const [setting, who] of Object.entries(by)) {
  test(`the bots: ${name} ${setting} walks the ring-catch toy to its exit, and every fall off a ring lands on the ring below`, () => {
    setDifficulty(setting as S);
    DIRECT_LEVELS[SPIRE_CATCH_TOY] = { id: SPIRE_CATCH_TOY, layouts: [{ normal: spireCatchLayout('normal'), easy: spireCatchLayout('easy') }] };
    try {
      const falls: Array<{ from: number; to: number }> = [];
      let from: number | null = null, died = false;
      const r = withFixtureConfig(threadFixtureLevel(SPIRE_CATCH_TOY), () => firstTimer(SPIRE_CATCH_TOY, 1, who!, {
        cap: 120, realInput: true,
        onFrame: (sim: RealPlay) => {
          const p = sim.p;
          if (sim.died) died = true;
          if (p.grounded) {
            if (from !== null && p.y > from + 1) falls.push({ from, to: p.y });
            from = p.y;
          }
        },
      }));
      assert.equal(r.end, 'shrine', `${name} ${setting}: ended ${r.end} at ${r.time} s`);
      assert.deepEqual(r.stuck.filter((q) => (q as { rescued?: boolean }).rescued), [], `${name} ${setting}: rescued`);
      const down = falls.filter((f) => f.to - f.from > CATCH_ROW.ringH / 2);
      assert.ok(down.length >= 2, `${name} ${setting}: fell off a ring ${down.length} times (${JSON.stringify(falls)})`);
      for (const f of down) assert.ok(f.to - f.from <= CATCH_ROW.ringH + 1, `${name} ${setting}: a fall from y ${f.from} landed at ${f.to}, two rings down`);
      assert.ok(!died && p_ok(r.harms), `${name} ${setting}: fell past the foot or was hurt (${JSON.stringify(r.harms)})`);
      console.log(`# ${name} ${setting}: exit at ${r.time} s, ${down.length} falls off a ring, each onto the ring below`);
    } finally {
      delete DIRECT_LEVELS[SPIRE_CATCH_TOY];
      setDifficulty('normal');
    }
  });
}
