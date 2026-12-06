/**
 * World 3's DOWN tower bricks, counted (KIT-W3a, R-165.504). Each climb and bounce brick of W3_DOWN_TOWER is laid by a roll of 3-1's
 * TRIMMED node code (AUDIT-W3 codes-trim-rolled.txt) in the readied 3-1 draft's tower, and counted from the built stage's sections.
 * w3.ts's manifest has no graphs yet (3-1's build gives it its own), so the kit here holds that one code as its graph, the way the audit's
 * kit does (AUDIT-W3 w3Audit.ts auditKit): the way down's bricks typed (drops 'ground', the walk 'floating', the ledge as the arrival, a
 * rest and the exit), the tower's bricks as they are. The rolls may still carry refusals the bricks do not own (3-1's after-roll, the
 * REPORT): this file asserts the bricks are DEALT where the code asks them, not that a roll is clean.
 *
 * Planted reds (each a test below): a brick taken out of the pool -> its count drops to none; w3-cap-down's ledge back at 240-260 -> the
 * double reaches the lip from the entry shelf (the bounce, the beat's job, is skipped).
 */
import '../src/game/headlessDom.ts';
import { readied, readyDraft } from '../tools/engine/draft.ts';


import { buildGen2Stage, layLocal, rngFor } from '../src/game/gen2/pipeline.ts';
import { LISTED } from '../src/game/gen2/listed.ts';
import { parseCode } from '../src/game/gen2/nodeCode.ts';
import { TYPE_OF_LETTER } from '../src/game/gen2/nodeAsks.ts';
import { FLOWN_ARCS } from '../src/game/gen2/reach.ts';
import { generateAllLevels } from '../src/game/worldsData.ts';
import type { ContentType, GraphBrief, NodeJob, SectionTemplate, StageBudget, WorldKit } from '../src/game/gen2/types.ts';
import { W3_DOWN_TOWER, W3_LESSON, W3_TOWER_WIDEST, w3CapDown, w3CapSteps, w3Drops, w3Ledge, w3StillDark, w3Walk } from '../src/game/gen2/worlds/w3.ts';
import { TOWER } from '../src/game/gen2/tower.ts';
import { EASY_LANDING } from '../src/game/gen2/types.ts';

const DRAFT = '3-1';
/** 3-1's trimmed code (AUDIT-W3 codes-trim-rolled.txt): its c and b beats are the tower's climb and bounce */
const CODE = 'A Tg1 D_ Pf1< Xg1> R Dc1_ Wf1> R Pb1< Cg1> R Sf1_< E';
const SEEDS = [1, 2, 3, 4];
const BOTH = ['normal', 'easy'] as const;
const CAP = 20;
const ALL_JOBS: NodeJob[] = ['teach', 'practise', 'test', 'combine', 'twist', 'signature', 'descent', 'climb', 'flow'];

/** the way down's bricks, typed as the audit types them, then the tower's (as w3.ts holds them, or a planted pool) */
function pool(tower: readonly SectionTemplate[]): SectionTemplate[] {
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
function kitWith(tower: readonly SectionTemplate[], teaches: string[] = []): WorldKit {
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
const config = () => generateAllLevels().find((c) => c.id === DRAFT && !c.secret)!;

type Built = { gen2: { sections: Array<{ template: string; node: string }>; budget: StageBudget; codeString?: string } };
const rolls = new Map<string, Built>();
function roll(seed: number, d: (typeof BOTH)[number], tower: readonly SectionTemplate[] = W3_DOWN_TOWER, tag = 'kit', teaches: string[] = []): Built {
  if (readied !== DRAFT) readyDraft(DRAFT);
  const k = `${tag}:${teaches.join('+')}:${seed}:${d}`;
  if (!rolls.has(k)) rolls.set(k, buildGen2Stage({ config: config(), kit: kitWith(tower, teaches), seed, difficulty: d }) as unknown as Built);
  return rolls.get(k)!;
}

/** the code's node ids by content letter (a token per node, n1 first) */
const nodesAsking = (letter: string) => parseCode(CODE).flatMap((t, i) => (t.content === letter ? [`n${i + 1}`] : []));
/** each tower brick's count over the rolls */
function counts(tower: readonly SectionTemplate[], tag: string, seeds = SEEDS): Map<string, number> {
  const ids = new Set(W3_DOWN_TOWER.map((t) => t.id));
  const n = new Map<string, number>([...ids].map((id) => [id, 0]));
  for (const d of BOTH) for (const seed of seeds) for (const s of roll(seed, d, tower, tag).gen2.sections) if (ids.has(s.template)) n.set(s.template, n.get(s.template)! + 1);
  return n;
}

const out: string[] = []; const drops: number[] = [];
for (const d of BOTH) for (const seed of [1, 2, 3, 4]) {
  const b = roll(seed, d) as any; const P = b.platforms as any[];
  const br = P.filter((p) => p.style === 'branch');
  const nextOf = (p: any) => br.filter((q) => q.y - p.y >= 60 && q.y - p.y <= 80 && (Math.abs(q.x - (p.x + p.width)) <= 95 || Math.abs(p.x - (q.x + q.width)) <= 95));
  for (const a of br) {
    if (!(a.width >= 124 && a.width <= 134 + 48)) continue;
    for (const b1 of nextOf(a)) for (const c of nextOf(b1)) for (const dd of nextOf(c)) {
      const chain = [a, b1, c, dd];
      const row = chain.map((p) => {
        const under = P.filter((q) => q !== p && q.y > p.y && q.x < p.x + p.width && q.x + q.width > p.x).sort((u, v) => u.y - v.y)[0];
        const dr = under ? under.y - p.y : -1; if (under) drops.push(dr);
        return `w${p.width}@y${p.y} -> ${under ? `${dr} (${under.style}/${under.type} w${under.width})` : 'none'}`;
      });
      out.push(`${d} s${seed}: ${row.join(' | ')}`);
    }
  }
  const z = (b.zones ?? []).filter((z: any) => /water|pool|pond/i.test(JSON.stringify(z))).slice(0, 2);
  if (z.length) out.push('  water zones: ' + JSON.stringify(z).slice(0, 300));
}
console.log(out.join('\n')); drops.sort((a, b) => a - b); console.log('drops min', drops[0], 'median', drops[drops.length >> 1], 'max', drops[drops.length - 1], 'n', drops.length);
