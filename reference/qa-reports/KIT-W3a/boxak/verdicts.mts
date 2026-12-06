import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { finishVerdict, viewWidths } from '/home/user/Sloths-Adventure-/tools/engine/finishProbe.ts';
import { listJudge } from '/home/user/Sloths-Adventure-/tools/engine/listRules.ts';
import { buildGen2Stage, keptFoes } from '/home/user/Sloths-Adventure-/src/game/gen2/pipeline.ts';
import { listedStage, playFinish } from '/home/user/Sloths-Adventure-/src/game/gen2/listed.ts';
import { QUIET_MAX } from '/home/user/Sloths-Adventure-/src/game/gen2/seedList.ts';
import { levelConfig } from '/home/user/Sloths-Adventure-/src/game/realPlay.ts';
import { generateAllLevels } from '/home/user/Sloths-Adventure-/src/game/worldsData.ts';
const ID = '3-1'; const row = listedStage(ID)!; const cfg = generateAllLevels().find((l) => l.id === ID)!;
const also = listJudge(cfg, (st, d) => playFinish(row, st, d), QUIET_MAX, row.kit);
console.log('views', JSON.stringify(viewWidths(cfg.levelHeight)));
const [a, b] = process.argv.slice(2).map(Number);
for (let seed = a; seed <= b; seed++) {
  const n = buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: 'normal', also });
  if (n.gen2.errors?.length) { console.log(`seed ${seed}: LAY ${n.gen2.errors[0].slice(0, 150)}`); continue; }
  const rep = { seed: n.gen2.seed, rerolls: n.gen2.rerolls, plan: n.gen2.plan, foes: [...keptFoes(n)] };
  for (const d of ['normal', 'easy'] as const) {
    const v = finishVerdict(levelConfig(ID), rep, d);
    console.log(`seed ${seed} ${d}: ${v.refuse.length ? 'REFUSED ' + v.refuse.join(' | ') : 'ok'}; ${v.climbDown ?? 'no closed floor'}`.slice(0, 400));
  }
}
