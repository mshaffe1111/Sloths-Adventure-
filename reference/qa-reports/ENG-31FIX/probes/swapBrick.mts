// ENG-31FIX probe: 3-1's listed plans with one brick swapped for its twin (replayed, both settings): what the roll says when the twin is laid
//   npx tsx reference/qa-reports/ENG-31FIX/probes/swapBrick.mts <from-template> <to-template> <entries>
import '../../../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { buildGen2Stage } from '../../../../src/game/gen2/pipeline.ts';
import { listedStage, playFinish } from '../../../../src/game/gen2/listed.ts';
import { listJudge } from '../../../../tools/engine/listRules.ts';
import { kindOf, listedEntries } from '../../../../tools/engine/libstage.ts';
const [a, b, n] = [process.argv[2], process.argv[3], Number(process.argv[4] ?? 10)];
const id = '3-1', row = listedStage(id)!, cfg = generateAllLevels().find((l) => l.id === id)!;
const why: Record<string, number> = {};
let builds = 0, clean = 0;
for (const e of listedEntries(id, n)) {
  if (!e.replay.plan.some((p) => p.template === a)) continue;
  const replay = { ...e.replay, plan: e.replay.plan.map((p) => (p.template === a ? { ...p, template: b } : p)) };
  for (const d of ['normal', 'easy'] as const) {
    builds++;
    let errs: string[];
    try {
      const st: any = buildGen2Stage({ config: cfg, kit: row.kit(), seed: e.seed, difficulty: d, replay, also: listJudge(cfg, (s, q) => playFinish(row, s, q), undefined, row.kit) });
      const v = st.gen2.verdicts?.[d];
      errs = [...(v && !v.accepted ? v.failed.map((f: any) => `verdict ${f.name}: ${f.line}`) : []), ...(st.gen2.errors ?? [])];
    } catch (x) { errs = ['THROWN ' + String((x as Error).message)]; }
    if (!errs.length) clean++;
    for (const k of new Set(errs.map(kindOf))) why[k] = (why[k] ?? 0) + 1;
    if (errs.length && builds <= 6) console.log(`  entry ${e.i} seed ${e.seed} ${d}: ${errs.slice(0, 3).join(' | ').slice(0, 500)}`);
  }
}
console.log(`SWAP counts: ${a} -> ${b}: ${builds} replays (the list's first ${n} entries x both), clean ${clean}`);
for (const [k, c] of Object.entries(why).sort((x, y) => y[1] - x[1])) console.log(`    ${c} x ${k}`);
