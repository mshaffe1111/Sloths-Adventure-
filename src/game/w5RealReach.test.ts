/**
 * World 5 played in the real engine (realReach.ts), as World 4 is (w4RealReach.test.ts): every collectible is picked up by the engine
 * itself, the shrine is reached, every ledge the level check counts on is stood on, and from every place he gets to there is a way on
 * (no trap). The silk, the chairs' tug, the cakes and the spiders all run as they do in play (the harness keeps him from being hurt).
 *
 * By default each stage is played on its first layout roll (w5RealReachHarness.ts: the checker, and how to pick stages and rolls).
 * This file plays Normal; w5RealReachEasy.test.ts plays Easy.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
<<<<<<< HEAD
import { problemsOf, SEEDS, STAGES } from './w5RealReachHarness.ts';

=======
import { RealPlay } from './realPlay.ts';
import type { FindStump } from './w5Kit.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import type { Collectible } from './types.ts';
import { validateStage } from './levelCheck.ts';

const N = Number(process.env.REAL_REACH_SEEDS ?? 1);
const SEEDS = Array.from({ length: Math.max(1, Math.min(16, N)) }, (_, i) => 1 + i * 37);
const STAGES = (process.env.REAL_REACH_STAGES ?? '5-1,5-2,5-3,5-4,5-5').split(',').filter((s) => s.startsWith('5-'));

/** stand still by a stump, then step on: is its petal picked up? */
function standsFor(id: string, seed: number, q: FindStump): boolean {
  const sim = new RealPlay(id, seed);
  sim.stand(q.x - 30, q.y);
  sim.frame({ right: true });
  sim.wait(3);
  for (let i = 0; i < 30; i++) sim.frame({ right: i < 20, left: i >= 20 });
  return !!sim.collectibles.find((c) => c.id === q.petalId)?.collected;
}

/** everything wrong with a stage played by the engine's own search; `plant`: a pickup put into it first (the test's own proof) */
function problemsOf(id: string, seeds: readonly number[], plant?: (st: GeneratedStage) => { x: number; y: number }): string[] {
    const problems: string[] = [];
    for (const seed of seeds) {
      // (the stage the game builds: 5-1 is a direct level)
      const st = new RealPlay(id, seed).stage;
      const v = validateStage(st);
      const claimed = new Set(v.ok ? v.reachableIds : st.platforms.map((p) => p.id));
      const rr = new RealReach(id, seed, { claimed });
      if (plant) {
        const c = { id: 990001, type: 'flower', collected: false, bobPhase: 0, ...plant(st) } as Collectible;
        st.collectibles.push(c);
        rr.sim.collectibles.push({ ...c });
      }
      const r = rr.search();
      if (!r.exitReached) problems.push(`seed ${seed}: the shrine is never reached`);
      // (a petal hidden in a bare stump comes out only while he stands still by it, which the search never does: it is stood for, in
      //  the engine, and must then be his)
      const hides = ((st as unknown as { proto?: { w5?: { stumps?: FindStump[] } } }).proto?.w5?.stumps ?? []);
      const stood = new Set(hides.filter((q) => standsFor(id, seed, q)).map((q) => q.petalId));
      for (const c of r.missed) if (!stood.has(c.id)) problems.push(`seed ${seed}: ${c.type} #${c.id} at (${Math.round(c.x)}, ${Math.round(c.y)}) is never picked up`);
      for (const a of r.traps) problems.push(`seed ${seed}: stranded at ${a.key}${a.kind === 'p' ? ` (x ${Math.round(a.a!)}..${Math.round(a.b!)}, y ${a.y})` : ''}`);
      if (v.ok) {
        const lost = [...claimed].filter((pid) => !r.platforms.has(pid) && !rr.buried(pid));
        for (const pid of lost) {
          const p = st.platforms.find((q) => q.id === pid)!;
          // (ground wholly past the shrine, with nothing on it to pick up: the stage ends at the shrine, so he never stands there. 5-1's set
          //  table stands on such a floor, in front of the stump he ends on)
          if (p.x > st.exitTotemX && !st.collectibles.some((c) => c.type !== 'exit_totem' && c.x >= p.x && c.x <= p.x + p.width)) continue;
          problems.push(`seed ${seed}: the level check reaches platform ${pid} (x ${Math.round(p.x)}..${Math.round(p.x + p.width)}, y ${p.y}), the engine never does`);
        }
      }
    }
    return problems;
}

>>>>>>> 88d80496dd59e30cd42f8ec00318cedcddba80fa
for (const id of STAGES) {
  test(`${id} in the real engine: everything picked up, the shrine reached, nowhere he is stranded`, () => {
    assert.deepEqual(problemsOf(id, SEEDS), []);
  });
}

// (the ground past the shrine is let off only while it is bare: a pickup planted there turns the check red, the pickup and its floor both)
test('5-1: a petal planted on the ground past the shrine is caught', () => {
  const got = problemsOf('5-1', [1], (st) => {
    const past = st.platforms.filter((p) => p.x > st.exitTotemX).sort((a, b) => a.x - b.x)[0];
    assert.ok(past, 'no ground past the shrine');
    return { x: past.x + 300, y: past.y - 34 };
  });
  assert.equal(got.length, 2, got.join('; '));
  assert.match(got[0], /flower #990001 .* is never picked up/);
  assert.match(got[1], /the level check reaches platform \d+ .*, the engine never does/);
  console.log(got.join('\n'));
});
