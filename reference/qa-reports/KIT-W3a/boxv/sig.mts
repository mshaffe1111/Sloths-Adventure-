// KIT-W3a box v: the SIGNATURE node per roll on the REAL row (libstage buildStage('3-1')): its asked count, what it LAID (each brick),
// any brick laid twice, and its 'pool short' lines. Usage: SEEDS=1,..,8 npx tsx <this>
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { STAGE_31 } from '../../../../src/game/gen2/worlds/w3.ts';
if (readied !== STAGE_31) readyDraft(STAGE_31);
import { LISTED } from '../../../../src/game/gen2/listed.ts';
// PLANT=1: box v's three dropped from 3-1's kit (the plant: remove the job -> 'pool short' red)
if (process.env.PLANT) { const L = LISTED[STAGE_31] as any, kit0 = L.kit; const drop = new Set(['w3-31-sig-fungus-steps', 'w3-31-sig-root-gap', 'w3-31-sig-spray-drop']);
  L.kit = () => { const k = kit0(); return { ...k, manifest: { ...k.manifest, sections: k.manifest.sections.filter((t: any) => !drop.has(t.id)) } }; }; console.log('PLANT: box v three dropped'); }
let rolls = 0, shortRolls = 0, shortLines = 0, twice = 0;
const used = new Map<string, number>();
for (const seed of (process.env.SEEDS ?? '1,2,3,4,5,6,7,8').split(',').map(Number)) for (const d of ['normal', 'easy'] as const) {
  rolls++;
  let st: any;
  try { st = buildStage(STAGE_31, seed, d); } catch (e) { console.log(`SIG ${d} ${seed}: THREW ${(e as Error).message.slice(0, 200)}`); continue; }
  const ns = st.gen2.graph.nodes as Array<{ id: string; job?: string; count?: number }>;
  const S = ns.find((n) => n.job === 'signature');
  const at = (st.gen2.sections as Array<{ node: string; template: string }>).filter((s) => s.node === S?.id).map((s) => s.template);
  const short = (st.gen2.errors ?? []).filter((e: string) => /pool short/.test(e) && /signature/.test(e));
  const dup = at.filter((t, i) => at.indexOf(t) !== i);
  for (const t of at) used.set(t, (used.get(t) ?? 0) + 1);
  if (short.length) shortRolls++;
  shortLines += short.length; twice += dup.length;
  console.log(`SIG ${d} ${seed}: ${S?.id} count ${S?.count ?? '-'} laid ${at.length} [${at.join(', ')}]${dup.length ? ' TWICE ' + dup.join(',') : ''}; S pool short ${short.length}${short.length ? ': ' + short[0].slice(0, 200) : ''}; secs ${JSON.stringify(st.gen2.modelled ?? null).slice(0, 120)}`);
}
console.log(`SIG COUNTS: ${rolls} rolls: S pool short on ${shortRolls} rolls (${shortLines} lines); a brick laid twice in S: ${twice}`);
console.log(`SIG BRICKS (laid in S, of ${rolls} rolls): ${[...used].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(' | ')}`);
