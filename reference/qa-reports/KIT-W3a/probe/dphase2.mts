// KIT-W3a box ab: each section's node job/code and PHASE on 3-1's real row (can a phase keep a D brick's copy to the D before W alone?)
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { STAGE_31 } from '../../../../src/game/gen2/worlds/w3.ts';
if (readied !== STAGE_31) readyDraft(STAGE_31);
for (const seed of (process.env.SEEDS ?? '1,2').split(',').map(Number)) for (const d of ['normal','easy'] as const) {
  const st: any = buildStage(STAGE_31, seed, d), nodes = st.gen2.graph.nodes as any[];
  console.log(`DPHASE ${d} ${seed}: ` + (st.gen2.sections as any[]).map((s, i) => { const n = nodes.find((q) => q.id === s.node); return `${i}:${n?.job}/${s.phase}=${s.template}`; }).join(' '));
}
