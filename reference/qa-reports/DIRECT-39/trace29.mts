import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { CAST_BOTS } from '/home/user/Sloths-Adventure-/tools/inspect/castBots.ts';
import { firstTimer } from '/home/user/Sloths-Adventure-/tools/inspect/firsttimer.ts';
let f = 0, last = '';
const r = firstTimer('3-9', +process.argv[3], CAST_BOTS[process.argv[2]].normal!, { cap: 1200, dotSetting: true, onFrame: (sim: any) => {
  f++; const p = sim.p ?? sim.engine?.player; const e = sim.engine ?? sim.e;
  if (p.x < 18900 || p.x > 19500) return;
  const lit = e.platforms.find((q: any) => Math.abs(q.x + q.width / 2 - 19290) < 5 && Math.abs(q.y - 725) < 3);
  const line = `x ${Math.round(p.x)} y ${Math.round(p.y)} g ${p.grounded ? 1 : 0} vx ${Math.round(p.vx)} vy ${Math.round(p.vy)} lit ${lit ? (lit.broken ? 'broken' : 'whole') : 'none'}`;
  if (f % 6 === 0 && line !== last) { console.log(`t ${(f / 30).toFixed(1)} ${line}`); last = line; }
} });
console.log(r.end, r.time, r.rescues, JSON.stringify(r.stuck));
