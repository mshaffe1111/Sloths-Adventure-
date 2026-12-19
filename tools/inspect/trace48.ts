// DIRECT-48's trace: one bot's run on 4-8, his x/y each second and every hit (scratch, not shipped)
import { firstTimer } from './firsttimer.ts';
import { CAST_BOTS } from './castBots.ts';
const [bot = 'kid', setting = 'normal', seed = '1'] = process.argv.slice(2);
const who = (CAST_BOTS as any)[bot][setting];
let next = 0;
const r = firstTimer('4-8', +seed, who, { cap: 1200, dotSetting: true, onFrame: (sim: any) => {
  if (sim.t >= next) { next += 2; console.log(`t ${sim.t.toFixed(0)} x ${Math.round(sim.p.x)} y ${Math.round(sim.p.y + sim.p.height)} lives ${sim.p.lives ?? ''}`); }
} } as any);
console.log('end', r.end, 'time', r.time, 'harms', JSON.stringify(r.harms), 'stuck', JSON.stringify(r.stuck));
