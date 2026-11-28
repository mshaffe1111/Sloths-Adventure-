// KIT-W3b box 4: 3-2's real row, every roll's nodes holding more than one section (the length repair's adds), 8 seeds x both
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { STAGE_32 } from '../../../../src/game/gen2/worlds/w3.ts';
if (readied !== STAGE_32) readyDraft(STAGE_32);
for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) for (const d of ['normal', 'easy'] as const) {
  const st: any = buildStage(STAGE_32, seed, d);
  const per = new Map<string, string[]>();
  for (const p of st.gen2.plan as any[]) per.set(p.node, [...(per.get(p.node) ?? []), p.template]);
  const fat = [...per].filter(([, t]) => t.length > 1).map(([n, t]) => `${n} ${t.join('+')}`);
  const secs = st.gen2.seconds ?? st.gen2.modelled ?? st.gen2.time;
  console.log(`${d} ${seed}: ${st.gen2.plan.length} sections; multi: ${fat.join('; ') || 'none'}; seconds ${JSON.stringify(secs)?.slice(0, 120)}`);
}
const st: any = buildStage(STAGE_32, 1, 'normal');
console.log('gen2 keys', Object.keys(st.gen2).join(','));
