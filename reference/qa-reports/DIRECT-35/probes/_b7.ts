// @ts-nocheck
import '../headlessDom.ts';
import { firstTimer, FT_MIDDLE, FT_KID } from '../../../tools/inspect/firsttimer.ts';
import { setDifficulty } from '../difficulty.ts';
setDifficulty('easy'); let f = 0, last = '';
firstTimer('3-5', 5, { ...FT_KID, setting: 'easy' }, { cap: 140, onFrame: (sim) => { f++; const e = sim.e as any; const p = sim.p; if (p.x < 16600 || p.x > 17200) return; const m = e.cast.railers[3];
  const held = (e.kitPlay ?? e.kit ?? {}); const k = `${m.s.rail.mood}/${m.s.phase} head${Math.round(m.s.x / 20) * 20} vx${Math.sign(Math.round(p.vx))}`;
  if (k !== last) { console.log((f/30).toFixed(1), 'x', Math.round(p.x), k); last = k; } } });
