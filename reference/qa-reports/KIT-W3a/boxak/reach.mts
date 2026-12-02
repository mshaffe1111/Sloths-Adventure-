import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { finishProbe } from '/home/user/Sloths-Adventure-/tools/engine/finishProbe.ts';
import { listJudge } from '/home/user/Sloths-Adventure-/tools/engine/listRules.ts';
import { buildGen2Stage, keptFoes } from '/home/user/Sloths-Adventure-/src/game/gen2/pipeline.ts';
import { listedStage, playFinish } from '/home/user/Sloths-Adventure-/src/game/gen2/listed.ts';
import { QUIET_MAX } from '/home/user/Sloths-Adventure-/src/game/gen2/seedList.ts';
import { levelConfig } from '/home/user/Sloths-Adventure-/src/game/realPlay.ts';
import { generateAllLevels } from '/home/user/Sloths-Adventure-/src/game/worldsData.ts';
const ID = '3-1'; const row = listedStage(ID)!; const cfg = generateAllLevels().find((l) => l.id === ID)!;
const also = listJudge(cfg, (st, d) => playFinish(row, st, d), QUIET_MAX, row.kit);
const seed = Number(process.argv[2]), d = process.argv[3] as 'normal' | 'easy', y0 = Number(process.argv[4]), y1 = Number(process.argv[5]);
const n = buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: 'normal', also });
const rep = { seed: n.gen2.seed, rerolls: n.gen2.rerolls, plan: n.gen2.plan, foes: [...keptFoes(n)] };
const p = finishProbe(levelConfig(ID), rep, d, { climbDown: true });
console.log('finished', p.finished, 'reached', p.reached.size);
for (const [id, r] of p.reached) if (r.spot.y >= y0 && r.spot.y <= y1) { const pl = p.scene!.plats.find((q) => q.id === id); console.log('piece', id, `x ${Math.round(pl!.x)}-${Math.round(pl!.x + pl!.width)} y ${Math.round(pl!.y)}`, 'spot', Math.round(r.spot.x), Math.round(r.spot.y), 'via', r.step?.move, 'from', r.step?.from); }
for (const pl of p.scene!.plats.filter((q) => q.y >= y0 && q.y <= y1)) console.log('plat', pl.id, `x ${Math.round(pl.x)}-${Math.round(pl.x + pl.width)} y ${Math.round(pl.y)}`, pl.type);
