// KIT-W3b box 7: 3-2's real row: the length loop's repairs (pipeline.ts grow -> growPlan :5334, kind 'length') and which node took the slot
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { STAGE_32 } from '../../../../src/game/gen2/worlds/w3.ts';
if (readied !== STAGE_32) readyDraft(STAGE_32);
for (const seed of (process.env.SEEDS ?? '1').split(',').map(Number)) for (const d of ['normal', 'easy'] as const) {
  const st: any = buildStage(STAGE_32, seed, d);
  const per = new Map<string, number>();
  for (const s of st.gen2.sections) per.set(s.node, (per.get(s.node) ?? 0) + 1);
  console.log(`${d} ${seed}: repairs ${JSON.stringify(st.gen2.repairs).slice(0, 400)} | nodes with 2+ sections: ${[...per].filter(([, n]) => n > 1).map(([k, n]) => `${k}x${n}`).join(' ')} | seconds ${JSON.stringify(st.gen2.budget.seconds)}`);
}
