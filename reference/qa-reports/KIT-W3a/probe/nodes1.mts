// KIT-W3a box ah: one roll's node ids/jobs/codes and the section laid on each (seed 1 normal), to find 3-1's S brick
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { STAGE_31 } from '../../../../src/game/gen2/worlds/w3.ts';
if (readied !== STAGE_31) readyDraft(STAGE_31);
const st: any = buildStage(STAGE_31, 1, 'normal');
console.log(st.gen2.codeString);
console.log((st.gen2.graph.nodes as any[]).map((n) => `${n.id}:${n.job}:${n.code ?? ''}`).join(' '));
console.log((st.gen2.sections as any[]).map((s) => `${s.node}=${s.template}`).join(' '));
