// ENG-LINE31-a: 3-1 on this line's draft row (DRAFT_TABLE '3-1', kit 'w3'; libstage buildStage as r1n.mts reads it), each roll's
// platforms hashed and its errors printed, to compare two trees roll by roll. Usage: SEEDS=1,2,3 npx tsx <this>
import { createHash } from 'node:crypto';
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
if (readied !== '3-1') readyDraft('3-1');
const h = (x: unknown) => createHash('sha256').update(JSON.stringify(x) ?? 'undefined').digest('hex').slice(0, 12);
for (const seed of (process.env.SEEDS ?? '1,2,3').split(',').map(Number)) for (const d of ['normal', 'easy'] as const) {
  let st: any;
  try { st = buildStage('3-1', seed, d); } catch (e) { console.log(`3-1 ${d} ${seed}: THREW ${(e as Error).message.slice(0, 200)}`); continue; }
  console.log(`3-1 ${d} ${seed}: platforms ${st.platforms.length} #${h(st.platforms)} vines #${h(st.vines)} berries #${h(st.collectibles)} errors ${st.gen2.errors?.length ?? 0}${st.gen2.errors?.length ? ' ' + JSON.stringify(st.gen2.errors).slice(0, 300) : ''}`);
}
