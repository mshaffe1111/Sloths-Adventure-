/**
 * ENG-SPIRE2 job 2 (spire/ringCatch.ts): A FLOOR'S END A WALL CLOSES IS NO EDGE TO DROP OFF. 4-9's ring-catch reading gave 30 faults, all
 * "a drop: fell past the spire's foot" at a floor end abutting a wall that stands over its level (a pillar, a buttress): the drop put his
 * body just past the end, INSIDE the wall (DIRECT-49's ringcatch49.mts). He cannot walk off an end a wall closes, so no drop is flown there.
 *
 * The toy (direct/spireCatchHarness.ts, its middle turn) with a wall laid against the right end of ring 2's first ledge, from over his
 * head down past the foot, the floors under it ending at its faces: on base the walled end faults; on the fix it does not, and the ends left open are still flown: the plant takes
 * out the ring 1 catch under the open ends and the check names them (and still never the walled end).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import { CATCH_ROW, SPIRE_CATCH_TOY, spireCatchLayout, spireCatchSpec } from './direct/spireCatchHarness.ts';
import { ringCatchFaults, ringEdges } from './spire/ringCatch.ts';
import { circ } from './spire/spire.ts';
import type { Platform } from './types.ts';

type S = 'normal' | 'easy';
const SP = spireCatchSpec();
const Y2 = CATCH_ROW.foot - 2 * CATCH_ROW.ringH;
/** the walled end: the right end of ring 2's first ledge in the middle turn (the one the check reads) */
const WALL_X = Math.round(SP.x0 + Math.floor(SP.turns / 2) * circ(SP) + CATCH_ROW.ledge);
const WALL_W = 60;

/** the check on the toy, a wall against WALL_X, ring 1 laid with `without` of its catch pieces taken out */
function check(s: S, without: number[] = [], plank = false): { faults: string[]; edges: string[] } {
  setDifficulty(s);
  DIRECT_LEVELS[SPIRE_CATCH_TOY] = { id: SPIRE_CATCH_TOY, layouts: [{ normal: spireCatchLayout('normal', without), easy: spireCatchLayout('easy', without) }] };
  try {
    return withFixtureConfig(threadFixtureLevel(SPIRE_CATCH_TOY), () => {
      const make = () => {
        const r = new RealPlay(SPIRE_CATCH_TOY, 1);
        const ps = r.e.platforms as Platform[];
        // (the agreement plant: no pillar, but a thin plank at his chest just past the end: his body there overlaps it, yet he runs off
        //  under it; a "closed" end the engine does not close)
        if (plank) {
          ps.push({ id: 9001, x: WALL_X, y: Y2 - 40, width: WALL_W, height: 24, type: 'solid' } as Platform);
          return r;
        }
        // (a pillar standing over ring 2's floor, from 200 px above it down past the foot, the floors under it ending at its faces: as 4-9's
        //  pillars and buttresses, e.g. x 32120..32190 from y 780 to 2800 with ring 5 and ring 4 ending at it)
        const x1 = WALL_X + WALL_W;
        for (const p of ps.filter((q) => q.y > Y2 && q.x < x1 && q.x + q.width > WALL_X)) {
          const right = p.x + p.width;
          if (right > x1) ps.push({ ...p, id: p.id + 10000, x: x1, width: right - x1 });
          if (p.x < WALL_X) p.width = WALL_X - p.x;
          else ps.splice(ps.indexOf(p), 1);
        }
        ps.push({ id: 9000, x: WALL_X, y: Y2 - 200, width: WALL_W, height: CATCH_ROW.foot + 400 - (Y2 - 200), type: 'solid' } as Platform);
        return r;
      };
      const edges = ringEdges(SP, make().e.platforms, { turn: 'middle' }).map((e) => `${e.side < 0 ? 'L' : 'R'}${Math.round(e.x)}/y${e.y}`);
      return { faults: ringCatchFaults(SP, make, { turn: 'middle' }), edges };
    });
  } finally {
    delete DIRECT_LEVELS[SPIRE_CATCH_TOY];
    setDifficulty('normal');
  }
}

const walled = (f: string) => f.includes(`right end at x ${WALL_X} `);

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: a floor's end a wall closes is not dropped off; the toy's open ends all land on ring 1`, () => {
    const { faults, edges } = check(s);
    console.log(`# ${s}: wall at x ${WALL_X}..${WALL_X + WALL_W}; edges ${edges.join(' ')}; faults ${faults.length}${faults.length ? `: ${faults.join(' | ')}` : ''}`);
    assert.ok(edges.includes(`R${WALL_X}/y${Y2}`), `${s}: the walled end is one of the edges read`);
    assert.deepEqual(faults, [], `${s}: no fault`);
  });
}

test('PLANT: the ring 1 catch under the open ends taken out: the check names them, and never the walled end, both settings', () => {
  for (const s of ['normal', 'easy'] as const) {
    // (catch piece 1 lies under the hop from ring 2's second ledge to the next turn's first: the first ledge's LEFT end, open)
    const { faults } = check(s, [1]);
    console.log(`# planted ${s}: ${faults.length} faults: ${faults.join(' | ')}`);
    assert.ok(faults.some((f) => /left end/.test(f) && /ring 2/.test(f) && /fell past|past the ring below/.test(f)), `${s}: an open end over the hole is named`);
    assert.ok(!faults.some(walled), `${s}: the walled end is never dropped off`);
  }
});

test('PLANT (the agreement): an end closed by geometry only, a thin plank at his chest he runs off under: named, both settings', () => {
  for (const s of ['normal', 'easy'] as const) {
    const { faults } = check(s, [], true);
    console.log(`# plank ${s}: ${faults.length} faults: ${faults.join(' | ')}`);
    assert.ok(faults.some((f) => f.includes(`right end at x ${WALL_X} `) && /a wall closes it, yet a full-speed run-off leaves the ground/.test(f)), `${s}: the disagreement is named`);
  }
});
