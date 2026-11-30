// KIT-W3b box 7: 3-2's REAL row (buildStage under GEN2_DRAFT=3-2), per roll: each section's template, node job and x span, every
// enemy's x/y with the floor it stands on, every lit patch (gen2 roots), every tip fill. Usage: SEEDS=1,2 npx tsx <this>
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { STAGE_32 } from '../../../../src/game/gen2/worlds/w3.ts';
if (readied !== STAGE_32) readyDraft(STAGE_32);
for (const seed of (process.env.SEEDS ?? '1').split(',').map(Number)) for (const d of ['normal', 'easy'] as const) {
  const st: any = buildStage(STAGE_32, seed, d);
  const nodes = st.gen2.graph.nodes as any[];
  console.log(`== ${d} ${seed}: ${st.gen2.codeString}`);
  for (const s of st.gen2.sections as any[]) {
    const n = nodes.find((q) => q.id === s.node);
    const xs = (st.platforms as any[]).filter((p) => p.section === s.uid || (s.x0 !== undefined && p.x >= s.x0 && p.x < s.x1));
    console.log(`  ${s.uid} ${s.template} node ${s.node} job ${n?.job} x ${Math.round(s.x0 ?? s.entry?.x ?? 0)}..${Math.round(s.x1 ?? s.exit?.x ?? 0)} entry ${JSON.stringify(s.entry)} exit ${JSON.stringify(s.exit)}`);
  }
  for (const e of st.enemies ?? []) console.log(`  enemy ${e.type ?? e.kind} x ${Math.round(e.x)} y ${Math.round(e.y)} patrol ${JSON.stringify(e.patrol ?? [e.minX, e.maxX])}`);
  for (const f of st.gen2.fills as any[]) if (f.role === 'tip' || f.role === 'enemy') console.log(`  fill ${f.role} ${f.what} ${f.section} x ${Math.round(f.x)} y ${Math.round(f.y)}${f.unsaid ? ' UNSAID' : ''}`);
  const keys = Object.keys(st.gen2).join(',');
  console.log(`  gen2 keys: ${keys}`);
  if (st.gen2.roots) console.log(`  roots: ${JSON.stringify(st.gen2.roots).slice(0, 600)}`);
}
