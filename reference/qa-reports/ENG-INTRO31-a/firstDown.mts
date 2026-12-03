// ENG-INTRO31-a: the first closed floor (the finish probe's climbDown line) and the first turns, per listed 3-1 seed, both settings.
//   npx tsx tools/intro/firstDown.mts <seed...>
import '../../src/game/headlessDom.ts';
import { finishVerdict, finishProbe } from '../engine/finishProbe.ts';
import { listJudge } from '../engine/listRules.ts';
import { buildGen2Stage, keptFoes } from '../../src/game/gen2/pipeline.ts';
import { listedStage, playFinish } from '../../src/game/gen2/listed.ts';
import { QUIET_MAX } from '../../src/game/gen2/seedList.ts';
import { levelConfig } from '../../src/game/realPlay.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
const ID = '3-1', row = listedStage(ID)!, cfg = generateAllLevels().find((l) => l.id === ID)!;
for (const seed of process.argv.slice(2).map(Number)) {
  const also = listJudge(cfg, (st, d) => playFinish(row, st, d), QUIET_MAX, row.kit);
  const n = buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: 'normal', also });
  const rep = { seed: n.gen2.seed, rerolls: n.gen2.rerolls, plan: n.gen2.plan, foes: [...keptFoes(n)] };
  console.log(`seed ${seed}: plan ${JSON.stringify(n.gen2.plan?.map((s: { id?: string; t?: string }) => s.id ?? s.t ?? s)).slice(0, 400)}`);
  for (const d of ['normal', 'easy'] as const) {
    const t0 = Date.now();
    const v = finishVerdict(levelConfig(ID), rep, d);
    const down = finishProbe(levelConfig(ID), rep, d, { climbDown: true });
    const downs = down.way.filter((w) => w.move.startsWith('CLIMB DOWN')).map((w) => `x ${Math.round(w.trunk!.x)} ${Math.round(w.trunk!.topY)}-${Math.round(w.trunk!.bottomY)}`);
    console.log(`  ${d}: refuse ${JSON.stringify(v.refuse)}; ${v.climbDown ?? '(taught moves finish)'}; climb-downs on the way ${downs.length}: ${downs.join(' | ')} (${Math.round((Date.now() - t0) / 1000)} s)`);
  }
}
console.log('EXIT 0');
