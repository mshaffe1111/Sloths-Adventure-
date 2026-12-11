import { firstTimer } from '../../../../../tools/inspect/firsttimer.ts';
import { CAST_BOTS } from '../../../../../tools/inspect/castBots.ts';
const [bot, setting, seed] = [process.argv[2], process.argv[3] as 'normal' | 'easy', Number(process.argv[4])];
const who = CAST_BOTS[bot][setting]!;
let last = -1; const log: string[] = [];
const r = firstTimer('3-7', seed, who, { cap: 1200, dotSetting: true, onFrame: (sim: any) => {
  const p = sim.p; const t = Math.floor(sim.t * 2) / 2;
  if (p && t !== last) { last = t; log.push(`${t} x${Math.round(p.x)} y${Math.round(p.y)} ${p.grounded ? 'G' : ''}${p.climbing ? 'C' : ''}${p.hanging || p.rope ? 'H' : ''} v${sim.vines.filter((v: any) => v.rope).map((v: any) => v.off ? 0 : 1).join('')}`); }
} });
console.log(r.end, r.time, r.rescues, JSON.stringify(r.stuck));
const from = Number(process.argv[5] ?? 0), to = Number(process.argv[6] ?? 1e9);
console.log(log.filter((l) => { const t = Number(l.split(' ')[0]); return t >= from && t <= to; }).join('\n'));
