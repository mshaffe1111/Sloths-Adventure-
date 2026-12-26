// ENG-SPIRE2 job 2 addition: on 4-9, both settings, every ring end endClosed calls closed, and whether the full-speed run-off there agrees
// (never leaves the ground). Then ringCatchFaults (which names any disagreement).  npx tsx reference/qa-reports/ENG-SPIRE2/tools/agree49.mts
import '../../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
import { ringEdges, flyOff, ringCatchFaults } from '../../../../src/game/spire/ringCatch.ts';
for (const s of ['normal', 'easy'] as const) {
  setDifficulty(s);
  const make = () => new RealPlay('4-9', 1);
  const S = make().e.currentStage.spire!;
  const edges = ringEdges(S, make().e.platforms);
  let closed = 0, agree = 0; const off: string[] = [];
  for (const e of edges) {
    const f = flyOff(make, e);
    if (!f.some((q) => q.closed)) continue;
    closed++;
    const run = f.find((q) => q.how === 'run')!;
    if (!run.left && !run.died) agree++; else off.push(`${e.side < 0 ? 'L' : 'R'}${Math.round(e.x)}/y${e.y}`);
  }
  const faults = ringCatchFaults(S, make);
  console.log(`4-9 ${s}: ${edges.length} edges; closed by a wall ${closed}; the run-off agrees ${agree}; disagrees ${off.length} ${off.join(' ')}; ringCatchFaults ${faults.length}${faults.length ? ': ' + faults.join(' | ') : ''}`);
  setDifficulty('normal');
}
