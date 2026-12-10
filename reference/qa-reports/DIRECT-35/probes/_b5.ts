// @ts-nocheck
import '../headlessDom.ts';
import { firstTimer, FT_MIDDLE } from '../../../tools/inspect/firsttimer.ts';
import { setDifficulty } from '../difficulty.ts';
setDifficulty('normal'); let f = 0, last = '';
firstTimer('3-5', 9, { ...FT_MIDDLE, setting: 'normal' }, { cap: 300, onFrame: (sim) => { f++; const e = sim.e as any; const p = sim.p; if (p.x < 13000 || p.x > 13700) return; const m = e.cast.railers[2];
  const k = `${m.s.rail.mood}/${m.s.phase} head${Math.round(m.s.x / 20) * 20} vx${Math.sign(Math.round(p.vx))}`;
  if (k !== last) { console.log((f/30).toFixed(1), 'x', Math.round(p.x), k); last = k; } } });
