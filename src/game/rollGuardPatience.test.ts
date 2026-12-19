/**
 * THE ROLL GUARD'S QUICK MODEL COUNTS THE PATIENCE WAIT ON ITS ROUTE (ENG-R6; REL-44's release red: rollGuard read 4-3 at 118 s on all ten
 * rolls, needs 120, while castBots' fastest run is 124.6 s and every real run stands still at every spot). tools/inspect/eraRoll.ts
 * variantRoute adds stageTime.ts patienceSeconds (ENG-R5's: patience.ts's numbers, one source) over the platforms its quick route stands
 * on, in place of the fill its beats already counted at each spot near the route (beats.ts 'patience spots'): once, from one place.
 * Proven on 4-3's first roll: one frond spot fewer, its bridge left (the route is the same), reads exactly that frond's wait less
 * (its settle and fill, once: before, its fill alone; with the term added on top of the beats', twice).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { generateAllLevels } from './worldsData.ts';
import { buildRoll, pickRoute } from '../../tools/inspect/eraRoll.ts';
import { rollVariants } from '../../tools/inspect/era.ts';
import { PATIENCE, type PatienceSpot } from './patience.ts';

type W4 = { proto: { w4: { patience: PatienceSpot[] } } };

test("4-3's first roll: the quick model reads one frond spot fewer (its bridge left) exactly that frond's settle + fill less", () => {
  const c = generateAllLevels().find((l) => l.id === '4-3')!;
  const st = buildRoll(c, rollVariants(10, 1028)[0]);
  const q = pickRoute(c.objectiveType, st).quick;
  const on = new Set(q.route.segs.flatMap((s) => (s.plat ? [s.plat.id] : [])));
  const spots = (st as unknown as W4).proto.w4.patience;
  const i = spots.findIndex((s) => s.kind === 'frond' && s.platformId !== undefined && on.has(s.platformId));
  assert.ok(i >= 0, 'a frond whose bridge the quick route crosses');
  const p = (st as unknown as W4).proto;
  const less = { ...st, proto: { ...p, w4: { ...p.w4, patience: spots.filter((_, j) => j !== i) } } } as typeof st;
  const q2 = pickRoute(c.objectiveType, less).quick;
  assert.equal(q2.route.segs.length, q.route.segs.length, 'the same route');
  // (patience.ts's own numbers, not the function under test)
  const wait = PATIENCE.settle + spots[i].fill;
  assert.ok(Math.abs(q.time - q2.time - wait) < 1e-9, `the frond's wait: ${(q.time - q2.time).toFixed(3)} s vs ${wait} s`);
});
