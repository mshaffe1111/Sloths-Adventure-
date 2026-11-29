// KIT-W3a box x: TRACE n9 (the lead's step 2). Asked 'Pb1<' is laid 'Pb<' on every roll. This reads, from the BUILT stage
// (level.md rule 27: buildStage, the game's lay), every section the pipeline laid on the asked 'Pb1<' node: its template, content and
// its double flags (teaches/uses/needs, the same three realisedCode reads at pipeline.ts:1113). If no section there touches the
// double, the node answers the ask's move '1' (askServes' move filter) and 'Pb<' is the engine's documented spelling of it
// (pipeline.ts:1114: no move digit on a bounce with no double). Usage: SEEDS=1,..,8 npx tsx <this>
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { LISTED } from '../../../../src/game/gen2/listed.ts';
import { STAGE_31 } from '../../../../src/game/gen2/worlds/w3.ts';
if (readied !== STAGE_31) readyDraft(STAGE_31);
const kit = LISTED[STAGE_31].kit();
const byId = new Map(kit.manifest.sections.map((t) => [t.id, t]));
const CODE = kit.manifest.graphs?.list?.[0]?.code ?? '';
const asked = CODE.split(' ').filter(Boolean);
const at = asked.findIndex((t) => t.startsWith('Pb1'));
const dbl = (t: any) => t.teaches === 'double' || (t.uses ?? []).includes('double') || (t.needs ?? []).includes('double');
let rolls = 0, single = 0, double = 0, other = 0;
for (const seed of (process.env.SEEDS ?? '1,2,3,4,5,6,7,8').split(',').map(Number)) for (const d of ['normal', 'easy'] as const) {
  rolls++;
  let st: any;
  try { st = buildStage(STAGE_31, seed, d); } catch (e) { other++; console.log(`N9 ${d} ${seed}: THREW ${(e as Error).message.slice(0, 160)}`); continue; }
  const node = st.gen2.graph.nodes[at];
  const laidTok = st.gen2.code?.[at];
  const secs = (st.gen2.sections as any[]).filter((q) => q.node === node.id).map((q) => byId.get(q.template)).filter(Boolean) as any[];
  const anyDbl = secs.some(dbl), allB = secs.length > 0 && secs[0].content === 'bounce';
  if (!allB) other++; else if (anyDbl) double++; else single++;
  console.log(`N9 ${d} ${seed}: node ${node.id} asked '${asked[at]}' (graph ask move ${node.asked?.move ?? '-'}) laid '${laidTok}'; sections ${secs.map((t) => `${t.id}[${t.content}${dbl(t) ? ',DOUBLE' : ''}]`).join(' ') || 'NONE'}`);
}
console.log(`N9 COUNTS: ${rolls} rolls; n${at} asked '${asked[at]}': ${single} laid a bounce with NO double (the ask's move 1 served), ${double} laid a double, ${other} other/threw`);
