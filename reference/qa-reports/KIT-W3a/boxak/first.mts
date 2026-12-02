// for seeds: lay as the list lays, probe with the climb down, print the route legs (section template, entry/exit) and the first CLIMB DOWN
import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { finishProbe } from '/home/user/Sloths-Adventure-/tools/engine/finishProbe.ts';
import { listJudge } from '/home/user/Sloths-Adventure-/tools/engine/listRules.ts';
import { buildGen2Stage, keptFoes } from '/home/user/Sloths-Adventure-/src/game/gen2/pipeline.ts';
import { listedStage, playFinish } from '/home/user/Sloths-Adventure-/src/game/gen2/listed.ts';
import { QUIET_MAX } from '/home/user/Sloths-Adventure-/src/game/gen2/seedList.ts';
import { levelConfig } from '/home/user/Sloths-Adventure-/src/game/realPlay.ts';
import { generateAllLevels } from '/home/user/Sloths-Adventure-/src/game/worldsData.ts';
const ID = '3-1';
const row = listedStage(ID)!;
const cfg = generateAllLevels().find((l) => l.id === ID)!;
const also = listJudge(cfg, (st, d) => playFinish(row, st, d), QUIET_MAX, row.kit);
const seeds = process.argv.slice(2).map(Number);
const verbose = process.env.V === '1';
for (const seed of seeds) {
  const n = buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: 'normal', also });
  if (n.gen2.errors?.length) { console.log(`seed ${seed}: errors ${n.gen2.errors.join(' | ').slice(0, 200)}`); continue; }
  const rep = { seed: n.gen2.seed, rerolls: n.gen2.rerolls, plan: n.gen2.plan, foes: [...keptFoes(n)] };
  const legs = n.gen2.tower!.route.legs;
  const secs = n.gen2.sections;
  if (verbose) for (const [i, l] of legs.entries()) { const s = secs.find((q) => q.uid === l.uid); console.log(`  leg ${i} ${s?.template} node ${s?.node} entry ${Math.round(l.entry.x)},${Math.round(l.entry.y)} exit ${Math.round(l.exit.x)},${Math.round(l.exit.y)} join ${Math.round((l as any).join)}`); }
  if (verbose) console.log('  turns', JSON.stringify(n.gen2.tower!.turns.map((t) => [Math.round(t.x), Math.round(t.from), Math.round(t.to)])));
  for (const d of ['normal'] as const) {
    const p = finishProbe(levelConfig(ID), rep, d, { climbDown: true });
    const downs = p.way.filter((w) => w.move.startsWith('CLIMB DOWN'));
    const f = downs[0];
    const fromSpot = f ? p.reached.get(f.from)?.spot : undefined;
    // which leg holds the from spot's y
    let leg = fromSpot ? legs.findIndex((l) => Math.abs(l.exit.y - fromSpot.y) <= 5) : -1; if (leg < 0 && fromSpot) leg = legs.findIndex((l) => Math.abs(l.entry.y - fromSpot.y) <= 5);
    const st: any = (p as any).play?.stage; const zones = '';
    const tmpl = leg >= 0 ? secs.find((q) => q.uid === legs[leg].uid)?.template : '?';
    console.log(`seed ${seed} ${d}: finished ${p.finished}, ${downs.length} climb-downs; first: ${f ? f.move : 'none'} from (${fromSpot ? Math.round(fromSpot.x) + ',' + Math.round(fromSpot.y) : '-'}) in leg ${leg} ${tmpl}; trunk ${f?.trunk ? Math.round(f.trunk.x) + ' ' + Math.round(f.trunk.topY) + '-' + Math.round(f.trunk.bottomY) : '-'}`);
    if (verbose) for (const w of p.way) console.log('   ', w.move);
  }
}
