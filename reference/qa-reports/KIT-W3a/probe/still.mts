// KIT-W3a box 8: the stillness brick as LAID (3-1's trimmed code, the brief teaching `still`): its pieces, the dark verdicts
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildGen2Stage } from '../../../../src/game/gen2/pipeline.ts';
import { LISTED } from '../../../../src/game/gen2/listed.ts';
import { parseCode } from '../../../../src/game/gen2/nodeCode.ts';
import { TYPE_OF_LETTER } from '../../../../src/game/gen2/nodeAsks.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { darkGaps, darkFlags } from '../../../../src/game/gen2/dark.ts';
import { W3_DOWN_TOWER, w3Drops, w3Ledge, w3Walk } from '../../../../src/game/gen2/worlds/w3.ts';
const DRAFT = '3-1', CODE = 'A Tg1 D_ Pf1< Xg1> R Dc1_ Wf1> R Pb1< Cg1> R Sf1_< E', CAP = 20;
const ALL = ['teach', 'practise', 'test', 'combine', 'twist', 'signature', 'descent', 'climb', 'flow'];
if (readied !== DRAFT) readyDraft(DRAFT);
const k = LISTED[DRAFT].kit();
const deal: Record<string, number> = {};
for (const t of parseCode(CODE)) { const ty = t.content ? TYPE_OF_LETTER[t.content] : undefined; if (ty) deal[ty] = (deal[ty] ?? 0) + 1; }
const sections = [
  { ...w3Ledge, id: 'w3t-arrive', jobs: ['arrive'], content: 'structural', phases: ['start'] },
  { ...w3Ledge, id: 'w3t-rest', jobs: ['rest'], content: 'structural', phases: ['rest'], maxPerStage: CAP },
  { ...w3Ledge, id: 'w3t-exit', jobs: ['exit'], content: 'structural', phases: ['goal'] },
  { ...w3Drops, id: 'w3t-drops', jobs: ALL, content: 'ground', maxPerStage: CAP },
  { ...w3Walk, id: 'w3t-walk', jobs: ALL, content: 'floating', maxPerStage: CAP },
  ...W3_DOWN_TOWER,
];
const config = generateAllLevels().find((c) => c.id === DRAFT && !c.secret)!;
const archetype = ((config as unknown as { objective?: { type?: string } }).objective?.type ?? 'sprint');
const kit = { ...k, manifest: { ...k.manifest, sections, required: {}, graphs: { list: [{ id: 'w3t-3-1', archetype, code: CODE }], briefs: { [DRAFT]: { ends: 'quiet', trend: 'level', branching: 'none', teaches: ['still'], deal, dealExact: true } }, maxPerStage: CAP } } };
for (const seed of [1, 2]) for (const d of ['normal', 'easy'] as const) {
  const st = buildGen2Stage({ config, kit: kit as never, seed, difficulty: d }) as any;
  const sec = st.gen2.sections.find((s: any) => s.template === 'w3-still-dark');
  console.log(`${d} ${seed}: code ${st.gen2.codeString?.split(/\s+/).slice(0, 3).join(' ')}; brick ${JSON.stringify(sec ? { node: sec.node, x: sec.x, y: sec.y, w: sec.w } : null)}`);
  console.log(`  darkGaps ${JSON.stringify(darkGaps(st, d))} darkFlags ${JSON.stringify(darkFlags(st))}; dark zones ${(st.zones ?? []).filter((z: any) => /dark|glow/.test(z.type ?? z.kind ?? '')).length}`);
}
