/**
 * World 5's real-reach check, shared by its two test files so that one checker plays both settings (ENG-W5D; the lead, 12-22):
 * w5RealReach.test.ts plays Normal and w5RealReachEasy.test.ts plays Easy, side by side in CI. The setting is the one set as it is called
 * (difficulty.ts setDifficulty).
 *
 * By default each stage is played on its first layout roll. `REAL_REACH_SEEDS=16` plays the 16 rolls the stage tests use (1 + 37 i),
 * which takes a long while; `REAL_REACH_STAGES=5-2` picks stages.
 */
import { RealReach } from './realReach.ts';
import { RealPlay } from './realPlay.ts';
import type { FindStump } from './w5Kit.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import type { Collectible } from './types.ts';
import { validateStage } from './levelCheck.ts';

const N = Number(process.env.REAL_REACH_SEEDS ?? 1);
export const SEEDS = Array.from({ length: Math.max(1, Math.min(16, N)) }, (_, i) => 1 + i * 37);
export const STAGES = (process.env.REAL_REACH_STAGES ?? '5-1,5-2,5-3,5-4,5-5,5-6,5-7,5-8,5-9').split(',').filter((s) => s.startsWith('5-'));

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
export function problemsOf(id: string, seeds: readonly number[], plant?: (st: GeneratedStage) => { x: number; y: number }): string[] {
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
