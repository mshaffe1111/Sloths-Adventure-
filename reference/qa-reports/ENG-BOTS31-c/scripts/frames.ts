import '../tree2/tools/engine/draft.ts';
import { firstTimer, FT_CHILD, FT_MIDDLE, FT_EXPERT } from '../tree2/tools/inspect/firsttimer.ts';
const bots: any = { child: FT_CHILD, middle: FT_MIDDLE, expert: FT_EXPERT };
const [bot, seed, t0, t1] = process.argv.slice(2);
let last = '';
firstTimer('3-1', Number(seed), bots[bot], { cap: Number(t1) + 1, dotSetting: true, onFrame: (sim: any) => {
  if (sim.t < Number(t0) || sim.t > Number(t1)) return;
  const l = `${Math.round(sim.p.x)},${Math.round(sim.p.y)} g${sim.p.grounded ? 1 : 0} vx${Math.round(sim.p.vx)} on${sim.standingOn}`;
  if (l !== last) console.log(sim.t.toFixed(2), l); last = l;
} } as any);
