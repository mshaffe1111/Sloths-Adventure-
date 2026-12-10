// @ts-nocheck
import '../headlessDom.ts';
import { firstTimer, FT_CHILD } from '../../../tools/inspect/firsttimer.ts';
import { setDifficulty } from '../difficulty.ts';
setDifficulty('normal'); let f = 0, last = '', n = 0;
firstTimer('3-5', 1, { ...FT_CHILD, setting: 'normal' }, { cap: 700, onFrame: (sim) => {
  f++; const e = sim.e as any; const p = e.player; const m = e.cast.railers[4];
  if (p.x < 14300 || n > 3) { if (e.tangle && !last.startsWith('T')) { n++; } last = e.tangle ? 'T' : ''; return; }
  const k = `${m.s.rail.mood} ${m.s.phase} tip:${m.s.rail.tip} T:${!!e.tangle}`;
  if (k !== last) { console.log((f/30).toFixed(1), 'px', Math.round(p.x), 'head', Math.round(m.s.x), k); last = k; }
  if (e.tangle && !last.startsWith('T')) n++;
} });
