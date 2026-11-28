// KIT-W3a box t: each node's slot count (count) and share on the REAL row (libstage buildStage('3-1')), with the budget's seconds target
// (stageTime.ts targetSeconds, the one length pipeline.ts:742 reads). Usage: SEEDS=1,2 npx tsx <this>
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { STAGE_31 } from '../../../../src/game/gen2/worlds/w3.ts';
import { targetSeconds } from '../../../../src/game/stageTime.ts';
if (readied !== STAGE_31) readyDraft(STAGE_31);
console.log(`target seconds (3-1 sprint): ${targetSeconds(3, 1, 'sprint')}; chunks = max(nodes, round(target / 60))`);
for (const seed of (process.env.SEEDS ?? '1,2').split(',').map(Number)) for (const d of ['normal', 'easy'] as const) {
  let st: any;
  try { st = buildStage(STAGE_31, seed, d); } catch (e) { console.log(`SLOTS ${d} ${seed}: THREW ${(e as Error).message.slice(0, 200)}`); continue; }
  const ns = st.gen2.graph.nodes as Array<{ id: string; job?: string; role?: string; share?: number; count?: number; content?: string }>;
  const secs = st.gen2.sections as Array<{ node: string; template: string }>;
  console.log(`SLOTS ${d} ${seed}: ${ns.map((n) => `${n.id}:${n.job ?? n.role}${n.content ? '/' + n.content[0] : ''} c${n.count ?? '-'} s${n.share !== undefined ? n.share.toFixed(3) : '-'} laid${secs.filter((s) => s.node === n.id).length}`).join(' | ')}`);
  const grows = (st.gen2.repairs ?? []).filter((r: any) => r.kind === 'length');
  console.log(`CLOCK ${d} ${seed}: modelled ${JSON.stringify(st.gen2.modelled)}; length repairs ${grows.length}: ${grows.slice(0, 3).map((r: any) => r.note).join(' | ')}`);
}
