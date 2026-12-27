/** The rolls both parts of World 3's down tower tests read (w3Tower.test.ts, w3TowerDark.test.ts): 3-1's trimmed code in the readied kit, built once a file. Moved here whole, not a word changed (REL-52, 12-24). */
import { buildGen2Stage } from '../pipeline.ts';
import { LISTED } from '../listed.ts';
import { parseCode } from '../nodeCode.ts';
import { TYPE_OF_LETTER } from '../nodeAsks.ts';
import { generateAllLevels } from '../../worldsData.ts';
import type { ContentType, GraphBrief, NodeJob, SectionTemplate, StageBudget, WorldKit } from '../types.ts';
import { W3_DOWN_TOWER, w3Drops, w3Ledge, w3Walk } from './w3.ts';

export const DRAFT = '3-1';
/** 3-1's trimmed code (AUDIT-W3 codes-trim-rolled.txt): its c and b beats are the tower's climb and bounce */
export const CODE = 'A Tg1 D_ Pf1< Xg1> R Dc1_ Wf1> R Pb1< Cg1> R Sf1_< E';
export const SEEDS = [1, 2, 3, 4];
export const BOTH = ['normal', 'easy'] as const;
export const CAP = 20;
export const ALL_JOBS: NodeJob[] = ['teach', 'practise', 'test', 'combine', 'twist', 'signature', 'descent', 'climb', 'flow'];

/** the way down's bricks, typed as the audit types them, then the tower's (as w3.ts holds them, or a planted pool) */
export function pool(tower: readonly SectionTemplate[]): SectionTemplate[] {
  return [
    { ...w3Ledge, id: 'w3t-arrive', jobs: ['arrive'], content: 'structural', phases: ['start'] },
    { ...w3Ledge, id: 'w3t-rest', jobs: ['rest'], content: 'structural', phases: ['rest'], maxPerStage: CAP },
    { ...w3Ledge, id: 'w3t-exit', jobs: ['exit'], content: 'structural', phases: ['goal'] },
    { ...w3Drops, id: 'w3t-drops', jobs: ALL_JOBS, content: 'ground', maxPerStage: CAP },
    { ...w3Walk, id: 'w3t-walk', jobs: ALL_JOBS, content: 'floating', maxPerStage: CAP },
    ...tower,
  ];
}

/** the readied draft's kit with 3-1's trimmed code as its one graph (the brief dealt exactly from the code's content letters) */
export function kitWith(tower: readonly SectionTemplate[], teaches: string[] = []): WorldKit {
  const k = LISTED[DRAFT].kit();
  const deal: Partial<Record<ContentType, number>> = {};
  for (const t of parseCode(CODE)) {
    const ty = t.content ? TYPE_OF_LETTER[t.content] : undefined;
    if (ty) deal[ty] = (deal[ty] ?? 0) + 1;
  }
  const brief = { ends: 'quiet', trend: 'level', branching: 'none', teaches, deal, dealExact: true } as GraphBrief;
  const archetype = ((config() as unknown as { objective?: { type?: string } }).objective?.type ?? 'sprint') as never;
  return { ...k, manifest: { ...k.manifest, sections: pool(tower), required: {}, graphs: { list: [{ id: `w3t-${DRAFT}`, archetype, code: CODE }], briefs: { [DRAFT]: brief }, maxPerStage: CAP } } } as WorldKit;
}
export const config = () => generateAllLevels().find((c) => c.id === DRAFT && !c.secret)!;

export type Built = { gen2: { sections: Array<{ template: string; node: string }>; budget: StageBudget; codeString?: string } };
export const rolls = new Map<string, Built>();
export function roll(seed: number, d: (typeof BOTH)[number], tower: readonly SectionTemplate[] = W3_DOWN_TOWER, tag = 'kit', teaches: string[] = []): Built {
  const k = `${tag}:${teaches.join('+')}:${seed}:${d}`;
  if (!rolls.has(k)) rolls.set(k, buildGen2Stage({ config: config(), kit: kitWith(tower, teaches), seed, difficulty: d }) as unknown as Built);
  return rolls.get(k)!;
}

/** the code's node ids by content letter (a token per node, n1 first) */
export const nodesAsking = (letter: string) => parseCode(CODE).flatMap((t, i) => (t.content === letter ? [`n${i + 1}`] : []));
/** each tower brick's count over the rolls */
export function counts(tower: readonly SectionTemplate[], tag: string, seeds = SEEDS): Map<string, number> {
  const ids = new Set(W3_DOWN_TOWER.map((t) => t.id));
  const n = new Map<string, number>([...ids].map((id) => [id, 0]));
  for (const d of BOTH) for (const seed of seeds) for (const s of roll(seed, d, tower, tag).gen2.sections) if (ids.has(s.template)) n.set(s.template, n.get(s.template)! + 1);
  return n;
}
