// KIT-W3b box 7: 3-2's real row: the budget's seconds (pipeline.ts:787 chunks = max(nodes, round(target / chunkSeconds))) and each node's count
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { STAGE_32 } from '../../../../src/game/gen2/worlds/w3.ts';
if (readied !== STAGE_32) readyDraft(STAGE_32);
for (const d of ['normal', 'easy'] as const) {
  const st: any = buildStage(STAGE_32, 1, d);
  console.log(d, 'seconds', JSON.stringify(st.gen2.budget.seconds), 'nodes', st.gen2.graph.nodes.length, 'counts', st.gen2.graph.nodes.map((n: any) => `${n.id}:${n.job}:${n.count ?? '-'}`).join(' '));
}
