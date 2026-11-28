// KIT-W3b box 4: 3-2's real row, one roll's plan (node, template, x span, modelled seconds) and the stage's width, to place a refusal's x
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { STAGE_32 } from '../../../../src/game/gen2/worlds/w3.ts';
if (readied !== STAGE_32) readyDraft(STAGE_32);
const seed = Number(process.env.SEED ?? 1), d = (process.env.D ?? 'normal') as 'normal' | 'easy';
const st: any = buildStage(STAGE_32, seed, d);
const nodes = new Map((st.gen2.graph.nodes as any[]).map((n) => [n.id, n]));
let t = 0;
for (const p of st.gen2.plan as any[]) { t += p.seconds ?? 0; console.log(`${p.node} ${(nodes.get(p.node) as any)?.job ?? '-'} ${p.template} x ${Math.round(p.x0 ?? p.x ?? -1)}..${Math.round(p.x1 ?? -1)} ${(p.seconds ?? 0).toFixed(1)} s (cum ${t.toFixed(1)})`); }
console.log(`stage width ${st.width ?? st.config?.width}; plan keys ${Object.keys((st.gen2.plan as any[])[0] ?? {}).join(',')}`);
