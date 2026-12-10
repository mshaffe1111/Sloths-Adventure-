// @ts-nocheck
import '../headlessDom.ts';
import { firstTimer, FT_KID, FT_ADULT } from '../../../tools/inspect/firsttimer.ts';
import { setDifficulty } from '../difficulty.ts';
for (const [who, s] of [[FT_KID, 'normal'], [FT_KID, 'easy'], [FT_ADULT, 'normal']] as const) {
  setDifficulty(s); let next = 0, f = 0; const row: string[] = [];
  const r = firstTimer('3-5', 1, { ...who, setting: s }, { cap: 600, onFrame: (sim) => { f++; while (sim.p.x >= next) { row.push(`${next / 1000}k:${(f / 30).toFixed(0)}`); next += 1000; } } });
  console.log(who.name, s, r.time.toFixed(1), row.join(' '));
}
