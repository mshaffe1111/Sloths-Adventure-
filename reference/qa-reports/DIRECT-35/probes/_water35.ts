// @ts-nocheck
import '../headlessDom.ts';
import { firstTimer, FT_KID, FT_MIDDLE } from '../../../tools/inspect/firsttimer.ts';
import { setDifficulty } from '../difficulty.ts';
setDifficulty('normal'); let f = 0; const hist: string[] = []; let lv = -1;
firstTimer('3-5', Number(process.argv[2] ?? 1), { ...FT_MIDDLE, setting: 'normal' }, { cap: 600, onFrame: (sim) => { f++; const e = sim.e as any; const p = sim.p;
  hist.push(`${(f/30).toFixed(1)} x${Math.round(p.x)} y${Math.round(p.y)} vx${Math.round(p.vx)} vy${Math.round(p.vy)} g${p.grounded?1:0} head${Math.round(e.cast.railers[3].s.x)}:${e.cast.railers[3].s.rail.mood}`);
  if (hist.length > 60) hist.shift();
  if (lv >= 0 && e.lives < lv) { console.log('LIFE LOST'); console.log(hist.filter((_, i) => i % 4 === 0).join('\n')); process.exit(0); }
  lv = e.lives; } });
