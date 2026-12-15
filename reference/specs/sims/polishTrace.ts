// ENG-ROUTE job 2 probe (a designer sim): every roll the list's own search judges for 1-1 seed 33825 (both settings), with the judge's
// lines, on THIS tree's route; each judged roll dumped so another tree can read it.   npx tsx polishTrace.ts <dumpDir>
import '../../../src/game/headlessDom.ts';
import fs from 'node:fs';
import { buildGen2Stage } from '../../../src/game/gen2/pipeline.ts';
import { listedStage, playFinish } from '../../../src/game/gen2/listed.ts';
import { generateAllLevels } from '../../../src/game/worldsData.ts';
import { listJudge } from '../../../tools/engine/listRules.ts';
const dump = process.argv[2];
fs.mkdirSync(dump, { recursive: true });
const cfg = generateAllLevels().find((l) => l.id === '1-1')!;
const played = (st: any, d: 'normal' | 'easy') => playFinish(listedStage('1-1')!, st, d);
const inner = listJudge(cfg, played);
let n = 0;
for (const d of ['easy', 'normal'] as const) {
  const also = (st: any, diff: any) => {
    const r = inner(st, diff);
    n++;
    console.log(`${d} search, judged #${n}: roll ${st.gen2?.seed} (${diff}): ${r.length ? r.map((l: any) => l.line + (l.slot !== undefined ? ` [slot ${l.slot}]` : '')).join('; ') : 'passes'}`);
    try { fs.writeFileSync(`${dump}/${d}-${n}-${st.gen2?.seed}-${diff}.json`, JSON.stringify(st)); } catch {}
    return r;
  };
  const out = buildGen2Stage({ config: cfg, kit: listedStage('1-1')!.kit(), seed: 33825, difficulty: d, also });
  console.log(`${d} search lays ${out.gen2.seed}`);
}
