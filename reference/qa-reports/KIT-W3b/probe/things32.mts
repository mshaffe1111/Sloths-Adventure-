// KIT-W3b box 7: on 3-2's real row, each teach line's THING read from the built stage (level.md rule 27): the roots (st.ropes look 'root')
// with their x span and patches, each ocelot's floor, and the spawn. Usage: SEEDS=1 npx tsx <this>
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { STAGE_32 } from '../../../../src/game/gen2/worlds/w3.ts';
if (readied !== STAGE_32) readyDraft(STAGE_32);
for (const seed of (process.env.SEEDS ?? '1').split(',').map(Number)) for (const d of ['normal', 'easy'] as const) {
  const st: any = buildStage(STAGE_32, seed, d);
  console.log(`== ${d} ${seed} spawn ${st.spawnX},${st.spawnY} ropes ${(st.ropes ?? []).length} keys ${Object.keys(st.ropes?.[0] ?? {}).join(',')}`);
  for (const r of st.ropes ?? []) console.log(`  rope ${r.look} ${JSON.stringify(r).slice(0, 300)}`);
  const z = Object.keys(st).filter((k) => /zone|glow|lit|dark|patch/i.test(k));
  console.log(`  stage keys like zone/glow: ${z.join(',')}`);
  for (const k of z) console.log(`  ${k}: ${JSON.stringify(st[k]).slice(0, 500)}`);
}
