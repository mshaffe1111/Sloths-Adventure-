// ENG-INTRO31-f (2): way C's cost. 3-1 draft raw rolls seeds A-B x both settings: rolls whose way-down trunks rose but NONE at the full
// rise (TOWER.rise), the shape ruling (d) refuses by name ('no full-rise lesson trunk'), named by seed; and every introduce/full-rise
// line from the built stage's towerMiss. Read-only. Run from the repo root of the tree judged:
//   npx tsx reference/qa-reports/ENG-INTRO31-f/fullCost31.ts <A> <B> [normal|easy] (run as probe/fullCost31.ts in the scratch worktree)
import '../../../src/game/headlessDom.ts';
import { readyDraft } from '../../../tools/engine/draft.ts';
import { generateAllLevels } from '../../../src/game/worldsData.ts';
import { buildGen2Stage } from '../../../src/game/gen2/pipeline.ts';
import { LISTED } from '../../../src/game/gen2/listed.ts';
import { TOWER } from '../../../src/game/gen2/tower.ts';
import type { Platform, Vine } from '../../../src/game/types.ts';

const DRAFT = '3-1', A = Number(process.argv[2] ?? 1), B = Number(process.argv[3] ?? 200);
readyDraft(DRAFT);
const cfg = generateAllLevels().find((c) => c.id === DRAFT && !c.secret)!;
const ONLY = process.argv[4];
for (const d of (['normal', 'easy'] as const).filter((x) => !ONLY || x === ONLY)) {
  const noFull: number[] = [], named: number[] = [], threw: number[] = [];
  let withRisen = 0, intro = 0, n = 0;
  for (let seed = A; seed <= B; seed++) {
    n++;
    let st: { platforms: Platform[]; vines: Vine[]; gen2: { errors?: string[]; towerMiss?: string[]; tower?: { intro?: { vine: number } } } };
    try { st = buildGen2Stage({ config: cfg, kit: LISTED[DRAFT].kit(), seed, difficulty: d }) as unknown as typeof st; } catch (e) { threw.push(seed); console.log(`${d} seed ${seed}: THREW ${String((e as Error).message).slice(0, 160)}`); continue; }
    const risen = st.vines.filter((v) => v.vineType === 'tree_climb' && v.risen).map((v) => v.risen as number);
    if (risen.length) withRisen++;
    if (st.gen2.tower?.intro) intro++;
    const shape = risen.length > 0 && !risen.some((r) => r >= TOWER.rise);
    if (shape) noFull.push(seed);
    const lines = [...(st.gen2.towerMiss ?? []), ...(st.gen2.errors ?? [])].filter((m) => /no full-rise lesson trunk/.test(m));
    if (lines.length) named.push(seed);
    if (shape || lines.length) console.log(`${d} seed ${seed}: risen ${risen.join(' ')}; intro ${st.gen2.tower?.intro?.vine ?? 'none'}; named ${lines.length ? lines[0].slice(0, 200) : 'NO'}`);
  }
  console.log(`TOTAL ${d} seeds ${A}-${B} (${n}): rolls with a risen trunk ${withRisen}; marking an introduce ${intro}; no full rise (ruling (d)'s shape) ${noFull.length} [${noFull.join(',')}]; refused by name 'no full-rise lesson trunk' ${named.length} [${named.join(',')}]; threw ${threw.length} [${threw.join(',')}]`);
}
