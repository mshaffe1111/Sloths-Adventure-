// KIT-W3a box aa: every hurt hollow on 3-1's real row, with its y, against each section's x and y span (a tower stacks storeys, so an x
// span alone holds other storeys' hollows). Usage: SEEDS=1 npx tsx <this>
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { STAGE_31 } from '../../../../src/game/gen2/worlds/w3.ts';
if (readied !== STAGE_31) readyDraft(STAGE_31);
for (const seed of (process.env.SEEDS ?? '1').split(',').map(Number)) for (const d of ['normal', 'easy'] as const) {
  const st: any = buildStage(STAGE_31, seed, d);
  const secs = st.gen2.sections as any[];
  console.log(`${d} ${seed}: sections ${secs.map((s) => `${s.template}[${Math.round(s.x0)},${Math.round(s.x1)}${s.y0 !== undefined ? ` y${Math.round(s.y0)},${Math.round(s.y1)}` : ''}]`).join(' ')}`);
  const legs = st.gen2.tower?.route?.legs ?? [];
  secs.forEach((s, i) => { const g = legs[i]; if (/thorn-gaps|shaft-drops/.test(s.template)) console.log(`  LEG ${i} ${s.template} entry ${g ? `${Math.round(g.entry.x)},${Math.round(g.entry.y)}` : '-'} exit ${g ? `${Math.round(g.exit.x)},${Math.round(g.exit.y)}` : '-'} legs ${legs.length} secs ${secs.length}`); });
  for (const h of (st.platforms as any[]).filter((p) => p.pit === 'hurt')) {
    const inX = secs.filter((s) => h.x >= s.x0 - 1 && h.x + h.width <= s.x1 + 1).map((s) => s.template);
    console.log(`  HURT x${Math.round(h.x)}+${Math.round(h.width)} y${Math.round(h.y)} ${h.floorArt} sec ${h.section ?? '?'} inX: ${inX.join(',')}; id ${h.id} h${h.height}`);
  }
}
