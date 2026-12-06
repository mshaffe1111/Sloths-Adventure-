// ENG-31FIX probe (needs the TEMP __pickTrace hook in pipeline.ts choose(); not on the line): a listed stage's raw rolls of its list's
// first seeds (Normal), every pick at a rated node: per brick, how often it was a candidate, drawn by the bag, picked, and how it lost
//   npx tsx reference/qa-reports/ENG-31FIX/probes/pickTrace.mts <stage> <seeds> [brick-regex]
import '../../../../src/game/headlessDom.ts';
import { buildStage, listedEntries } from '../../../../tools/engine/libstage.ts';
const [stage, n, re] = [process.argv[2], Number(process.argv[3] ?? 8), process.argv[4] ? new RegExp(process.argv[4]) : undefined];
type Row = { cand: number; drawn: number; picked: number; lostFar: number; lostTie: number; lostCool: number; notDrawn: number; nodes: Set<string> };
const by = new Map<string, Row>();
const row = (id: string) => by.get(id) ?? by.set(id, { cand: 0, drawn: 0, picked: 0, lostFar: 0, lostTie: 0, lostCool: 0, notDrawn: 0, nodes: new Set() }).get(id)!;
let picks = 0, builds = 0;
for (const e of listedEntries(stage, n)) {
  const T: any[] = ((globalThis as any).__pickTrace = []);
  try { buildStage(stage, e.seed, 'normal'); builds++; } catch { /* a thrown roll still traced its picks */ }
  for (const q of T) {
    if (q.want === undefined) continue;
    picks++;
    const diff = new Map<string, number>(q.cands.map((c: string) => [c.split(':')[0], Number(c.split(':')[1])]));
    const far = (id: string) => Math.abs(diff.get(id)! / 10 - q.want);
    for (const id of diff.keys()) {
      const r = row(id);
      r.cand++; r.nodes.add(`${q.node}:${q.job}`);
      if (!q.pool.includes(id)) { r.notDrawn++; continue; }
      r.drawn++;
      if (q.pick === id) { r.picked++; continue; }
      if (!q.dials) continue;
      if (far(q.pick) < far(id) - 1e-9) r.lostFar++; else if (Math.abs(far(q.pick) - far(id)) <= 1e-9) r.lostTie++; else r.lostCool++;
    }
    if (re && q.cands.some((c: string) => re.test(c)) ) console.log('   ', `seed ${e.seed}`, JSON.stringify(q));
  }
}
console.log(`PICKS ${stage}: ${builds} raw Normal rolls of the list's first ${n} seeds, ${picks} picks`);
for (const [id, r] of [...by].sort((a, b) => a[1].picked / a[1].cand - b[1].picked / b[1].cand)) console.log(`  ${id}: candidate ${r.cand}, drawn ${r.drawn}, PICKED ${r.picked}; lost to a nearer difficulty ${r.lostFar}, to a tie ${r.lostTie}, other ${r.lostCool}; not drawn ${r.notDrawn}; at ${[...r.nodes].slice(0, 6).join(' ')}`);
