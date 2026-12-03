// KIT-W3a box q: the puff shelf's TOY on the real pipeline (buildGen2Stage, the readied 3-1 draft, 3-1's REAL kit kitLib31 and its pool)
// with a toy code that asks only the twist's '#dark@puff' beat. Prints, per roll: the twist node's sections, every gen2 error and
// levelCheck error (ALL, no slice), the spore zones and the dark lights with a clock. PLANT=1 drops W3_31_PUFF from the pool.
// Usage: CODE='A Tg1:#soft Wf1>:#dark@puff R E' SEEDS=1,2 [PLANT=1] npx tsx <this>
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { validateStage } from '../../../../src/game/levelCheck.ts';
import { buildGen2Stage } from '../../../../src/game/gen2/pipeline.ts';
import { LISTED } from '../../../../src/game/gen2/listed.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { STAGE_31 } from '../../../../src/game/gen2/worlds/w3.ts';
import { W3_31_PUFF } from '../../../../src/game/gen2/worlds/w3Puff31.ts';
import { parseCode } from '../../../../src/game/gen2/nodeCode.ts';
import { TYPE_OF_LETTER } from '../../../../src/game/gen2/nodeAsks.ts';
if (readied !== STAGE_31) readyDraft(STAGE_31);
const CODE = process.env.CODE ?? 'A Tg1:#soft Xf1> R Wf1>:#dark@puff R Sf1_< E';
const k = LISTED[STAGE_31].kit();
const G = k.manifest.graphs!;
// (the toy's deal read from its own code, as BRIEF_31's is from ARC_31: the brief otherwise 3-1's)
const deal: Record<string, number> = {};
for (const t of parseCode(CODE)) { const ty = t.content ? TYPE_OF_LETTER[t.content] : undefined; if (ty) deal[ty] = (deal[ty] ?? 0) + 1; }
const brief = { ...G.briefs[STAGE_31], deal };
const drop = new Set(process.env.PLANT ? W3_31_PUFF.map((t) => t.id) : []);
const kit = { ...k, manifest: { ...k.manifest, sections: k.manifest.sections.filter((t) => !drop.has(t.id)), graphs: { ...G, list: [{ ...G.list[0], code: CODE }], briefs: { [STAGE_31]: brief } } } };
const config = generateAllLevels().find((c) => c.id === STAGE_31 && !c.secret)!;
console.log(`puff toy: code '${CODE}' plant ${process.env.PLANT ? 'ON (W3_31_PUFF dropped)' : 'off'}; pool ${kit.manifest.sections.length}`);
for (const seed of (process.env.SEEDS ?? '1,2').split(',').map(Number)) for (const d of ['normal', 'easy'] as const) {
  let st: any;
  try { st = buildGen2Stage({ config, kit: kit as never, seed, difficulty: d }); } catch (e) { console.log(`${d} ${seed}: THREW ${(e as Error).message}`); continue; }
  const errs: string[] = [...(st.gen2.errors ?? [])];
  for (const e of validateStage(st).errors) errs.push(`levelCheck: ${e}`);
  const secs = st.gen2.sections.map((s: any) => `${s.node}:${s.template}`).join(' ');
  const spores = (st.zones ?? []).filter((z: any) => z.kind === 'spore').map((z: any) => `${z.x0}-${z.x1}@${z.baseY} off ${z.offset} emit ${z.emit}`);
  const clocked = (st.zones ?? []).filter((z: any) => z.kind === 'dark').flatMap((z: any) => (z.lights ?? []).filter((l: any) => l.clock)).map((l: any) => `(${Math.round(l.x)},${Math.round(l.y)})`);
  console.log(`${d} ${seed}: laid ${st.gen2.codeString}\n  sections ${secs}\n  spores ${spores.join(' | ') || 'NONE'}\n  clocked lights ${clocked.join(' ') || 'NONE'}\n  errors ${errs.length}${errs.length ? '\n    ' + errs.join('\n    ') : ''}`);
}
