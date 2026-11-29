// KIT-W3a box u: 3-1's dark on the REAL row (buildStage, the game's lay; R1's build): each roll's dark zones, the sections' y bands.
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { STAGE_31 } from '../../../../src/game/gen2/worlds/w3.ts';
if (readied !== STAGE_31) readyDraft(STAGE_31);
const rolls = (process.env.SEEDS ?? '1').split(',').map(Number);
for (const seed of rolls) for (const d of ['normal', 'easy'] as const) {
  const st: any = buildStage(STAGE_31, seed, d);
  const dark = (st.zones ?? []).filter((z: any) => z.kind === 'dark');
  console.log(`${d} ${seed}: zones ${dark.length}: ${dark.map((z: any) => JSON.stringify(Object.fromEntries(Object.entries(z).filter(([k]) => k !== 'lights'))) + ` lights ${(z.lights ?? []).length}`).join(' | ').slice(0, 900)}`);
  const ys = st.platforms.map((p: any) => p.y); console.log(`  platforms y ${Math.min(...ys)}-${Math.max(...ys)} n ${st.platforms.length}`);
  for (const q of st.gen2.sections ?? []) { const keys = Object.keys(q).join(','); console.log(`  sec ${q.template ?? q.id} node ${q.node ?? ''} job ${q.job ?? ''} ${JSON.stringify(q.box ?? q.bounds ?? '')} keys ${keys}`.slice(0, 300)); break; }
}
