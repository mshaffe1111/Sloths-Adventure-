/**
 * World 4 played in the real engine (realReach.ts): every collectible is picked up by the engine itself, the shrine is reached, every
 * ledge the level check counts on is stood on, and from every place he gets to there is a way on (no trap). The level check works
 * from a reach model; this is the engine's own word on it.
 *
 * By default each stage is played on its first layout roll. `REAL_REACH_SEEDS=16` plays the 16 rolls the stage tests use (1 + 37 i),
 * which takes a long while; `REAL_REACH_STAGES=4-2,4-7` picks stages. (The old
 * 4-8's proto plan went with its nests, ENG-48E: 4-8 is a direct level with its own tests.)
 */
// (ENG-SLOT: the walk-under slot rule off here (`slots: false`): this test judges reachability exactly as on main. ENG-SLOT found World 4's 4-1/4-6 rolls carry walk-under slots at their 24-px shelves (a known live fault, the lead's next list); tools/engine/slotcheck.ts (layouts 1-16) is the rule's live gate)
import { RealReach } from './realReach.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { levelConfig } from './realPlay.ts';
import { HAND_STAGES } from './protoStage.ts';
import { buildProtoStage } from './oldStages.ts';
import { validateStage } from './levelCheck.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { generateStage } from './stageGenerator.ts';
import { setDifficulty } from './difficulty.ts';

const N = Number(process.env.REAL_REACH_SEEDS ?? 1);
const SEEDS = Array.from({ length: Math.max(1, Math.min(16, N)) }, (_, i) => 1 + i * 37);
const STAGES = (process.env.REAL_REACH_STAGES ?? '4-1,4-2,4-3,4-4,4-5,4-6,4-7,4-8,4-9').split(',');
/** what is known to be wrong and is being fixed elsewhere (the stage still plays, but these checks would fail) */
// (4-3 was here: stranded under its last two surges, which are never quiet together; realReach.ts now waits only for the surges a move
//  goes through, ENG-43A)
const OPEN: Record<string, string> = {};

for (const id of STAGES) {
  test(`${id} in the real engine: everything picked up, the shrine reached, nowhere he is stranded`, { todo: OPEN[id] }, () => {
    const problems: string[] = [];
    // (a stage with nets is played on Easy too: Easy's knots, slits and tangle are the engine's own, w4Kit.ts DOT_HELP_EASY, ENG-NETREACH)
    for (const setting of ['normal', 'easy'] as const) for (const seed of SEEDS) {
      setDifficulty(setting);
      // (a DIRECT level (direct/registry.ts: 4-1 since DIRECT-41) is its own file, the stage RealPlay plays: the level check judges that
      //  same stage, never the old builder's, whose ledges the engine never builds)
      const st = DIRECT_LEVELS[id] ? generateStage({ ...levelConfig(id), unlocked: true }, setting) : buildProtoStage(levelConfig(id), seed, HAND_STAGES[id]);
      if (setting === 'easy' && !st.nets?.length) continue;
      const tag = setting === 'easy' ? `easy seed ${seed}` : `seed ${seed}`;
      const v = validateStage(st, { slots: false });
      // (4-4's liana chains are checked by protoCheck.ts, not by the level check: every platform is then something to find)
      const claimed = new Set(v.ok ? v.reachableIds : st.platforms.map((p) => p.id));
      const rr = new RealReach(id, seed, { claimed });
      const r = rr.search();
      setDifficulty('normal');
      if (!r.exitReached) problems.push(`${tag}: the shrine is never reached`);
      for (const c of r.missed) problems.push(`${tag}: ${c.type} #${c.id} at (${Math.round(c.x)}, ${Math.round(c.y)}) is never picked up`);
      for (const a of r.traps) problems.push(`${tag}: stranded at ${a.key}${a.kind === 'p' ? ` (x ${Math.round(a.a!)}..${Math.round(a.b!)}, y ${a.y})` : ''}`);
      if (v.ok) {
        const lost = [...claimed].filter((pid) => !r.platforms.has(pid) && !rr.buried(pid));
        for (const pid of lost) {
          const p = st.platforms.find((q) => q.id === pid)!;
          problems.push(`${tag}: the level check reaches platform ${pid} (x ${Math.round(p.x)}..${Math.round(p.x + p.width)}, y ${p.y}), the engine never does`);
        }
      }
    }
    assert.deepEqual(problems, []);
  });
}
