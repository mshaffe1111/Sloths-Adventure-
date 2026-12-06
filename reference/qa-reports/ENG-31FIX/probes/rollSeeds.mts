// ENG-31FIX probe: 3-1 raw seeds, both settings, as the list search judges them: kept, or each refusing line
//   npx tsx reference/qa-reports/ENG-31FIX/probes/rollSeeds.mts <seed> [<seed> ...]
import '../../../../src/game/headlessDom.ts';
import { rollSeed } from '../../../../tools/engine/libstage.ts';
let kept = 0;
const seeds = process.argv.slice(2).map(Number);
for (const seed of seeds) {
  const rows = rollSeed('3-1', seed);
  const ok = rows.every((r) => r.clean && !r.list);
  if (ok) kept++;
  console.log(`seed ${seed}: ${ok ? 'KEPT' : 'refused'} ${rows.map((r) => `[${r.d}: ${r.thrown ? 'THROWN ' + r.thrown.slice(0, 160) : r.errors.length ? r.errors.slice(0, 2).join(' | ').slice(0, 260) : 'clean'}${r.list ? ` | list ${r.list.by}: ${String(r.list.lines[0]).slice(0, 220)}` : ''}]`).join(' ')}`);
}
console.log(`ROLLSEEDS counts: ${seeds.length} seeds, ${kept} kept by the list's rule`);
